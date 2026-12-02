import { fail } from '@sveltejs/kit';
import { findCategoryNames } from '#lib/server/repositories/categories.js';
import { createEventSubmission } from '#lib/server/repositories/event-submissions.js';
import { validateSubmission } from '#lib/submission.js';
import { todayKey } from '#lib/utils/dates.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async () => ({
	categories: await findCategoryNames()
});

export const actions = {
	default: async ({ request }) => {
		const data = await request.formData();

		// Skjult felt, som kun spam-robotter udfylder. De får en "succes", men intet gemmes.
		if (String(data.get('website') ?? '').trim()) return { success: true };

		const categories = await findCategoryNames();
		const result = validateSubmission(data, categories, todayKey());
		if (!result.ok) return fail(400, { values: result.values, errors: result.errors });

		await createEventSubmission(result.values);
		return { success: true };
	}
} satisfies Actions;
