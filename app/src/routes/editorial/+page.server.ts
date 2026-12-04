import { error, fail } from '@sveltejs/kit';
import { validateAnswer } from '#lib/answer.js';
import { findEditorial, findIssueNumber } from '#lib/server/repositories/editorial.js';
import {
	createReaderAnswer,
	findApprovedAnswers
} from '#lib/server/repositories/reader-answers.js';
import type { Actions, PageServerLoad } from './$types';

// alle sektioner kommer fra CMS'et.
export const load: PageServerLoad = async () => {
	const editorial = await findEditorial();
	if (!editorial) error(404, 'Editorial not found');
	//svar vises kun når de er godkendt i cms
	const answers = editorial.question ? await findApprovedAnswers(editorial.issue) : [];
	return { editorial, answers };
};

export const actions = {
	answer: async ({ request }) => {
		const data = await request.formData();

		// skjult felt, som kun bots udfylder
		if (String(data.get('website') ?? '').trim()) return { success: true };

		// nummeret tages fra serveren, ikke fra formularen, så det ikke kan ændres udefra
		const current = await findIssueNumber();
		if (!current?.hasQuestion)
			return fail(400, { errors: { answer: 'There is no question right now.' } });

		const result = validateAnswer(data);
		if (!result.ok) return fail(400, { values: result.values, errors: result.errors });

		await createReaderAnswer(current.issue, result.values);
		return { success: true };
	}
} satisfies Actions;
