# SQL direkte eller d9's API

Appen henter i dag indhold med SQL direkte fra Postgres. Som forsøg blev `big-events.ts` skrevet om til d9's REST-API med `@directus/sdk` 27.2.0. Begge versioner gav nøjagtig samme resultat. Forsøget er fjernet igen, og appen bruger stadig SQL.

**Konklusion:** SQL beholdes, så længe appen kan nå Postgres direkte. API'et er relevant, hvis databasen skal være helt lukket, eller hvis rettigheder skal styres i CMS'et.

## Sammenligning

|                  | SQL direkte (nu)                                                 | API                                                                           |
| ---------------- | ---------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Rettigheder      | Gælder ikke. Appen kan læse alt.                                 | Følger Public-rollen. `status = published` håndhæves i CMS'et.                |
| Schemaændringer  | Bliver en tabel omdøbt, fejler SQL'en først, når siden indlæses. | Relationer følger metadata i d9. Kun felt-listen skal ændres.                 |
| Dato og tidszone | Klares i databasen med `AT TIME ZONE`                            | Skal regnes ud i JS med `Intl`                                                |
| Kald             | Én eller to forespørgsler direkte til Postgres                   | HTTP-kald via d9                                                              |
| Opsætning        | `DATABASE_URL`, og appen skal kunne nå Postgres                  | Kun `DIRECTUS_URL`. Databasen kan være helt intern.                           |
| Hastighed        | Samme event-opslag kørt 20 gange: 8 ms                           | Samme event-opslag kørt 20 gange: 182 ms                                      |
| Typer            | Rækketype skrives i hånden                                       | Schema-type skrives i hånden. Blokke af flere typer kræver stadig `as`-casts. |

Hastigheden er målt lokalt med `ponny`-eventet, 20 opslag samtidigt. For én side ad gangen er forskellen ikke til at mærke.

Opsætningen er den vigtigste forskel i Coolify. I `cms/compose.coolify.yaml` har databasen ingen åbne porte. Kører appen ikke i samme Docker-netværk som databasen, kan den ikke nå Postgres, og så er API'et den eneste vej.

## Noter fra forsøget

**Rettigheder.** Public-rollen kunne kun læse filer. For at API-versionen virkede, skulle Public have læseret til:

- `big_events` med filteret `status = published`
- `big_events_blocks`, kun for publicerede events
- `categories` og `venues`
- `block_richtext`, `block_quote`, `block_image` og `block_button`

Indsendte events og læsersvar skal ikke kunne læses af Public. Rettigheder kommer ikke med i d9's snapshot, så de skal sættes for sig på produktion.

**Status kommer fra rollen.** Public ser kun publicerede events, så `status = 'published'` skal ikke stå i koden.

**Joins bliver til en felt-liste.** De fire `LEFT JOIN` på indholdsblokkene erstattes af en liste med felter pr. blok-type under `item`:

```ts
blocks: [
  "id",
  "collection",
  {
    item: {
      block_richtext: ["html"],
      block_quote: ["text", "author"],
      block_image: [
        "caption",
        { image: ["id", "alt", "copyright", "width", "height"] },
      ],
      block_button: ["label", "url", "variant"],
    },
  },
];
```

Rækkefølgen sættes med `deep: { blocks: { _sort: ['sort', 'id'] } }`.

**Dato og tidszone.** `start_date` gemmes i UTC. SQL regner om til dansk tid med `AT TIME ZONE 'Europe/Copenhagen'`. Med API'et skal det gøres i JS:

```ts
const TZ = "Europe/Copenhagen";
const dateFormat = new Intl.DateTimeFormat("sv-SE", { timeZone: TZ }); // "2026-12-07"
const timeFormat = new Intl.DateTimeFormat("sv-SE", {
  timeZone: TZ,
  hour: "2-digit",
  minute: "2-digit",
}); // "20:00"
```

**"Kommende" events.** Directus' filtre har ikke `COALESCE`, så betingelsen skal skrives ud. Midnat skal regnes i dansk tid og sendes med offset:

```ts
filter: {
  _or: [
    { end_date: { _gte: today } },
    {
      _and: [
        { end_date: { _null: true } },
        { start_date: { _gte: startOfToday() } },
      ],
    },
  ];
}
```

**Typer i SDK'et.**

- Datofelter skal markeres som `'datetime'` eller `'date'` i schema-typen. Ellers tillader SDK'et ikke `_gte` på dem.
- Filtre på en relation skal gå gennem relationens felter, fx `category: { id: ... }`.
- `_nnull` er ikke tilladt på felter, der ikke kan være null. Filteret på kategori og sted blev derfor droppet. Det kan forsvares, fordi felterne er påkrævede i CMS'et.

**Forrige og næste event.** Det krævede to kald, som kører parallelt: ét efter alle publicerede events (slug, titel, dato) og ét efter selve eventet med blokke.

## Hvis API'et skal bruges senere

1. `npm install @directus/sdk`
2. Opret en klient med `createDirectus<Schema>(DIRECTUS_URL).with(rest())`.
3. Giv Public-rollen læseret som beskrevet ovenfor.
4. Skriv én repository-fil om ad gangen. Sammenlign resultatet med SQL-versionen i en test med `expect(api).toEqual(sql)`, før du skifter.
