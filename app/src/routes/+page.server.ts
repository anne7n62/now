import { findWeekEvents } from '#lib/server/repositories/events.js';
import { findCategoryNames } from '#lib/server/repositories/categories.js';
import type { PageServerLoad } from './$types';

// Kører på serveren ved hver forespørgsel – henter events og kategorier parallelt
export const load: PageServerLoad = async () => {
	const [events, categories] = await Promise.all([findWeekEvents(), findCategoryNames()]);
	return { events, categories };
};
