import { pool } from '#lib/server/db.js';
import { cleanCoverWords } from '#lib/cover.js';
import type { AddEventCta, Announcement } from '#lib/types.js';

/** Ordene, der snurrer i forsidens overskrift (singleton "frontpage_cover" i CMS'et) */
export async function findCoverWords(): Promise<string[]> {
	const { rows } = await pool.query<{ spin_words: unknown }>(
		`SELECT spin_words FROM frontpage_cover LIMIT 1`
	);
	return cleanCoverWords(rows[0]?.spin_words);
}

/** Billetten under kalenderen (singleton "frontpage_add_event"). null skjuler den. */
export async function findAddEventCta(): Promise<AddEventCta | null> {
	const { rows } = await pool.query<{
		title: string | null;
		title_accent: string | null;
		text: string | null;
		button_label: string | null;
	}>(`SELECT title, title_accent, text, button_label FROM frontpage_add_event LIMIT 1`);

	const row = rows[0];
	if (!row?.title || !row.button_label) return null;
	return {
		title: { text: row.title, accent: row.title_accent ?? '' },
		text: row.text?.trim() || null,
		buttonLabel: row.button_label
	};
}

export const ANNOUNCEMENT_TAGS = { max: 6, maxLength: 20 };

/** Den blå sektion nederst (singleton "frontpage_announcement"). null skjuler den. */
export async function findAnnouncement(): Promise<Announcement | null> {
	const { rows } = await pool.query<{ eyebrow: string | null; text: string | null; tags: unknown }>(
		`SELECT eyebrow, text, tags FROM frontpage_announcement LIMIT 1`
	);

	const row = rows[0];
	if (!row?.text) return null;

	// CMS'et advarer kun ved for lange tags, så grænsen håndhæves også her
	const tags = Array.isArray(row.tags)
		? row.tags
				.map((tag) => (typeof tag?.label === 'string' ? tag.label.trim() : ''))
				.filter((label) => label && label.length <= ANNOUNCEMENT_TAGS.maxLength)
				.slice(0, ANNOUNCEMENT_TAGS.max)
		: [];

	return { eyebrow: row.eyebrow ?? '', text: row.text, tags };
}
