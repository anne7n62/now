import { pool } from '#lib/server/db.js';
import { DIRECTUS_URL } from '$app/env/private';
import type { CalendarEvent } from '#lib/types.js';

const LOCAL = `AT TIME ZONE 'Europe/Copenhagen'`;

/** Rækken som den kommer fra databasen  */
type EventRow = Omit<CalendarEvent, 'image'> & {
	image_file: string | null;
	image_alt: string | null;
	image_copyright: string | null;
	image_width: number | null;
	image_height: number | null;
};

/* Publicerede weekly events: fra i dag (dage, der er overstået, vises ikke) og til og med søndag i uge 4.
 */
export async function findWeekEvents(): Promise<CalendarEvent[]> {
	const { rows } = await pool.query<EventRow>(
		`SELECT e.id,
		        e.title,
		        e.extra_description                           AS "extraDescription",
		        COALESCE(
		          array_agg(c.name ORDER BY c.sort NULLS LAST, c.name) FILTER (WHERE c.id IS NOT NULL),
		          '{}'
		        )                                             AS categories,
		        to_char(e.start_date ${LOCAL}, 'YYYY-MM-DD')  AS date,
		        to_char(e.start_date ${LOCAL}, 'HH24:MI')     AS time,
		        v.name                                        AS venue,
		        v.city,
		        e.external_url                                AS url,
		        f.id                                          AS image_file,
		        i.alt                                         AS image_alt,
		        i.copyright                                   AS image_copyright,
		        f.width                                       AS image_width,
		        f.height                                      AS image_height
		   FROM weekly_events e
		   JOIN venues v                         ON v.id = e.venue
		   LEFT JOIN weekly_events_categories ec ON ec.weekly_events_id = e.id
		   LEFT JOIN categories c                ON c.id = ec.categories_id
		   LEFT JOIN images i                    ON i.id = e.image
		   LEFT JOIN directus_files f            ON f.id = i.file
		  WHERE e.status = 'published'
		    AND e.start_date ${LOCAL} >= date_trunc('day',  now() ${LOCAL})
		    AND e.start_date ${LOCAL} <  date_trunc('week', now() ${LOCAL}) + interval '4 weeks'
		  GROUP BY e.id, v.id, i.id, f.id
		  ORDER BY e.start_date`
	);

	return rows.map(
		({ image_file, image_alt, image_copyright, image_width, image_height, ...event }) => ({
			...event,
			image: image_file
				? {
						// d9 skalerer og konverterer billedet: ~90 KB WebP i stedet for ~500 KB PNG
						src: `${DIRECTUS_URL}/assets/${image_file}?width=900&format=webp`,
						alt: image_alt ?? '',
						copyright: image_copyright,
						width: image_width ?? 1750,
						height: image_height ?? 1250
					}
				: null
		})
	);
}
