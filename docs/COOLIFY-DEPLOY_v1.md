# NOW Aarhus på Coolify – guide v1

Sådan sættes NOW op på nussknaggers Coolify (`coolify.nussknagger.com`).

Projektet består af to dele, der bliver til **to ressourcer** i Coolify:

| Ressource | Mappe i repo | Type i Coolify | Indhold |
|---|---|---|---|
| CMS | `cms/` | Docker Compose | PostgreSQL + Directus (d9) |
| App | `app/` | Dockerfile | SvelteKit |

Appen læser direkte fra PostgreSQL (ingen API). Derfor skal appen kunne nå databasen på Coolifys interne netværk. Databasen må **ikke** være åben mod internettet.

---

## 0. Afklar før du starter

Spørg den, der administrerer Coolify hos nussknagger:

- [ ] Må projektet ligge på vores Coolify, og i hvilket projekt?
- [ ] Hvilke domæner? Forslag: `now.<domæne>` til appen og `cms.now.<domæne>` til Directus.
- [ ] Hvordan forbinder vi normalt en app med en database i en anden ressource? Guiden bruger "Connect to Predefined Network" (trin 4). Vores andre projekter bruger Directus' API, så det her er en undtagelse.
- [ ] Er Docker-imaget `lawebcapsule/d9:12.0.27` det, vi plejer at bruge til Directus?
- [ ] Hvordan tager vi backup af en database, der kører i en Compose-ressource?

---

## 1. Gør koden klar

Arbejd i `code/now` (hovedmappen), ikke i et worktree.

### 1.1 Commit det, der ligger

Der ligger ikke-committede ændringer i `code/now`. Commit dem først, så Coolify bygger den rigtige version.

### 1.2 Skift til adapter-node

`adapter-auto` virker ikke i Docker. Installer adapter-node:

```bash
cd app && npm install -D @sveltejs/adapter-node
```

Ret importen i `app/vite.config.ts`:

```ts
import adapter from '@sveltejs/adapter-node';
```

Byg lokalt for at teste:

```bash
cd app && npm run build && node build
```

Hvis bygningen fejler, fordi `DATABASE_URL` eller `DIRECTUS_URL` mangler (`src/env.ts` kræver dem), skal de også sættes som **Build Variable** i Coolify (trin 5).

### 1.3 Docker-filer til appen

**`app/Dockerfile`**

```dockerfile
# syntax=docker/dockerfile:1
FROM node:22-alpine AS base
WORKDIR /usr/src/app

FROM base AS deps
RUN --mount=type=bind,source=package.json,target=package.json \
    --mount=type=bind,source=package-lock.json,target=package-lock.json \
    --mount=type=cache,target=/root/.npm \
    npm ci

FROM deps AS build
COPY . .
RUN npm run build

FROM base AS final
ENV NODE_ENV=production
USER node
COPY package.json .
COPY --from=deps /usr/src/app/node_modules ./node_modules
COPY --from=build /usr/src/app/build ./build
EXPOSE 3000
CMD ["node", "build"]
```

Der er ingen `PUBLIC_`-variabler i projektet, så Dockerfilen har ingen `ARG`.

**`app/.dockerignore`**

```
**/.env
**/.git
**/.vscode
**/node_modules
**/build
**/.svelte-kit
**/Dockerfile*
**/compose.y*ml
README.md
```

**`app/compose.yaml`** (kun til at teste Docker-bygningen lokalt)

```yaml
services:
  server:
    build:
      context: .
    environment:
      DATABASE_URL: ${DATABASE_URL}
      DIRECTUS_URL: ${DIRECTUS_URL}
      ORIGIN: ${ORIGIN}
    ports:
      - 3000:3000
```

Projektet har ingen filupload, så `BODY_SIZE_LIMIT` er ikke nødvendig.

### 1.4 Compose-fil til CMS'et

Den nuværende `cms/docker-compose.yml` er lavet til lokal udvikling: databasen er åben på port 5432, og `PUBLIC_URL` peger på localhost. Lav en separat fil til Coolify.

**`cms/compose.coolify.yaml`**

```yaml
services:
  database:
    image: postgres:16
    environment:
      POSTGRES_USER: directus
      POSTGRES_PASSWORD: ${DB_PASSWORD}
      POSTGRES_DB: directus
    volumes:
      - now-db:/var/lib/postgresql/data
    # Ingen "ports": databasen må kun nås internt
    healthcheck:
      test: ['CMD-SHELL', 'pg_isready -U directus']
      interval: 10s
      retries: 5

  directus:
    image: lawebcapsule/d9:12.0.27
    depends_on:
      database:
        condition: service_healthy
    environment:
      KEY: ${KEY}
      SECRET: ${SECRET}
      PUBLIC_URL: ${PUBLIC_URL}
      DB_CLIENT: pg
      DB_HOST: database
      DB_PORT: 5432
      DB_DATABASE: directus
      DB_USER: directus
      DB_PASSWORD: ${DB_PASSWORD}
      ADMIN_EMAIL: ${ADMIN_EMAIL}
      ADMIN_PASSWORD: ${ADMIN_PASSWORD}
    volumes:
      - now-uploads:/directus/uploads
      - ./snapshots:/directus/snapshots

volumes:
  now-db:
  now-uploads:
```

Commit og push.

---

## 2. GitHub: bot og webhook

Repoet (`anne7n62/now`) har ikke scriptet `github-coolify-setup`, så det gøres manuelt:

1. **Inviter deploy-botten:** Settings → Collaborators → tilføj `nk-coolify-bot` med **read**-adgang.
2. **Opret en webhook:** Settings → Webhooks → Add webhook:
   - Payload URL: `https://coolify.nussknagger.com/webhooks/source/github/events/manual`
   - Content type: `application/json`
   - Events: **Just the push event**
   - Secret: generer en lang tilfældig streng, fx med `openssl rand -hex 32`
   - **Gem secret'en i din password manager.** Du skal bruge den i trin 5.

---

## 3. Opret CMS-ressourcen

1. Coolify → **Projects** → vælg projekt → **+ New Resource** → **Private Repository (with Deploy Key)** (eller via botten).
2. Vælg repoet og branch `main`. Build pack: **Docker Compose**.
3. Base directory: `/cms`. Compose-fil: `compose.coolify.yaml`.
4. **Environment Variables:**

   | Variabel | Værdi |
   |---|---|
   | `DB_PASSWORD` | Nyt stærkt password |
   | `KEY` | Ny værdi: `openssl rand -hex 32` |
   | `SECRET` | Ny værdi: `openssl rand -hex 32` |
   | `PUBLIC_URL` | `https://cms.now.<domæne>` |
   | `ADMIN_EMAIL` | Din e-mail |
   | `ADMIN_PASSWORD` | Nyt stærkt password |

   Brug **ikke** værdierne fra `cms/.env.example`. `KEY` og `SECRET` ligger i git og er derfor offentlige for alle med adgang til repoet.
5. Sæt domænet på `directus`-servicen: `https://cms.now.<domæne>` med port **8055**. Databasen får intet domæne.
6. Slå **Connect to Predefined Network** til, så appen kan nå databasen.
7. **Deploy.** Når Directus kører, kan du logge ind på CMS-domænet.

Slå automatisk deploy ved push fra for CMS'et. Directus skal ikke genstartes, hver gang appen ændres.

---

## 4. Database: skema og data

Vælg **én** af de to veje.

### A. Flyt den lokale database (anbefalet, hvis der er rigtigt indhold)

Skema, indhold, roller og rettigheder følger med.

1. Lav et dump lokalt:

   ```bash
   cd cms && docker compose exec database pg_dump -U directus -Fc directus > now-db_v1.dump
   ```

2. Kopier dumpet og mappen `cms/uploads/` til serveren, og læs dem ind i de nye volumes. Det kræver adgang til serveren via SSH. **Bed Coolify-administratoren om hjælp.** Det er det sikreste.
3. Spring 4B over.

### B. Start med en tom database

1. Åbn **Terminal** i Coolify på `directus`-containeren, og indlæs skemaet:

   ```bash
   npx directus schema apply --yes /directus/snapshots/snapshot.yaml
   ```

   (Kommandoen kan være anderledes i `d9`-imaget. Tjek imagets dokumentation, hvis den fejler.)
2. Åbn **Terminal** på `database`-containeren, og kør reglerne fra `cms/constraints.sql`:

   ```bash
   psql -U directus -d directus
   ```

   Indsæt indholdet af `constraints.sql` og afslut med `\q`.
3. Sæt rettigheder i Directus. Snapshots indeholder ikke roller og rettigheder:
   - **Public**-rollen skal kunne **læse** `directus_files` og `images`, ellers vises billederne ikke.
   - Opret en bruger til Claudia med en rolle, der kan redigere events, kategorier, spillesteder og indsendelser.

---

## 5. Opret app-ressourcen

1. **+ New Resource** → **Private Repository (with Deploy Key)** (eller via botten). Vælg **ikke** ressourcetypen "Dockerfile", hvor man indsætter en Dockerfile uden repo: så kommer koden ikke med.
2. Vælg repoet og branch `main`. Build pack: **Dockerfile**. Base directory: `/app`. Dockerfile location: `/Dockerfile` (relativt til base directory, altså `app/Dockerfile` i repoet).
3. Indsæt webhook-secret'en fra trin 2 i ressourcens webhook-indstillinger.
4. **Environment Variables** (alle er runtime-variabler):

   | Variabel | Værdi |
   |---|---|
   | `DATABASE_URL` | `postgres://directus:<DB_PASSWORD>@database-<uuid>:5432/directus` |
   | `DIRECTUS_URL` | `https://cms.now.<domæne>` |
   | `ORIGIN` | `https://now.<domæne>` |

   - `<uuid>` er CMS-ressourcens id. Containernavnet står i CMS-ressourcen i Coolify. Med Predefined Network hedder databasen `database-<uuid>`, ikke bare `database`.
   - `ORIGIN` er nødvendig. Uden den afviser SvelteKit formularerne (indsend event, læsersvar) bag Coolifys proxy med fejlen "Cross-site POST form submissions are forbidden".
   - Sæt `DATABASE_URL` og `DIRECTUS_URL` som **Build Variable**, hvis bygningen fejlede uden dem i trin 1.2.
5. Port: **3000**.
6. Domæne: `https://now.<domæne>`.
7. **Deploy**, og hold øje med build-loggen.

---

## 6. Test efter deploy

- [ ] Forsiden viser events fra de næste fire uger
- [ ] Billederne vises (ellers mangler Public-rettigheden fra trin 4B.3)
- [ ] Filtre og søgning virker
- [ ] En indsendelse via `/add-event` dukker op i Directus med status `new`
- [ ] Et event, du publicerer i Directus, vises på forsiden efter genindlæsning
- [ ] En forkert URL giver fejlsiden (404)
- [ ] Et push til `main` starter en ny deploy af appen

---

## Sikkerhed og kendte begrænsninger

- **Databasen er ikke åben udadtil.** `compose.coolify.yaml` har ingen `ports` på databasen. Behold det sådan.
- **Nye hemmeligheder.** `KEY`, `SECRET` og passwords skal være nye i produktion. Del dem aldrig i chat eller i git.
- **Appen bruger samme databasebruger som Directus** og har flere rettigheder end nødvendigt. En separat bruger med kun `SELECT` (plus `INSERT` på indsendelser og læsersvar) er en oplagt forbedring. Den hænger sammen med diskussionen i rapportens 6.2.4.
- **Tidszone.** `todayKey()` bruger serverens ur. Containeren kører typisk i UTC, så "i dag" kan være forkert mellem kl. 00 og 01 dansk tid. Sæt evt. `TZ=Europe/Copenhagen` som variabel på app-ressourcen.
- **Backup.** Aftal backup af `now-db` og `now-uploads` med Coolify-administratoren (se trin 0).
