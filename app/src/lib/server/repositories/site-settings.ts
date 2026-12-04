import { pool } from '#lib/server/db.js';

export type SiteSettings = { instagramUrl: string };

const FALLBACK: SiteSettings = { instagramUrl: 'https://www.instagram.com/' };

/** fælles indstillinger for hele sitet (singleton "site_settings") */
export async function findSiteSettings(): Promise<SiteSettings> {
	const { rows } = await pool.query<{ instagram_url: string | null }>(
		`SELECT instagram_url FROM site_settings LIMIT 1`
	);
	return { instagramUrl: rows[0]?.instagram_url?.trim() || FALLBACK.instagramUrl };
}
