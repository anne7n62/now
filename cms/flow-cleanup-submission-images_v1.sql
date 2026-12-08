-- Natlig oprydning: sletter billeder fra indsendelser, der har været afvist i mere end 30 dage.
--
-- Flowen "Delete images from rejected submissions" kører hver nat kl. 03:15 (Settings → Flows).
-- Den sletter kun billeder, der
--   - hører til en indsendelse med status rejected, oprettet for mere end 30 dage siden,
--   - ligger i mappen "Event submissions" (rollen "Cleanup flow" må ikke slette andre steder),
--   - ikke bruges i weekly_events, big_events, block_image eller på Editorial-siden.
-- Skal et billede fra en afvist indsendelse bevares, så flyt det til en anden mappe.
--
-- Filerne slettes via d9's fil-API (http://directus:8055/files), så de også forsvinder fra disken.
-- d9's egen slet-operation fjerner kun rækken i databasen. Navnet "directus" er servicenavnet i compose-filen.
--
-- Kræver, at flow-approve-submissions_v2.sql er kørt (mappen "Event submissions").
-- Kør: psql -U directus -d directus -v ON_ERROR_STOP=1 -f flow-cleanup-submission-images_v1.sql
-- Genstart derefter d9. Filen kan køres flere gange. Tokenet laves på ny hver gang.

BEGIN;

-- Rolle og bruger, som flowen sletter filer med. Brugeren kan ikke logge ind i d9.
INSERT INTO directus_roles (id, name, icon, description, admin_access, app_access, enforce_tfa)
VALUES ('7ea42fc4-1f98-4986-9e2c-978eb5519736', 'Cleanup flow', 'cleaning_services',
        'Used by the nightly cleanup flow. Can only delete files in "Event submissions".',
        false, false, false)
ON CONFLICT (id) DO NOTHING;

DELETE FROM directus_permissions WHERE role = '7ea42fc4-1f98-4986-9e2c-978eb5519736';
INSERT INTO directus_permissions (role, collection, action, permissions, validation, presets, fields) VALUES
  ('7ea42fc4-1f98-4986-9e2c-978eb5519736', 'directus_files', 'read',
   '{"folder":{"_eq":"7a513633-c9a5-4ee9-92f4-688251b43437"}}', '{}', NULL, 'id,storage,folder'),
  ('7ea42fc4-1f98-4986-9e2c-978eb5519736', 'directus_files', 'delete',
   '{"folder":{"_eq":"7a513633-c9a5-4ee9-92f4-688251b43437"}}', '{}', NULL, '*');

INSERT INTO directus_users (id, first_name, email, status, role, provider)
VALUES ('6f9cfd13-2c6f-40a9-885d-764d88f17e7f', 'Cleanup flow', 'cleanup-flow@now.invalid',
        'active', '7ea42fc4-1f98-4986-9e2c-978eb5519736', 'default')
ON CONFLICT (id) DO NOTHING;

DELETE FROM directus_operations WHERE flow = 'e3f58b10-2093-4b70-aa2a-f85fa9e01534';
DELETE FROM directus_flows      WHERE id   = 'e3f58b10-2093-4b70-aa2a-f85fa9e01534';

DO $$
DECLARE
  flow_id uuid := 'e3f58b10-2093-4b70-aa2a-f85fa9e01534';
  -- Tokenet bruges kun internt mellem flowen og d9's API
  api_token text := encode(sha256(gen_random_uuid()::text::bytea || gen_random_uuid()::text::bytea), 'hex');
  tables text[] := ARRAY['weekly_events', 'big_events', 'block_image',
                         'editorial_cover', 'editorial_city_moment', 'editorial_feature'];
  op_find uuid := gen_random_uuid(); op_ids uuid := gen_random_uuid(); op_any uuid := gen_random_uuid();
  op_unused uuid := gen_random_uuid(); op_left uuid := gen_random_uuid(); op_delete uuid := gen_random_uuid();
  op_used uuid[] := ARRAY[gen_random_uuid(), gen_random_uuid(), gen_random_uuid(),
                          gen_random_uuid(), gen_random_uuid(), gen_random_uuid()];
  i int;
BEGIN
  UPDATE directus_users SET token = api_token WHERE id = '6f9cfd13-2c6f-40a9-885d-764d88f17e7f';

  INSERT INTO directus_flows (id, name, icon, description, status, trigger, accountability, options)
  VALUES (flow_id, 'Delete images from rejected submissions', 'hide_image',
          'Every night at 03:15: deletes images from submissions rejected more than 30 days ago, unless the image is used elsewhere. Move an image out of "Event submissions" to keep it.',
          'active', 'schedule', 'all', '{"cron":"0 15 3 * * *"}');

  -- Sidste trin først, så resolve kan pege fremad
  INSERT INTO directus_operations (id, name, key, type, position_x, position_y, options, resolve, reject, flow)
  VALUES (op_delete, 'Delete files', 'deleted', 'request', 19 + 18 * 10, 1,
          json_build_object(
            'method', 'DELETE',
            'url', 'http://directus:8055/files',
            'body', '{{unused.ids}}',
            'headers', json_build_array(json_build_object('header', 'Authorization', 'value', 'Bearer ' || api_token))
          ),
          NULL, NULL, flow_id);

  INSERT INTO directus_operations (id, name, key, type, position_x, position_y, options, resolve, reject, flow)
  VALUES (op_left, 'Anything left to delete?', 'left', 'condition', 19 + 18 * 9, 1,
          '{"filter":{"unused":{"count":{"_gt":0}}}}', op_delete, NULL, flow_id);

  INSERT INTO directus_operations (id, name, key, type, position_x, position_y, options, resolve, reject, flow)
  VALUES (op_unused, 'Skip images used elsewhere', 'unused', 'exec', 19 + 18 * 8, 1,
          json_build_object('code',
            E'module.exports = function (data) {\n' ||
            E'\tconst used = new Set();\n' ||
            E'\tfor (const t of ' || to_json(tables)::text || E') {\n' ||
            E'\t\tfor (const row of data[''used_'' + t] || []) used.add(row.image);\n' ||
            E'\t}\n' ||
            E'\tconst ids = data.candidates.ids.filter(function (id) { return !used.has(id); });\n' ||
            E'\treturn { ids: ids, count: ids.length };\n' ||
            E'};'),
          op_left, NULL, flow_id);

  -- Ét opslag pr. tabel, der kan pege på et billede
  FOR i IN REVERSE 6..1 LOOP
    INSERT INTO directus_operations (id, name, key, type, position_x, position_y, options, resolve, reject, flow)
    VALUES (op_used[i], 'Used in ' || tables[i] || '?', 'used_' || tables[i], 'item-read', 19 + 18 * (i + 1), 1,
            json_build_object('collection', tables[i], 'permissions', '$full',
              'query', json_build_object('filter', json_build_object('image', json_build_object('_in', '{{candidates.ids}}')),
                                         'fields', json_build_array('image'), 'limit', -1)),
            CASE WHEN i = 6 THEN op_unused ELSE op_used[i + 1] END, NULL, flow_id);
  END LOOP;

  INSERT INTO directus_operations (id, name, key, type, position_x, position_y, options, resolve, reject, flow)
  VALUES (op_any, 'Any images?', 'any', 'condition', 19 + 18 * 2, 19,
          '{"filter":{"candidates":{"count":{"_gt":0}}}}', op_used[1], NULL, flow_id);

  INSERT INTO directus_operations (id, name, key, type, position_x, position_y, options, resolve, reject, flow)
  VALUES (op_ids, 'Collect image ids', 'candidates', 'exec', 19 + 18, 19,
          json_build_object('code',
            E'module.exports = function (data) {\n' ||
            E'\tconst ids = [];\n' ||
            E'\tfor (const row of data.rejected) if (row.image && ids.indexOf(row.image) === -1) ids.push(row.image);\n' ||
            E'\treturn { ids: ids, count: ids.length };\n' ||
            E'};'),
          op_any, NULL, flow_id);

  INSERT INTO directus_operations (id, name, key, type, position_x, position_y, options, resolve, reject, flow)
  VALUES (op_find, 'Find old rejected submissions', 'rejected', 'item-read', 19, 1,
          '{"collection":"event_submissions","permissions":"$full","query":{"filter":{"_and":[{"status":{"_eq":"rejected"}},{"date_created":{"_lt":"$NOW(-30 days)"}},{"image":{"folder":{"_eq":"7a513633-c9a5-4ee9-92f4-688251b43437"}}}]},"fields":["image"],"limit":-1}}',
          op_ids, NULL, flow_id);

  UPDATE directus_flows SET operation = op_find WHERE id = flow_id;
END $$;

COMMIT;
