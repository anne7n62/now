import { pool } from '#lib/server/db.js';
import { DIRECTUS_FORM_TOKEN, DIRECTUS_URL } from '$app/env/private';
import { IMAGE, type SubmissionValues } from '#lib/submission.js';

/**
 * Tjekker filens første bytes. Filtypen fra browseren kan forfalskes, indholdet kan ikke.
 */
export async function isAllowedImage(file: File): Promise<boolean> {
	const b = new Uint8Array(await file.slice(0, 12).arrayBuffer());
	const ascii = (from: number, to: number) => String.fromCharCode(...b.slice(from, to));
	const jpeg = b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
	const png = b[0] === 0x89 && ascii(1, 4) === 'PNG';
	const webp = ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP';
	return (jpeg || png || webp) && IMAGE.types.includes(file.type);
}

/**
 * Uploader billedet til d9's filbibliotek som brugeren "Add Event form".
 * Rollen må kun oprette filer i mappen "Event submissions". Returnerer filens id.
 */
export async function uploadSubmissionImage(
	file: File,
	title: string,
	credit: string
): Promise<string> {
	const body = new FormData();
	body.append('title', title);
	if (credit) body.append('copyright', credit);
	body.append('file', file, file.name); // d9 kræver, at filen kommer sidst

	const response = await fetch(`${DIRECTUS_URL}/files`, {
		method: 'POST',
		headers: { Authorization: `Bearer ${DIRECTUS_FORM_TOKEN}` },
		body
	});
	if (!response.ok)
		throw new Error(`Image upload failed: ${response.status} ${await response.text()}`);

	const { data } = (await response.json()) as { data: { id: string } };
	return data.id;
}

/**
 * Gemmer en indsendt event-anmodning i "event_submissions" med status 'new'.
 * Sætter redaktøren den til approved i d9, opretter en flow eventet i weekly_events.
 * Alle værdier sendes som parametre ($1, $2 …), så brugerinput aldrig bliver til SQL.
 */
export async function createEventSubmission(
	values: SubmissionValues,
	imageId: string | null
): Promise<void> {
	await pool.query(
		`INSERT INTO event_submissions
			(id, status, title, categories, start_date, venue, city, external_url, extra_description,
			 image, contact_name, contact_email, date_created)
		 VALUES
			($1, 'new', $2, $3::json, ($4::date + $5::time) AT TIME ZONE 'Europe/Copenhagen', $6, $7, $8, $9,
			 $10, $11, $12, now())`,
		[
			crypto.randomUUID(),
			values.title,
			JSON.stringify(values.categories),
			values.date,
			values.time,
			values.venue,
			values.city,
			values.url || null,
			values.description || null,
			imageId,
			values.name,
			values.email
		]
	);
}
