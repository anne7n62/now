-- Add Event-formularen: felter som weekly_events, billedupload og godkendelses-flow.
--
-- 1. event_submissions får de samme felter som weekly_events:
--    description → extra_description, category → categories (liste), nyt felt image.
-- 2. Rollen "Add Event form" med en bruger, som appen uploader billeder med.
--    Den må kun oprette filer i mappen "Event submissions".
-- 3. Tre flows i d9 (Settings → Flows):
--    "Approve event submission" reagerer, når en indsendelse får status approved.
--    "Create weekly event from submission" opretter eventet, én gang pr. indsendelse.
--    "Find or create venue" finder stedet på navn + by eller opretter det.
--
-- Kør med et token til appen (samme værdi som DIRECTUS_FORM_TOKEN i appens .env):
--   psql -U directus -d directus -v ON_ERROR_STOP=1 -v form_token="$(openssl rand -hex 32)" -f flow-approve-submissions_v2.sql
-- Genstart derefter d9. Filen kan køres flere gange. Et nyt token erstatter det gamle.

BEGIN;

-- 1. Felter på event_submissions -------------------------------------------------------------

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns
              WHERE table_name = 'event_submissions' AND column_name = 'description') THEN
    ALTER TABLE event_submissions RENAME COLUMN description TO extra_description;
    UPDATE directus_fields SET field = 'extra_description'
     WHERE collection = 'event_submissions' AND field = 'description';
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.columns
              WHERE table_name = 'event_submissions' AND column_name = 'category') THEN
    ALTER TABLE event_submissions ADD COLUMN categories json;
    UPDATE event_submissions SET categories = json_build_array(category) WHERE category IS NOT NULL;
    ALTER TABLE event_submissions DROP COLUMN category;
    UPDATE directus_fields SET field = 'categories', special = 'cast-json', interface = 'tags'
     WHERE collection = 'event_submissions' AND field = 'category';
  END IF;
END $$;

UPDATE directus_fields SET note = 'Shown under the title in the calendar.'
 WHERE collection = 'event_submissions' AND field = 'extra_description';
UPDATE directus_fields SET note = 'Category names, as chosen in the form.'
 WHERE collection = 'event_submissions' AND field = 'categories';

ALTER TABLE event_submissions ADD COLUMN IF NOT EXISTS image uuid;
ALTER TABLE event_submissions DROP CONSTRAINT IF EXISTS event_submissions_image_foreign;
ALTER TABLE event_submissions ADD CONSTRAINT event_submissions_image_foreign
  FOREIGN KEY (image) REFERENCES directus_files (id) ON DELETE SET NULL;

INSERT INTO directus_fields (collection, field, special, interface, display, readonly, hidden, width, note, required)
SELECT 'event_submissions', 'image', 'file', 'file-image', 'image', false, false, 'full',
       'Uploaded with the form. Add alt text on the file before approving.', false
 WHERE NOT EXISTS (SELECT 1 FROM directus_fields WHERE collection = 'event_submissions' AND field = 'image');

INSERT INTO directus_relations (many_collection, many_field, one_collection, one_deselect_action)
SELECT 'event_submissions', 'image', 'directus_files', 'nullify'
 WHERE NOT EXISTS (SELECT 1 FROM directus_relations WHERE many_collection = 'event_submissions' AND many_field = 'image');

-- Felt, der peger på det oprettede weekly event og forhindrer dubletter
ALTER TABLE event_submissions ADD COLUMN IF NOT EXISTS weekly_event uuid;
ALTER TABLE event_submissions DROP CONSTRAINT IF EXISTS event_submissions_weekly_event_foreign;
ALTER TABLE event_submissions ADD CONSTRAINT event_submissions_weekly_event_foreign
  FOREIGN KEY (weekly_event) REFERENCES weekly_events (id) ON DELETE SET NULL;

INSERT INTO directus_fields (collection, field, special, interface, options, display, readonly, hidden, width, note, required)
SELECT 'event_submissions', 'weekly_event', 'm2o', 'select-dropdown-m2o', '{"template":"{{title}}"}',
       'related-values', true, false, 'full',
       'Created automatically when the submission is approved.', false
 WHERE NOT EXISTS (SELECT 1 FROM directus_fields WHERE collection = 'event_submissions' AND field = 'weekly_event');

INSERT INTO directus_relations (many_collection, many_field, one_collection, one_deselect_action)
SELECT 'event_submissions', 'weekly_event', 'weekly_events', 'nullify'
 WHERE NOT EXISTS (SELECT 1 FROM directus_relations WHERE many_collection = 'event_submissions' AND many_field = 'weekly_event');

-- 2. Mappe, rolle og bruger til upload fra formularen -----------------------------------------

INSERT INTO directus_folders (id, name, parent)
VALUES ('7a513633-c9a5-4ee9-92f4-688251b43437', 'Event submissions', NULL)
ON CONFLICT (id) DO NOTHING;

INSERT INTO directus_roles (id, name, icon, description, admin_access, app_access, enforce_tfa)
VALUES ('5aba54c6-82a5-4e88-a536-da94a52a670b', 'Add Event form', 'upload',
        'Used by the website to upload images from the Add Event form. Can only create files in "Event submissions".',
        false, false, false)
ON CONFLICT (id) DO NOTHING;

DELETE FROM directus_permissions WHERE role = '5aba54c6-82a5-4e88-a536-da94a52a670b';
INSERT INTO directus_permissions (role, collection, action, permissions, validation, presets, fields) VALUES
  ('5aba54c6-82a5-4e88-a536-da94a52a670b', 'directus_files', 'create', '{}',
   '{"folder":{"_eq":"7a513633-c9a5-4ee9-92f4-688251b43437"}}',
   '{"folder":"7a513633-c9a5-4ee9-92f4-688251b43437"}',
   'storage,filename_download,type,folder,title,copyright'),
  ('5aba54c6-82a5-4e88-a536-da94a52a670b', 'directus_files', 'read',
   '{"uploaded_by":{"_eq":"$CURRENT_USER"}}', '{}', NULL, 'id');

INSERT INTO directus_users (id, first_name, email, status, role, provider)
VALUES ('0a0ca5b1-438d-4a44-8bc4-0a4e24d10512', 'Add Event form', 'add-event-form@now.invalid',
        'active', '5aba54c6-82a5-4e88-a536-da94a52a670b', 'default')
ON CONFLICT (id) DO NOTHING;

UPDATE directus_users SET token = :'form_token' WHERE id = '0a0ca5b1-438d-4a44-8bc4-0a4e24d10512';

-- 3. Flows ------------------------------------------------------------------------------------

DELETE FROM directus_operations WHERE flow IN (
  '7930067d-0260-48e8-aeb2-490f6aa85abc', '5b960fcb-24b5-4a63-8463-f42c0acbacd8', '7283743b-b455-4643-bf81-c0cf8c2462eb'
);
DELETE FROM directus_flows WHERE id IN (
  '7930067d-0260-48e8-aeb2-490f6aa85abc', '5b960fcb-24b5-4a63-8463-f42c0acbacd8', '7283743b-b455-4643-bf81-c0cf8c2462eb'
);

DO $$
DECLARE
  flow_approve uuid := '7930067d-0260-48e8-aeb2-490f6aa85abc';
  flow_create  uuid := '5b960fcb-24b5-4a63-8463-f42c0acbacd8';
  flow_venue   uuid := '7283743b-b455-4643-bf81-c0cf8c2462eb';
  a1 uuid := gen_random_uuid(); a2 uuid := gen_random_uuid();
  b1 uuid := gen_random_uuid(); b2 uuid := gen_random_uuid(); b3 uuid := gen_random_uuid();
  b4 uuid := gen_random_uuid(); b5 uuid := gen_random_uuid(); b6 uuid := gen_random_uuid();
  b7 uuid := gen_random_uuid();
  c1 uuid := gen_random_uuid(); c2 uuid := gen_random_uuid(); c3 uuid := gen_random_uuid();
  c4 uuid := gen_random_uuid(); c5 uuid := gen_random_uuid();
BEGIN
  INSERT INTO directus_flows (id, name, icon, description, status, trigger, accountability, options) VALUES
    (flow_approve, 'Approve event submission', 'event_available',
     'When a submission is set to approved, it becomes a published weekly event.',
     'active', 'event', 'all',
     '{"type":"action","scope":["items.update"],"collections":["event_submissions"]}'),
    (flow_create, 'Create weekly event from submission', 'add_circle',
     'Runs once per approved submission. Skips submissions that already have a weekly event.',
     'active', 'operation', 'all', '{}'),
    (flow_venue, 'Find or create venue', 'place',
     'Finds a venue with the same name and city, or creates it. Returns the venue id.',
     'active', 'operation', 'all', '{"return":"$last"}');

  -- Find eller opret sted. Operationerne oprettes bagfra, så resolve/reject kan pege fremad.
  INSERT INTO directus_operations (id, name, key, type, position_x, position_y, options, resolve, reject, flow) VALUES
    (c5, 'Create venue', 'new_venue', 'item-create', 55, 19,
     '{"collection":"venues","permissions":"$full","emitEvents":true,"payload":{"name":"{{$trigger.venue}}","city":"{{$trigger.city}}"}}',
     NULL, NULL, flow_venue),
    (c4, 'Return venue id', 'venue_id', 'exec', 55, 1,
     '{"code":"module.exports = function (data) {\n\treturn data.match.id;\n};"}',
     NULL, NULL, flow_venue),
    (c3, 'Venue exists?', 'exists', 'condition', 37, 1,
     '{"filter":{"match":{"id":{"_nnull":true}}}}',
     c4, c5, flow_venue),
    (c2, 'Pick first match', 'match', 'exec', 19, 19,
     '{"code":"module.exports = function (data) {\n\treturn { id: data.found && data.found.length ? data.found[0].id : null };\n};"}',
     c3, NULL, flow_venue),
    (c1, 'Find venue', 'found', 'item-read', 19, 1,
     '{"collection":"venues","permissions":"$full","query":{"filter":{"_and":[{"name":{"_eq":"{{$trigger.venue}}"}},{"city":{"_eq":"{{$trigger.city}}"}}]},"fields":["id"],"limit":1}}',
     c2, NULL, flow_venue);
  UPDATE directus_flows SET operation = c1 WHERE id = flow_venue;

  -- Opret weekly event fra én indsendelse ($trigger er indsendelsens id)
  INSERT INTO directus_operations (id, name, key, type, position_x, position_y, options, resolve, reject, flow) VALUES
    (b7, 'Link submission to event', 'linked', 'item-update', 127, 1,
     '{"collection":"event_submissions","permissions":"$full","emitEvents":false,"key":"{{$trigger}}","payload":{"weekly_event":"{{weekly_event.0}}"}}',
     NULL, NULL, flow_create),
    (b6, 'Create weekly event', 'weekly_event', 'item-create', 109, 1,
     '{"collection":"weekly_events","permissions":"$full","emitEvents":true,"payload":"{{event_payload}}"}',
     b7, NULL, flow_create),
    (b5, 'Build event', 'event_payload', 'exec', 91, 1,
     '{"code":"module.exports = function (data) {\n\tconst s = data.submission;\n\tconst venue = Array.isArray(data.venue) ? data.venue[0] : data.venue;\n\treturn {\n\t\tstatus: ''published'',\n\t\ttitle: s.title,\n\t\tstart_date: s.start_date,\n\t\tvenue: venue,\n\t\texternal_url: s.external_url,\n\t\textra_description: s.extra_description,\n\t\timage: s.image,\n\t\tcategories: data.categories.map(function (c) { return { categories_id: c.id }; })\n\t};\n};"}',
     b6, NULL, flow_create),
    (b4, 'Find or create venue', 'venue', 'trigger', 73, 1,
     format('{"flow":"%s","payload":{"venue":"{{submission.venue}}","city":"{{submission.city}}"}}', flow_venue)::json,
     b5, NULL, flow_create),
    (b3, 'Find categories', 'categories', 'item-read', 55, 1,
     '{"collection":"categories","permissions":"$full","query":{"filter":{"name":{"_in":"{{submission.categories}}"}},"fields":["id"],"limit":-1}}',
     b4, NULL, flow_create),
    -- d9 tjekker kun det første felt pr. objekt i en betingelse, så hvert felt står i sit eget led
    (b2, 'Approved and not created yet?', 'ready', 'condition', 37, 1,
     '{"filter":{"_and":[{"submission":{"status":{"_eq":"approved"}}},{"submission":{"weekly_event":{"_null":true}}}]}}',
     b3, NULL, flow_create),
    (b1, 'Read submission', 'submission', 'item-read', 19, 1,
     '{"collection":"event_submissions","permissions":"$full","key":"{{$trigger}}"}',
     b2, NULL, flow_create);
  UPDATE directus_flows SET operation = b1 WHERE id = flow_create;

  -- Reager på godkendelse og kør flowen ovenfor for hver indsendelse
  INSERT INTO directus_operations (id, name, key, type, position_x, position_y, options, resolve, reject, flow) VALUES
    (a2, 'Create event per submission', 'run', 'trigger', 37, 1,
     format('{"flow":"%s","payload":"{{$trigger.keys}}","iterationMode":"serial"}', flow_create)::json,
     NULL, NULL, flow_approve),
    (a1, 'Set to approved?', 'approved', 'condition', 19, 1,
     '{"filter":{"$trigger":{"payload":{"status":{"_eq":"approved"}}}}}',
     a2, NULL, flow_approve);
  UPDATE directus_flows SET operation = a1 WHERE id = flow_approve;
END $$;

COMMIT;
