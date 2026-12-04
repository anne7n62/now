// Validering af svar på månedens spørgsmål (Editorial). Delt fil uden server-afhængigheder,
// så grænserne kan vises i formularen. Selve valideringen kører i form-action på serveren.

export type AnswerValues = {
	answer: string;
	name: string;
	area: string;
	consent: boolean;
};

export type AnswerErrors = Partial<Record<keyof AnswerValues, string>>;

export const ANSWER_LIMITS = { answer: 140, name: 60, area: 60 } as const;

const text = (data: FormData, key: string) => String(data.get(key) ?? '').trim();

export function validateAnswer(
	data: FormData
): { ok: true; values: AnswerValues } | { ok: false; values: AnswerValues; errors: AnswerErrors } {
	const values: AnswerValues = {
		answer: text(data, 'answer'),
		name: text(data, 'name'),
		area: text(data, 'area'),
		consent: data.get('consent') === 'on'
	};

	const errors: AnswerErrors = {};
	if (!values.answer) errors.answer = 'Write an answer first.';
	else if (values.answer.length > ANSWER_LIMITS.answer)
		errors.answer = `Keep it under ${ANSWER_LIMITS.answer} characters.`;
	if (values.name.length > ANSWER_LIMITS.name) errors.name = 'The name is too long.';
	if (values.area.length > ANSWER_LIMITS.area) errors.area = 'That part of town is too long.';
	if (!values.consent) errors.consent = 'Tick the box so we may publish your answer.';

	return Object.keys(errors).length ? { ok: false, values, errors } : { ok: true, values };
}
