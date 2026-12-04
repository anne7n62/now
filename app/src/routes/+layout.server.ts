import { findSiteSettings } from '#lib/server/repositories/site-settings.js';
import type { LayoutServerLoad } from './$types';

// fælles for alle sider, fx instagram-linket i footeren
export const load: LayoutServerLoad = async () => {
	return { site: await findSiteSettings() };
};
