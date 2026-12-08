-- Flytter alt-tekst og copyright fra samlingen "images" over på d9's filbibliotek (directus_files)
-- og lader alle billedfelter pege direkte på filen. Til sidst slettes "images".
--
-- Rækkefølge:
--   1. Tag en backup: pg_dump -U directus -d directus -Fc > backup.dump
--   2. Kør denne fil: psql -U directus -d directus -v ON_ERROR_STOP=1 -f migrate-images-to-files_v1.sql
--   3. Genstart d9, så den læser det nye schema
--   4. Tag et nyt snapshot
--
-- Det hele kører i én transaktion. Fejler et trin, ændres intet.
-- Findes "images" ikke længere, stopper filen uden at ændre noget.

BEGIN;

DO $$
BEGIN
  IF to_regclass('public.images') IS NULL THEN
    RAISE EXCEPTION 'Samlingen "images" findes ikke. Migrationen er allerede kørt.';
  END IF;
END $$;

-- 1. Nye felter på filbiblioteket
ALTER TABLE directus_files ADD COLUMN IF NOT EXISTS alt varchar(255);
ALTER TABLE directus_files ADD COLUMN IF NOT EXISTS copyright varchar(255);

INSERT INTO directus_fields (collection, field, interface, width, note, hidden, readonly, required)
SELECT 'directus_files', v.field, 'input', 'full', v.note, false, false, false
  FROM (VALUES
    ('alt',       'Describe the image for people who cannot see it.'),
    ('copyright', 'Photographer or rights holder. Shown below the image.')
  ) AS v(field, note)
 WHERE NOT EXISTS (
   SELECT 1 FROM directus_fields WHERE collection = 'directus_files' AND field = v.field
 );

-- 2. Alt-tekst og copyright over på filen.
-- Bruges samme fil af flere "images", vinder den, der er i brug, har copyright og den længste alt-tekst.
UPDATE directus_files f
   SET alt       = COALESCE(f.alt, src.alt),
       copyright = COALESCE(f.copyright, src.copyright)
  FROM (
    SELECT DISTINCT ON (i.file) i.file, i.alt, i.copyright
      FROM images i
     WHERE i.file IS NOT NULL
     ORDER BY i.file,
              (EXISTS (SELECT 1 FROM big_events            WHERE image = i.id)
            OR EXISTS (SELECT 1 FROM weekly_events         WHERE image = i.id)
            OR EXISTS (SELECT 1 FROM block_image           WHERE image = i.id)
            OR EXISTS (SELECT 1 FROM editorial_cover       WHERE image = i.id)
            OR EXISTS (SELECT 1 FROM editorial_city_moment WHERE image = i.id)
            OR EXISTS (SELECT 1 FROM editorial_feature     WHERE image = i.id)) DESC,
              (i.copyright IS NOT NULL) DESC,
              length(coalesce(i.alt, '')) DESC,
              i.id
  ) src
 WHERE f.id = src.file;

-- 3. Billedfelterne peger nu på filen i stedet for på "images"
DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['big_events', 'weekly_events', 'block_image',
                           'editorial_cover', 'editorial_city_moment', 'editorial_feature']
  LOOP
    EXECUTE format('ALTER TABLE %I DROP CONSTRAINT IF EXISTS %I', t, t || '_image_foreign');
    EXECUTE format('UPDATE %I x SET image = i.file FROM images i WHERE i.id = x.image', t);
    -- Et billedfelt uden fil i "images" bliver tomt
    EXECUTE format('UPDATE %I SET image = NULL WHERE image IS NOT NULL
                      AND NOT EXISTS (SELECT 1 FROM directus_files f WHERE f.id = image)', t);
    EXECUTE format('ALTER TABLE %I ADD CONSTRAINT %I FOREIGN KEY (image)
                      REFERENCES directus_files (id) ON DELETE SET NULL', t, t || '_image_foreign');
  END LOOP;
END $$;

UPDATE directus_relations
   SET one_collection = 'directus_files'
 WHERE one_collection = 'images'
   AND many_field = 'image';

UPDATE directus_fields
   SET special   = 'file',
       interface = 'file-image',
       options   = NULL,
       display   = 'image',
       note      = 'Upload or pick an image. Alt text and copyright are set on the file.'
 WHERE field = 'image'
   AND collection IN ('big_events', 'weekly_events', 'block_image',
                      'editorial_cover', 'editorial_city_moment', 'editorial_feature');

-- 4. "images" slettes med rettigheder, felter, relationer og bogmærker
DELETE FROM directus_permissions WHERE collection = 'images';
DELETE FROM directus_presets     WHERE collection = 'images';
DELETE FROM directus_relations   WHERE many_collection = 'images';
DELETE FROM directus_fields      WHERE collection = 'images';
DELETE FROM directus_collections WHERE collection = 'images';
DROP TABLE images;

COMMIT;
