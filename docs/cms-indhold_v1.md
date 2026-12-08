# NOW Aarhus: indhold i CMS'et

Et overblik over hver sektion på sitet: hvad der allerede ligger i CMS'et, hvad der stadig er testdata i koden, og hvad der står fast i koden.

**Sådan bruger du skemaet**

- **Status** viser, hvor indholdet ligger i dag:
  - **CMS**: ligger i CMS'et og kan redigeres nu.
  - **Testdata**: ligger i en fil i koden og skal flyttes til CMS'et.
  - **Fast**: står direkte i en komponent.
- **Forslag** er mit bud på, om feltet skal kunne redigeres i CMS'et:
  - **Ja**: redaktøren skal kunne ændre det.
  - **Nej**: det skal blive i koden.
  - **?**: skal besluttes.
- **Beslutning** er din kolonne. Skriv _ja_ eller _nej_, så bygger jeg CMS'et ud fra det.

---

## 1. Allerede i CMS'et

Her findes strukturen. Det handler kun om at tjekke, at indholdet er korrekt.

| Samling                          | Indhold nu                                              | Hvad skal gøres                                                                   | Beslutning |
| -------------------------------- | ------------------------------------------------------- | --------------------------------------------------------------------------------- | ---------- |
| `weekly_events`                  | 43 events                                               | Tjek titler, datoer, steder og billeder. Kun events med status _published_ vises. |            |
| `venues`                         | 29 steder                                               | Tjek navne, by og adresse.                                                        |            |
| `categories`                     | 9 kategorier                                            | Tjek navne og rækkefølge (`sort`). Rækkefølgen bruges i filteret.                 |            |
| Filbibliotek (`directus_files`)  | 96 billeder                                             | Tjek alt-tekst og copyright på alle billeder.                                     |            |
| `frontpage_cover` → `spin_words` | 5 eksempelord: concert, market, night out, weekend, now | Udskift med de rigtige ord. Højst 6 ord og 14 tegn pr. ord.                       |            |
| `event_submissions`              | Tom                                                     | Intet. Fyldes af Add Event-formularen.                                            |            |
| `reader_answers`                 | Tom                                                     | Intet. Fyldes af månedens spørgsmål.                                              |            |

---

## 2. Forside

| Sektion          | Felt                                                           | Indhold nu                              | Status | Forslag                            | Beslutning             |
| ---------------- | -------------------------------------------------------------- | --------------------------------------- | ------ | ---------------------------------- | ---------------------- |
| Cover            | Overskrift                                                     | "Aarhus _event calendar_ this is the …" | Fast   | Nej: det er sitets identitet       |                        |
| Cover            | Snurrende ord                                                  | se `frontpage_cover` ovenfor            | CMS    | Ja                                 |                        |
| Cover            | Badges "On this day" og "Big plans"                            | Grafik med link                         | Fast   | Nej: det er grafik, ikke tekst     |                        |
| Kalender         | Filtertekster ("Weekly filters:", "Event type:", "Search")     |                                         | Fast   | Nej                                |                        |
| Kalender         | "No events found / Try another week…"                          |                                         | Fast   | Nej                                |                        |
| Kalender         | Events                                                         | se `weekly_events`                      | CMS    | Ja                                 |                        |
| Add event-billet | "Missing your event? / Put it in the calendar." + tekst + knap |                                         | Fast   | ?                                  | nej                    |
| Announcement     | Lille overskrift "What we are working on"                      |                                         | Fast   | ?                                  | ja                     |
| Announcement     | Brødtekst "YOU DID IT! … Northside!!"                          |                                         | Fast   | **Ja**: kampagnetekst, der skifter | ja                     |
| Announcement     | Ovale tags ("Try to drag me", "Stay tuned!" …)                 | 5 tags                                  | Fast   | ?                                  | ja, begræns antal tegn |
| Announcement     | Vis/skjul hele sektionen                                       | Vises altid                             | Fast   | ?                                  | fast                   |

---

## 3. Editorial: én udgave

Al Editorial-indhold ligger i dag som testdata i [`app/src/lib/editorial.ts`](../app/src/lib/editorial.ts). Det skal blive til en samling `editorials`, hvor hver udgave er en post.

| Sektion            | Felt                                            | Indhold nu                                   | Status   | Forslag                                   | Beslutning                                                                   |
| ------------------ | ----------------------------------------------- | -------------------------------------------- | -------- | ----------------------------------------- | ---------------------------------------------------------------------------- |
| Udgave             | Nummer (`issue`)                                | 2                                            | Testdata | Ja                                        |                                                                              |
| Udgave             | År + uger (`year`, `weeks`)                     | 2026, uge 45–48                              | Testdata | Ja. Vises som "2–29 Nov 2026".            |                                                                              |
| Udgave             | Status (kladde/udgivet)                         | findes ikke                                  | –        | Ja: så en udgave kan forberedes           | nej, sidens tekstfelter opdateres blot. man skal ikke kunne se gamle udgaver |
| Cover              | Titel i to dele (`title.text` + `title.accent`) | "Now we are" + "hurry up we're dreaming"     | Testdata | Ja                                        |                                                                              |
| Cover              | Coverbillede + alt-tekst + copyright            | jazzband (testfoto)                          | Testdata | Ja                                        |                                                                              |
| Cover              | Billedtekst (`coverCaption`)                    | "The local band @de4maver"                   | Testdata | Ja                                        |                                                                              |
| Editor's note      | Tekst (`intro`)                                 | samme tekst som manifestet (test)            | Testdata | Ja. Coveret skal have sit eget tekstfelt. |                                                                              |
| Big plans          | Udvalgte events (`curatedEvents`)               | de 8 næste fra testdata                      | Testdata | Ja: højst 8, valgt fra `big_events`       |                                                                              |
| City moment        | Billede + alt + copyright                       | samme testfoto                               | Testdata | Ja                                        |                                                                              |
| City moment        | Billedtekst                                     | "Erik & Signe. An afternoon in Graven…"      | Testdata | Ja                                        |                                                                              |
| Local voice        | Overskrift i to dele                            | "How would you describe" + "(Aarhus) 🫀 ?"   | Testdata | Ja                                        |                                                                              |
| Local voice        | Citat + afsender                                | "Breaking the moment…" / "Local artist"      | Testdata | Ja                                        |                                                                              |
| Månedens spørgsmål | Spørgsmål i to dele                             | "What does Aarhus" + "sound like right now?" | Testdata | Ja                                        |                                                                              |
| Meet …             | Lille overskrift (`eyebrow`)                    | "Artist of the season"                       | Testdata | Ja                                        |                                                                              |
| Meet …             | Titel                                           | "Meet DE4MAVER"                              | Testdata | Ja                                        |                                                                              |
| Meet …             | Tekst (tomme linjer deler afsnit)               | om DE4MAVER                                  | Testdata | Ja                                        |                                                                              |
| Meet …             | Billede + alt + copyright                       | samme testfoto                               | Testdata | Ja                                        |                                                                              |
| Meet …             | Handle                                          | "@de4maver"                                  | Testdata | Ja                                        |                                                                              |
| Meet …             | Knap (tekst + link)                             | "Listen to DE4MAVER" → Spotify               | Testdata | Ja                                        |                                                                              |
| Sound of the issue | Titel                                           | "This is what it feels like to be in Aarhus" | Testdata | Ja                                        |                                                                              |
| Sound of the issue | Spotify-link                                    | Spotifys "Today's Top Hits" (test)           | Testdata | Ja: indsæt jeres egen playliste           |                                                                              |
| Sound of the issue | Valgt af (`curator`)                            | "A local artist"                             | Testdata | Ja                                        |                                                                              |
| Sound of the issue | Tre valg (`picks`)                              | 3 linjer                                     | Testdata | Ja: højst 3                               |                                                                              |
| Manifesto          | Titel + tekst                                   | "NOW manifesto" + tekst                      | Testdata | **?** Se åbne spørgsmål                   |                                                                              |

### Faste tekster på Editorial

| Tekst                                                                     | Status | Forslag                                         | Beslutning |
| ------------------------------------------------------------------------- | ------ | ----------------------------------------------- | ---------- |
| "NOW Editorial · No …" (avishoved)                                        | Fast   | Nej: tallet og datoerne kommer fra udgaven      |            |
| "Read the editor's note"                                                  | Fast   | Nej                                             |            |
| "Editor's note" (overskrift)                                              | Fast   | Nej                                             |            |
| "Let's plan some" + "Curated events / special picks by now"               | Fast   | Nej                                             |            |
| "Question of the month" + formularens tekster                             | Fast   | Nej: samtykketeksten skal være ens hver gang    |            |
| "Sound of the issue" + tekst om Spotify-cookies                           | Fast   | Nej: cookieteksten er juridisk og skal være ens |            |
| "Know someone we should meet? Tell us on Instagram"                       | Fast   | Nej                                             |            |
| "Got something happening? Get your event on the calendar." (i manifestet) | Fast   | Nej                                             |            |

---

## 4. Big events: egne event-sider

Ligger som 8 testevents i [`app/src/lib/big-events.ts`](../app/src/lib/big-events.ts). Det skal blive til en samling `big_events`.

| Felt                                             | Indhold nu                 | Status   | Forslag                                                           | Beslutning                                                           |
| ------------------------------------------------ | -------------------------- | -------- | ----------------------------------------------------------------- | -------------------------------------------------------------------- |
| Titel                                            | fx "Ponny"                 | Testdata | Ja                                                                |                                                                      |
| Slug (adressen, fx `/editorial/events/ponny`)    | fx "ponny"                 | Testdata | Ja, men laves automatisk ud fra titlen                            |                                                                      |
| Kategori                                         | fx "Concert"               | Testdata | Ja: vælges fra `categories`                                       |                                                                      |
| Dato + slutdato + tidspunkt                      | fx 03.02.2027 kl. 20:00    | Testdata | Ja                                                                |                                                                      |
| Sted + by                                        | fx "Phono", "Aarhus"       | Testdata | Ja: vælges fra `venues` i stedet for fri tekst                    |                                                                      |
| Billetlink                                       | fx phono.billetten.dk      | Testdata | Ja: valgfrit                                                      |                                                                      |
| Billede                                          | fx ponny.png               | Testdata | Ja                                                                |                                                                      |
| Overskrift over "om"-teksten                     | fx "Om bandet"             | Testdata | Ja: valgfri                                                       |                                                                      |
| Om-tekst                                         | samme tekst på alle (test) | Testdata | Ja                                                                |                                                                      |
| "Nyt"-mærke (`isNew`)                            | sat i hånden               | Testdata | **Nej**: kan regnes ud automatisk, fx "oprettet inden for 7 dage" | Der skal også oprettes et andet tag både i frontend og db : Sold out |
| Links (Instagram, website …)                     | 0–3 pr. event              | Testdata | Ja                                                                |                                                                      |
| Indholdsblokke (tekst, citat, billede, knap)     | kun på Ponny               | Testdata | Ja                                                                |                                                                      |
| "Get ticket", "Previous/Next event", kopiér link |                            | Fast     | Nej                                                               |                                                                      |

---

## 5. Fælles for hele sitet

| Felt                                                   | Indhold nu                                             | Status                                         | Forslag                                  | Beslutning       |
| ------------------------------------------------------ | ------------------------------------------------------ | ---------------------------------------------- | ---------------------------------------- | ---------------- |
| Instagram-link                                         | `https://www.instagram.com/` (forkert, mangler profil) | Testdata i [`site.ts`](../app/src/lib/site.ts) | **Ja**: i en singleton `site_settings`   |                  |
| Menu (Editorial, Add Event)                            |                                                        | Fast                                           | Nej: hænger sammen med sidernes adresser |                  |
| Footer: "We are here now" + ur for Aarhus              |                                                        | Fast                                           | Nej                                      |                  |
| Footer: "Add Us on INSTAGRAM"                          |                                                        | Fast                                           | Nej: linket kommer fra `site_settings`   |                  |
| 404-side                                               | "This moment doesn't exist (yet)"                      | Fast                                           | Nej                                      |                  |
| Add Event: alle tekster, hjælpetekster og fejlbeskeder |                                                        | Fast                                           | Nej: skal passe med valideringen i koden |                  |
| Grænser (fx 80 tegn i titel, 140 tegn i svar)          |                                                        | Fast                                           | Nej: står i koden, så de ikke kan omgås  |                  |
| Sidetitler og beskrivelser til Google og deling        | kun titler                                             | Fast                                           | ?                                        | Tag fra indhold? |

---

## Åbne spørgsmål

1. **Manifestet: samme tekst hver gang, eller én pr. udgave?** Er det NOW's faste manifest, hører det til `site_settings` (eller skal stå fast i koden) og ikke i hver udgave.  
   det er en sektion på editorial siden
2. **Announcement-sektionen** på forsiden: skal den kunne redigeres og skjules, når kampagnen er slut? nej
3. **Add Event-billetten** på forsiden: fast tekst, eller redigerbar? redigerbar
4. **"Nyt"-mærket** på big events: i hånden eller automatisk? toggle button, ikke redigerbar tekst
5. **Faste ugentlige events** (fx quiz hver tirsdag): skal de kunne oprettes én gang og gentage sig selv?.. det kan vi gemme til senere
6. **Udgaver bagud:** skal gamle Editorial-udgaver kunne ses (`/editorial/1`), eller vises kun den nyeste? nej, editorial er bare en side med sektioner, og tekst og billeder bliver bare udskifteet endgang i mellem.

---

_Oprydningsjobbet "Slet afviste læsersvar" ligger i CMS'et under Settings → Flows og kører hver nat kl. 03._

_Oprydningsjobbet "Delete images from rejected submissions" kører hver nat kl. 03:15. Det sletter billeder fra indsendelser, der har været afvist i mere end 30 dage, medmindre billedet bruges et andet sted på sitet. Skal et billede bevares, så flyt det ud af mappen "Event submissions". Installeres med `cms/flow-cleanup-submission-images_v1.sql`._

_Godkendte events: Når en indsendelse i `event_submissions` får status approved, opretter flowen "Approve event submission" et publiceret event i `weekly_events`. Findes stedet ikke i `venues` med samme navn og by, oprettes det. Feltet `weekly_event` på indsendelsen viser, hvilket event der blev oprettet, og forhindrer dubletter. Billeder fra formularen ligger i mappen "Event submissions" i filbiblioteket. Giv dem alt-tekst før godkendelse. Flows, rollen "Add Event form" og dens token kommer ikke med i snapshottet. De installeres med `cms/flow-approve-submissions_v2.sql`, og tokenet skal også stå som `DIRECTUS_FORM_TOKEN` i appens miljø._
