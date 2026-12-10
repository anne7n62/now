//har brugt dette script til at flytte indhold fra den lokale database til D9

// Flytter indholdet fra den lokale database til Directus på serveren via Directus' API.
//
// Kør fra mappen app/ (så app/.env og app/node_modules bruges):
//   node <sti>/migrate-content_v1.mjs --dry-run   læser kun lokalt (og tjekker serveren, hvis token er sat)
//   node <sti>/migrate-content_v1.mjs             flytter indholdet
//
// Kræver:
//   NOW_REMOTE_TOKEN  statisk token for en admin-bruger i Directus på serveren (sættes i terminalen, aldrig i git)
//   NOW_REMOTE_URL    valgfri, standard https://now-cms.annemette.co
//   DATABASE_URL      den lokale database (læses fra app/.env)
//
// Skemaet skal allerede være indlæst på serveren (schema apply + constraints.sql).
// Scriptet kan køres igen: rækker og filer, der allerede er flyttet, springes over.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

// pg hentes fra app/node_modules i den mappe, scriptet køres fra
const pg = createRequire(path.resolve('package.json'))('pg');

const DRY_RUN = process.argv.includes('--dry-run');
const REMOTE = (process.env.NOW_REMOTE_URL ?? 'https://now-cms.annemette.co').replace(/\/$/, '');
const TOKEN = process.env.NOW_REMOTE_TOKEN;
const UPLOADS = path.resolve('../cms/uploads');
const MAP_FILE = path.join(os.tmpdir(), 'now-migrate-files-map.json');
const OFFLINE = DRY_RUN && !TOKEN; // dry run uden token: kun lokal læsning

if (fs.existsSync('.env')) process.loadEnvFile('.env');
if (!process.env.DATABASE_URL) fail('DATABASE_URL mangler. Kør scriptet fra mappen app/.');
if (!TOKEN && !DRY_RUN)
	fail('NOW_REMOTE_TOKEN mangler. Sæt den i terminalen: export NOW_REMOTE_TOKEN=...');

// timestamptz som ISO og date som tekst, så intet flytter sig en dag på grund af tidszoner
pg.types.setTypeParser(1184, (v) => new Date(v).toISOString());
pg.types.setTypeParser(1082, (v) => v);

/** Tabeller med UUID som nøgle. Rækkefølgen følger relationerne: det, der peges på, kommer først. */
const UUID_TABLES = [
	'images',
	'categories',
	'venues',
	'block_richtext',
	'block_quote',
	'block_image',
	'block_button',
	'weekly_events',
	'big_events',
	'reader_answers',
	'event_submissions'
];

/** Tabeller med tal-nøgle, som ingen andre peger på. Id'et udelades, så databasens tæller passer bagefter. */
const SERIAL_TABLES = ['weekly_events_categories', 'big_events_blocks'];

const SINGLETONS = [
	'site_settings',
	'frontpage_cover',
	'frontpage_add_event',
	'frontpage_announcement',
	'editorial_cover',
	'editorial_note',
	'editorial_local_voice',
	'editorial_city_moment',
	'editorial_feature',
	'editorial_sound',
	'editorial_question',
	'editorial_manifesto'
];

const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
try {
	if (OFFLINE) console.log('Dry run uden token: læser kun den lokale database.\n');
	else await checkRemote();

	const fileMap = await migrateFiles();
	for (const table of UUID_TABLES) await migrateUuidTable(table, fileMap);
	for (const table of SERIAL_TABLES) await migrateSerialTable(table);
	for (const table of SINGLETONS) await migrateSingleton(table);
	console.log(DRY_RUN ? '\nDry run færdig. Intet er skrevet.' : '\nFærdig.');
} finally {
	await db.end();
}

// ---------------------------------------------------------------------------

async function checkRemote() {
	const me = await api('GET', '/users/me?fields=email,role.name');
	console.log(
		`Forbundet til ${REMOTE} som ${me.data.email} (${me.data.role?.name ?? 'ukendt rolle'})`
	);
	for (const table of [...UUID_TABLES, ...SERIAL_TABLES, ...SINGLETONS]) {
		const res = await fetch(`${REMOTE}/items/${table}?limit=0`, { headers: auth() });
		if (!res.ok)
			fail(`Collection "${table}" findes ikke på serveren (${res.status}). Er skemaet indlæst?`);
	}
	console.log('Alle collections findes på serveren.\n');
}

/** Uploader filerne. Returnerer gammelt id → nyt id og gemmer det undervejs, så en ny kørsel kan fortsætte. */
async function migrateFiles() {
	const map = fs.existsSync(MAP_FILE) ? JSON.parse(fs.readFileSync(MAP_FILE, 'utf8')) : {};
	const { rows } = await db.query(
		`SELECT id, filename_disk, filename_download, title, description, type FROM directus_files ORDER BY uploaded_on`
	);
	const todo = rows.filter((f) => !map[f.id]);
	console.log(`directus_files: ${rows.length} lokalt, ${todo.length} mangler`);

	for (const file of todo) {
		const local = path.join(UPLOADS, file.filename_disk);
		if (!fs.existsSync(local)) fail(`Filen findes ikke lokalt: ${local}`);
		if (DRY_RUN) continue;

		const blob = await fs.openAsBlob(local, { type: file.type });
		const form = (withId) => {
			const f = new FormData();
			if (withId) f.append('id', file.id); // forsøg at beholde id'et
			f.append('filename_download', file.filename_download);
			if (file.title) f.append('title', file.title);
			if (file.description) f.append('description', file.description);
			f.append('file', blob, file.filename_download);
			return f;
		};

		// Afviser Directus et medsendt id, uploades filen uden, og det nye id bruges via map
		const res =
			(await api('POST', '/files', form(true), { optional: true })) ??
			(await api('POST', '/files', form(false)));
		map[file.id] = res.data.id;
		fs.writeFileSync(MAP_FILE, JSON.stringify(map, null, 2));
		process.stdout.write('.');
	}
	if (todo.length && !DRY_RUN) console.log();
	return map;
}

async function migrateUuidTable(table, fileMap) {
	const { rows } = await db.query(`SELECT * FROM "${table}"`);
	const existing = OFFLINE
		? new Set()
		: new Set((await api('GET', `/items/${table}?fields=id&limit=-1`)).data.map((row) => row.id));
	const todo = rows.filter((row) => !existing.has(row.id));
	console.log(`${table}: ${rows.length} lokalt, ${todo.length} mangler`);
	if (!todo.length || DRY_RUN) return;

	if (table === 'images') {
		for (const row of todo) {
			if (!fileMap[row.file])
				fail(`Billede ${row.id} peger på en fil, der ikke er uploadet: ${row.file}`);
			row.file = fileMap[row.file];
		}
	}
	await createInBatches(table, todo);
}

async function migrateSerialTable(table) {
	const { rows } = await db.query(`SELECT * FROM "${table}" ORDER BY id`);
	if (!OFFLINE) {
		const remote = Number((await api('GET', `/items/${table}?aggregate[count]=*`)).data[0].count);
		if (remote > 0) {
			console.log(`${table}: findes allerede på serveren (${remote} rækker), springes over`);
			return;
		}
	}
	console.log(`${table}: ${rows.length} rækker`);
	if (DRY_RUN) return;
	await createInBatches(
		table,
		rows.map(({ id, ...rest }) => rest)
	);
}

async function migrateSingleton(table) {
	const { rows } = await db.query(`SELECT * FROM "${table}" LIMIT 1`);
	if (!rows.length) {
		console.log(`${table}: tom lokalt, springes over`);
		return;
	}
	const { id, ...values } = rows[0];
	console.log(`${table}: opdateres`);
	if (DRY_RUN) return;
	await api('PATCH', `/items/${table}`, values);
}

async function createInBatches(table, rows, size = 25) {
	for (let i = 0; i < rows.length; i += size) {
		await api('POST', `/items/${table}`, rows.slice(i, i + size));
	}
}

// ---------------------------------------------------------------------------

function auth() {
	return { Authorization: `Bearer ${TOKEN}` };
}

async function api(method, url, body, { optional = false } = {}) {
	const isForm = body instanceof FormData;
	const res = await fetch(`${REMOTE}${url}`, {
		method,
		headers: { ...auth(), ...(body && !isForm ? { 'Content-Type': 'application/json' } : {}) },
		body: body ? (isForm ? body : JSON.stringify(body)) : undefined
	});
	if (!res.ok && optional && res.status === 400) return null;
	if (!res.ok) {
		const text = await res.text();
		fail(`${method} ${url} fejlede (${res.status}): ${text.slice(0, 500)}`);
	}
	return res.status === 204 ? {} : res.json();
}

function fail(message) {
	console.error(`\nFejl: ${message}`);
	process.exit(1);
}
