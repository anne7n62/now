import { pool } from '#lib/server/db.js';
import type { AnswerValues } from '#lib/answer.js';
import type { ReaderAnswer } from '#lib/types.js';

/**
 * ggemmer et læsersvar med status 'new'. Det vises først, når en redaktør har sat det til 'approved' i CMS'et.
 * ale værdier sendes som parametre ($1, $2 …), så brugerinput aldrig bliver til SQL.
 */
export async function createReaderAnswer(issue: number, values: AnswerValues): Promise<void> {
	await pool.query(
		`INSERT INTO reader_answers (id, status, issue, answer, name, area, date_created)
		 VALUES ($1, 'new', $2, $3, $4, $5, now())`,
		[crypto.randomUUID(), issue, values.answer, values.name || null, values.area || null]
	);
}

/** de nyeste godkendte svar til en udgave af Editorial */
export async function findApprovedAnswers(issue: number, limit = 12): Promise<ReaderAnswer[]> {
	const { rows } = await pool.query<ReaderAnswer>(
		`SELECT id, answer, name, area
		 FROM reader_answers
		 WHERE status = 'approved' AND issue = $1
		 ORDER BY date_created DESC NULLS LAST
		 LIMIT $2`,
		[issue, limit]
	);
	return rows;
}
