import { error } from '@sveltejs/kit';
import { findBigEvent } from '#lib/server/repositories/big-events.js';
import type { PageServerLoad } from './$types';

// henter eventet ud fra sluggen i URL'en
export const load: PageServerLoad = async ({ params }) => {
	const result = await findBigEvent(params.slug);
	if (!result) error(404, 'Event not found');
	return result;
};
