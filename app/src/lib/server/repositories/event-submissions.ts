import { pool } from '#lib/server/db.js';
import type { SubmissionValues } from '#lib/submission.js';

/**
 * Gemmer en indsendt event-anmodning i "event_submissions" med status 'new'.
 * Redaktøren ser den i d9 og opretter eventet i kalenderen, hvis det godkendes.
 * Alle værdier sendes som parametre ($1, $2 …), så brugerinput aldrig bliver til SQL.
 */
export async function createEventSubmission(values: SubmissionValues): Promise<void> {
	await pool.query(
		`INSERT INTO event_submissions
			(id, status, title, category, start_date, venue, city, external_url, description,
			 contact_name, contact_email, date_created)
		 VALUES
			($1, 'new', $2, $3, ($4::date + $5::time) AT TIME ZONE 'Europe/Copenhagen', $6, $7, $8, $9,
			 $10, $11, now())`,
		[
			crypto.randomUUID(),
			values.title,
			values.category,
			values.date,
			values.time,
			values.venue,
			values.city,
			values.url || null,
			values.description || null,
			values.name,
			values.email
		]
	);
}
