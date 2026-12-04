import type { QueryResultRow } from 'pg';
import { pool } from '#lib/server/db.js';
import { imageJson, toImage, type ImageJson } from '#lib/server/repositories/images.js';
import { findUpcomingEvents } from '#lib/server/repositories/big-events.js';
import { BIG_PLANS_COUNT } from '#lib/big-plans.js';
import { getIsoWeek } from '#lib/utils/dates.js';
import type { Editorial, ImageBlock } from '#lib/types.js';

/** Henter den ene række i en singleton. Navnet står fast i koden. */
async function single<T extends QueryResultRow>(sql: string): Promise<T | undefined> {
	const { rows } = await pool.query<T>(`${sql} LIMIT 1`);
	return rows[0];
}

const text = (value: string | null | undefined) => value?.trim() || null;

/** Et billede er påkrævet i CMS'et. Mangler det alligevel, vises et tomt felt i stedet for en fejl. */
const requiredImage = (image: ImageJson, width: number): ImageBlock =>
	toImage(image, width) ?? { src: '', alt: '', copyright: null, width: 1750, height: 1250 };

/** Ugerne fra "Fra uge" til "Til uge". Krydser udgaven nytår, fx uge 51 til 2, tælles videre. */
function weekRange(year: number, start: number, end: number): number[] {
	// 28. december ligger altid i årets sidste uge (52 eller 53)
	const weeksInYear = getIsoWeek(new Date(Date.UTC(year, 11, 28))).week;
	const last = end >= start ? end : end + weeksInYear;
	return Array.from({ length: last - start + 1 }, (_, i) => ((start + i - 1) % weeksInYear) + 1);
}

/** Tekster fra en liste i CMS'et, fx de tre "picks". Tomme rækker springes over. */
function pickStrings(value: unknown, key: string, max: number): string[] {
	if (!Array.isArray(value)) return [];
	return value
		.map((item) => (typeof item?.[key] === 'string' ? item[key].trim() : ''))
		.filter(Boolean)
		.slice(0, max);
}

type CoverRow = {
	issue: number;
	year: number;
	week_start: number;
	week_end: number;
	title: string;
	title_accent: string;
	lede: string | null;
	image: ImageJson;
	caption: string | null;
};

/** Hele Editorial-siden. Hver sektion hentes fra sin egen singleton, parallelt. */
export async function findEditorial(): Promise<Editorial | null> {
	const [cover, note, moment, voice, question, feature, sound, manifesto, curatedEvents] =
		await Promise.all([
			single<CoverRow>(
				`SELECT issue, year, week_start, week_end, title, title_accent, lede, caption,
				        ${imageJson('image')} AS image
				   FROM editorial_cover`
			),
			single<{ text: string | null }>(`SELECT text FROM editorial_note`),
			single<{ image: ImageJson; caption: string | null }>(
				`SELECT caption, ${imageJson('image')} AS image FROM editorial_city_moment`
			),
			single<{ heading: string; heading_accent: string; quote: string; author: string }>(
				`SELECT heading, heading_accent, quote, author FROM editorial_local_voice`
			),
			single<{ question: string | null; question_accent: string | null }>(
				`SELECT question, question_accent FROM editorial_question`
			),
			single<{
				eyebrow: string;
				title: string;
				text: string;
				image: ImageJson;
				handle: string | null;
				button_label: string | null;
				button_url: string | null;
			}>(
				`SELECT eyebrow, title, text, handle, button_label, button_url,
				        ${imageJson('image')} AS image
				   FROM editorial_feature`
			),
			single<{
				title: string | null;
				spotify_url: string | null;
				curator: string | null;
				picks: unknown;
			}>(`SELECT title, spotify_url, curator, picks FROM editorial_sound`),
			single<{ title: string; text: string }>(`SELECT title, text FROM editorial_manifesto`),
			findUpcomingEvents(BIG_PLANS_COUNT)
		]);

	// Uden et cover er der ingen side at vise
	if (!cover?.title) return null;

	const buttonLabel = text(feature?.button_label);
	const buttonUrl = text(feature?.button_url);
	const questionText = text(question?.question);
	const playlistTitle = text(sound?.title);
	const playlistUrl = text(sound?.spotify_url);

	return {
		issue: cover.issue,
		year: cover.year,
		weeks: weekRange(cover.year, cover.week_start, cover.week_end),
		title: { text: cover.title, accent: cover.title_accent },
		lede: text(cover.lede),
		coverImage: requiredImage(cover.image, 1800),
		coverCaption: text(cover.caption),
		note: note?.text ?? '',
		curatedEvents,
		cityMoment: {
			image: requiredImage(moment?.image ?? null, 2400),
			caption: moment?.caption ?? ''
		},
		localVoice: {
			eyebrow: null,
			heading: voice ? { text: voice.heading, accent: voice.heading_accent } : null,
			text: voice?.quote ?? '',
			author: voice?.author ?? '',
			link: null
		},
		question: questionText
			? { text: questionText, accent: text(question?.question_accent) ?? '' }
			: null,
		spotlight: {
			eyebrow: feature?.eyebrow ?? '',
			title: feature?.title ?? '',
			text: feature?.text ?? '',
			image: requiredImage(feature?.image ?? null, 1400),
			handle: text(feature?.handle),
			cta: buttonLabel && buttonUrl ? { label: buttonLabel, url: buttonUrl } : null
		},
		playlist:
			playlistTitle && playlistUrl
				? {
						title: playlistTitle,
						url: playlistUrl,
						curator: text(sound?.curator),
						picks: pickStrings(sound?.picks, 'text', 3)
					}
				: null,
		manifesto: { title: manifesto?.title ?? '', text: manifesto?.text ?? '' }
	};
}

/** Kun nummeret: bruges, når et læsersvar gemmes, så nummeret ikke kan ændres udefra */
export async function findIssueNumber(): Promise<{ issue: number; hasQuestion: boolean } | null> {
	const row = await single<{ issue: number; question: string | null }>(
		`SELECT c.issue, q.question
		   FROM editorial_cover c
		   LEFT JOIN editorial_question q ON true`
	);
	return row ? { issue: row.issue, hasQuestion: !!text(row.question) } : null;
}
