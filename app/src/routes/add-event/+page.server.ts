import { fail } from '@sveltejs/kit';
import { findCategoryNames } from '#lib/server/repositories/categories.js';
import {
	createEventSubmission,
	isAllowedImage,
	uploadSubmissionImage
} from '#lib/server/repositories/event-submissions.js';
import { validateSubmission, type SubmissionErrors } from '#lib/submission.js';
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

		const { values, image } = result;
		const imageError = (status: number, message: string) =>
			fail(status, { values, errors: { image: message } as SubmissionErrors });
		let imageId: string | null = null;

		if (image) {
			if (!(await isAllowedImage(image)))
				return imageError(400, 'Choose a JPG, PNG or WebP image.');
			try {
				imageId = await uploadSubmissionImage(image, values.title, values.imageCredit);
			} catch (error) {
				console.error(error);
				return imageError(
					500,
					'We couldn’t save the image. Try again, or send the event without it.'
				);
			}
		}

		await createEventSubmission(values, imageId);
		return { success: true };
	}
} satisfies Actions;
