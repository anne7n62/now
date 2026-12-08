# Opdatering af serveren (Coolify)

Databaseændringerne fra 7.–8. december ligger kun lokalt. Sådan kommer de over på serveren. Gør trinene i rækkefølge.

Den nye kode virker kun med den nye database. Kør derfor trin 3–7 i én omgang, så preview ikke står halvt opdateret.

---

## 1. Backup

Coolify → CMS-servicen → containeren **database** → **Terminal**:

```bash
pg_dump -U directus -d directus -Fc -f /var/lib/postgresql/data/backup-2026-12-08.dump
ls -lh /var/lib/postgresql/data/backup-2026-12-08.dump
```

Filen lægges i databasens volume, så den overlever en genstart. Har databasen en **Backups**-fane i Coolify, så tag også en backup dér.

## 2. Tjek, før du ændrer noget (læser kun)

Samme terminal. Start psql:

```bash
psql -U directus -d directus
```

Indsæt det her og send mig outputtet:

```sql
-- a) Findes samlingen images stadig? (forventet: images)
SELECT to_regclass('public.images');

-- b) Hvilke tabeller peger på images? (forventet: de 6 nedenfor)
SELECT conrelid::regclass FROM pg_constraint WHERE confrelid = 'images'::regclass ORDER BY 1;
-- big_events, block_image, editorial_city_moment, editorial_cover, editorial_feature, weekly_events

-- c) Filer, der bruges af flere images med forskellig alt-tekst (her vælger migrationen én)
SELECT f.filename_download, i.alt, i.copyright
  FROM images i JOIN directus_files f ON f.id = i.file
 WHERE i.file IN (SELECT file FROM images GROUP BY file
                   HAVING count(DISTINCT coalesce(alt,'') || '|' || coalesce(copyright,'')) > 1)
 ORDER BY 1;

-- d) Felter på event_submissions (forventet bl.a. description og category)
SELECT column_name FROM information_schema.columns
 WHERE table_name = 'event_submissions' ORDER BY ordinal_position;

-- e) Indsendelser og flows i dag
SELECT status, count(*) FROM event_submissions GROUP BY status;
SELECT name, status FROM directus_flows ORDER BY name;
```

Svarer outputtet ikke til det forventede, så stop her og send det til mig.

## 3. Lav et token til formularen

På din Mac:

```bash
openssl rand -hex 32
```

Gem værdien. Den bruges i trin 4 og trin 6.

## 4. Kør de fire SQL-filer

Stadig i psql i database-containeren. Sæt først:

```sql
\set ON_ERROR_STOP on
\set form_token dintoken
```

Åbn derefter filerne i VS Code én ad gangen. Kopiér hele indholdet, og indsæt det i psql:

1. `cms/migrate-images-to-files_v1.sql`
2. `cms/flow-approve-submissions_v2.sql`
3. `cms/flow-cleanup-submission-images_v1.sql`
4. `cms/flow-cleanup-reader-answers_v1.sql`

Hver fil skal slutte med `COMMIT`. Står der `ERROR` eller `ROLLBACK`, er intet ændret af den fil. Stop så, og send mig fejlen.

Brug **ikke** `schema apply` med det nye snapshot på serveren. Så sletter d9 tabellen `images`, før alt-tekst og copyright er flyttet.

## 5. Genstart d9

Coolify → CMS-servicen → **Restart**.

## 6. Sæt tokenet på appen

Coolify → appen (SvelteKit) → **Environment Variables**:

```
DIRECTUS_FORM_TOKEN=<tokenet fra trin 3>
```

`BODY_SIZE_LIMIT` står allerede i Dockerfile og skal ikke sættes her.

## 7. Push koden

Commit og push ændringerne til `main`, så preview bygges igen. Filer, der hører til:

- `app/` (alle ændrede filer, også `Dockerfile` og `.env.example`)
- `cms/migrate-images-to-files_v1.sql`, `cms/flow-approve-submissions_v2.sql`, `cms/flow-cleanup-submission-images_v1.sql`, `cms/flow-cleanup-reader-answers_v1.sql`
- `cms/snapshots/snapshot.yaml`
- `docs/`
- `.gitignore`

`app/.env` og `cms/backups/` må ikke committes. De er allerede i `.gitignore`.

## 8. Tjek bagefter

I psql:

```sql
SELECT to_regclass('public.images');                     -- forventet: tom
SELECT count(alt) AS med_alt, count(*) AS filer FROM directus_files;
SELECT name, status FROM directus_flows ORDER BY name;   -- 5 flows, alle active:
-- Approve event submission, Create weekly event from submission, Delete images from rejected submissions,
-- Delete rejected reader answers, Find or create venue
```

På preview:

- Forsiden og Editorial viser billeder med copyright.
- Add Event har felterne Short description, Image og Photo credit, og kategorierne vælges med afkrydsning.
- Send et testevent med billede. Godkend det i d9, og se det i kalenderen. Slet det bagefter.

## Hvis noget går galt

Stop containeren **directus** i Coolify, så den ikke skriver i databasen undervejs. Rul så databasen tilbage fra backuppen (database-containeren):

```bash
pg_restore -U directus -d directus --clean --if-exists /var/lib/postgresql/data/backup-2026-12-08.dump
```

Start derefter d9 igen.
