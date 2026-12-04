import { findWeekEvents } from '#lib/server/repositories/events.js';
import { findCategoryNames } from '#lib/server/repositories/categories.js';
import {
	findAddEventCta,
	findAnnouncement,
	findCoverWords
} from '#lib/server/repositories/frontpage.js';
import type { PageServerLoad } from './$types';

// kører på serveren ved hver forespørgsel – henter forsidens indhold fra CMS'et parallelt
export const load: PageServerLoad = async () => {
	const [events, categories, coverWords, addEventCta, announcement] = await Promise.all([
		findWeekEvents(),
		findCategoryNames(),
		findCoverWords(),
		findAddEventCta(),
		findAnnouncement()
	]);
	return { events, categories, coverWords, addEventCta, announcement };
};
