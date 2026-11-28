import type { HandleServerError } from '@sveltejs/kit/hooks';

// Uventede fejl fx db nede
export const handleError: HandleServerError = ({ kind, error }) => {
	if (kind !== 'unknown') return;
	console.error(error);
	return { message: 'Noget gik galt. Prøv igen senere.' };
};
