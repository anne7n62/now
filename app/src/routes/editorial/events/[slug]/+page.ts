import { error } from '@sveltejs/kit';
import { getBigEvent } from '#lib/big-events.js';
import type { PageLoad } from './$types';

// Henter eventet ud fra sluggen i URL'en. Ukendt slug giver en 404.
// Når big events kommer i CMS'et, bliver filen til +page.server.ts med et repository.
export const load: PageLoad = ({ params }) => {
	const result = getBigEvent(params.slug);
	if (!result) error(404, 'Event not found');
	return result;
};
