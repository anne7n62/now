-- Natlig oprydning: sletter læsersvar, der har været afvist i mere end 30 dage.
--
-- Flowen "Delete rejected reader answers" kører hver nat kl. 03:00 (Settings → Flows).
-- Den er en kopi af flowen i den lokale database, med samme id'er.
--
-- Kør: psql -U directus -d directus -v ON_ERROR_STOP=1 -f flow-cleanup-reader-answers_v1.sql
-- Genstart derefter d9. Filen kan køres flere gange.

BEGIN;

-- Stop, hvis reader_answers mangler de felter, filteret bruger. Ellers ville flowen fejle hver nat.
DO $$
BEGIN
  IF (SELECT count(*) FROM information_schema.columns
       WHERE table_name = 'reader_answers' AND column_name IN ('status', 'date_created')) < 2 THEN
    RAISE EXCEPTION 'reader_answers mangler status eller date_created. Intet er ændret.';
  END IF;
END $$;

DELETE FROM directus_operations WHERE flow = 'b4d40006-4481-4592-844a-a972c3f22ac5';
DELETE FROM directus_flows      WHERE id   = 'b4d40006-4481-4592-844a-a972c3f22ac5';

INSERT INTO directus_flows (id, name, icon, description, status, trigger, accountability, options)
VALUES ('b4d40006-4481-4592-844a-a972c3f22ac5', 'Delete rejected reader answers', 'delete_sweep',
        'Every night at 03:00: deletes rejected reader answers older than 30 days.',
        'active', 'schedule', 'all', '{"cron":"0 0 3 * * *"}');

-- Filteret er altid udfyldt, så operationen kan aldrig slette alle svar
INSERT INTO directus_operations (id, name, key, type, position_x, position_y, options, flow)
VALUES ('b64d6ce9-d513-4d43-b670-5431b72f967d', 'Slet gamle afviste svar', 'delete_rejected', 'item-delete', 19, 1,
        '{"collection":"reader_answers","permissions":"$full","emitEvents":false,"query":{"filter":{"_and":[{"status":{"_eq":"rejected"}},{"date_created":{"_lt":"$NOW(-30 days)"}}]}}}',
        'b4d40006-4481-4592-844a-a972c3f22ac5');

UPDATE directus_flows SET operation = 'b64d6ce9-d513-4d43-b670-5431b72f967d'
 WHERE id = 'b4d40006-4481-4592-844a-a972c3f22ac5';

COMMIT;
