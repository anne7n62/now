import { pool } from '#lib/server/db.js';

/** kategorier fra cms dukker automatisk op */
export async function findCategoryNames(): Promise<string[]> {
	const { rows } = await pool.query<{ name: string }>(
		`SELECT name FROM categories ORDER BY sort NULLS LAST, name`
	);
	return rows.map((row) => row.name);
}
