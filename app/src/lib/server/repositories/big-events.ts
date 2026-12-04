import { pool } from '#lib/server/db.js';
import { imageJson, toImage, type ImageJson } from '#lib/server/repositories/images.js';
import type { BigEvent, BigEventTeaser, ContentBlock, EventLink } from '#lib/types.js';

const LOCAL = `AT TIME ZONE 'Europe/Copenhagen'`;

type BigEventRow = Omit<BigEvent, 'image' | 'links' | 'blocks'> & {
	image: ImageJson;
	links: unknown;
};

const SELECT = `
	SELECT e.id,
	       e.slug,
	       e.title,
	       c.name                                       AS category,
	       to_char(e.start_date ${LOCAL}, 'YYYY-MM-DD') AS date,
	       to_char(e.end_date, 'YYYY-MM-DD')            AS "endDate",
	       to_char(e.start_date ${LOCAL}, 'HH24:MI')    AS time,
	       v.name                                       AS venue,
	       v.city,
	       e.ticket_url                                 AS "ticketUrl",
	       ${imageJson('e.image')}                      AS image,
	       e.about_heading                              AS "aboutHeading",
	       e.about,
	       e.is_new                                     AS "isNew",
	       e.sold_out                                   AS "soldOut",
	       e.links
	  FROM big_events e
	  JOIN categories c ON c.id = e.category
	  JOIN venues v     ON v.id = e.venue`;

// Et event med slutdato vises, til slutdatoen er overstået
const UPCOMING = `COALESCE(e.end_date, (e.start_date ${LOCAL})::date) >= (now() ${LOCAL})::date`;

/** Links fra CMS'ets liste. Rækker uden tekst eller link springes over. */
function cleanLinks(value: unknown): EventLink[] {
	if (!Array.isArray(value)) return [];
	return value
		.filter((link) => typeof link?.label === 'string' && typeof link?.url === 'string')
		.map(({ label, url }) => ({ label: label.trim(), url: url.trim() }))
		.filter((link) => link.label && link.url)
		.slice(0, 3);
}

function toEvent({ image, links, ...row }: BigEventRow, blocks: ContentBlock[] = []): BigEvent {
	return { ...row, image: toImage(image), links: cleanLinks(links), blocks };
}

type BlockRow = {
	id: number;
	collection: string;
	html: string | null;
	text: string | null;
	author: string | null;
	image: ImageJson;
	caption: string | null;
	label: string | null;
	url: string | null;
	variant: 'primary' | 'secondary' | null;
};

/** Indholdsblokkene under teksten, i den rækkefølge redaktøren har lagt dem */
async function findBlocks(eventId: string): Promise<ContentBlock[]> {
	const { rows } = await pool.query<BlockRow>(
		`SELECT b.id, b.collection,
		        r.html,
		        q.text, q.author,
		        ${imageJson('bi.image')} AS image, bi.caption,
		        k.label, k.url, k.variant
		   FROM big_events_blocks b
		   LEFT JOIN block_richtext r ON b.collection = 'block_richtext' AND r.id::text = b.item
		   LEFT JOIN block_quote q    ON b.collection = 'block_quote'    AND q.id::text = b.item
		   LEFT JOIN block_image bi   ON b.collection = 'block_image'    AND bi.id::text = b.item
		   LEFT JOIN block_button k   ON b.collection = 'block_button'   AND k.id::text = b.item
		  WHERE b.big_events_id = $1
		  ORDER BY b.sort NULLS LAST, b.id`,
		[eventId]
	);

	return rows.flatMap((row): ContentBlock[] => {
		const id = String(row.id);
		switch (row.collection) {
			case 'block_richtext':
				return row.html ? [{ id, type: 'richtext', html: row.html }] : [];
			case 'block_quote':
				return row.text ? [{ id, type: 'quote', text: row.text, author: row.author }] : [];
			case 'block_image': {
				const image = toImage(row.image, 1400);
				return image ? [{ id, type: 'image', image, caption: row.caption }] : [];
			}
			case 'block_button':
				return row.label && row.url
					? [
							{
								id,
								type: 'button',
								label: row.label,
								url: row.url,
								variant: row.variant ?? 'secondary'
							}
						]
					: [];
			default:
				return [];
		}
	});
}

/** De næste kommende big events i datoorden. Et event med slutdato vises, til det er slut. */
export async function findUpcomingEvents(limit: number): Promise<BigEvent[]> {
	const { rows } = await pool.query<BigEventRow>(
		`${SELECT}
		  WHERE e.status = 'published' AND ${UPCOMING}
		  ORDER BY e.start_date
		  LIMIT $1`,
		[limit]
	);
	return rows.map((row) => toEvent(row));
}

/** Et publiceret event ud fra sluggen, med forrige og næste i datoorden. null, hvis det ikke findes. */
export async function findBigEvent(slug: string) {
	const { rows } = await pool.query<BigEventRow>(
		`${SELECT}
		  WHERE e.status = 'published'
		  ORDER BY e.start_date`
	);

	const index = rows.findIndex((row) => row.slug === slug);
	if (index === -1) return null;

	const toTeaser = ({ slug, title, date }: BigEventRow): BigEventTeaser => ({ slug, title, date });
	const row = rows[index];

	return {
		event: toEvent(row, await findBlocks(row.id)),
		previous: index > 0 ? toTeaser(rows[index - 1]) : null,
		next: index < rows.length - 1 ? toTeaser(rows[index + 1]) : null
	};
}
