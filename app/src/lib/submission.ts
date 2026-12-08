// Validering af "Add event"-formularen. Delt fil (ingen server-afhængigheder), så grænserne
// kan bruges i formularen. Selve valideringen kaldes i form-action på serveren og kan ikke omgås.
// Felterne svarer til weekly_events, så en godkendt indsendelse kan blive til et event uden ændringer.

export type SubmissionValues = {
	title: string;
	categories: string[];
	date: string; // 'YYYY-MM-DD'
	time: string; // 'HH:MM'
	venue: string;
	city: string;
	url: string;
	description: string; // weekly_events.extra_description
	imageCredit: string; // copyright på billedfilen
	name: string;
	email: string;
	consent: boolean;
};

export type SubmissionErrors = Partial<Record<keyof SubmissionValues | 'image', string>>;

export const LIMITS = {
	title: 80,
	venue: 100,
	city: 60,
	url: 2048,
	description: 300,
	imageCredit: 100,
	name: 100
};

/** Billeder fra formularen: JPG, PNG eller WebP på højst 10 MB */
export const IMAGE = {
	maxBytes: 10 * 1024 * 1024,
	types: ['image/jpeg', 'image/png', 'image/webp'],
	accept: '.jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp'
};

const text = (data: FormData, key: string) => String(data.get(key) ?? '').trim();

type Result =
	| { ok: true; values: SubmissionValues; image: File | null }
	| { ok: false; values: SubmissionValues; errors: SubmissionErrors };

export function validateSubmission(data: FormData, categories: string[], today: string): Result {
	const values: SubmissionValues = {
		title: text(data, 'title'),
		categories: [...new Set(data.getAll('categories').map(String))],
		date: text(data, 'date'),
		time: text(data, 'time'),
		venue: text(data, 'venue'),
		city: text(data, 'city'),
		url: text(data, 'url'),
		description: text(data, 'description'),
		imageCredit: text(data, 'imageCredit'),
		name: text(data, 'name'),
		email: text(data, 'email'),
		consent: data.get('consent') === 'on'
	};

	// Et tomt filfelt sendes som en fil uden navn og indhold
	const file = data.get('image');
	const image = file instanceof File && file.size > 0 ? file : null;

	const errors: SubmissionErrors = {};

	if (!values.title) errors.title = 'Give your event a title.';
	else if (values.title.length > LIMITS.title)
		errors.title = `The title can be at most ${LIMITS.title} characters.`;

	if (!values.categories.length) errors.categories = 'Choose at least one type of event.';
	else if (values.categories.some((category) => !categories.includes(category)))
		errors.categories = 'Choose types from the list.';

	if (!/^\d{4}-\d{2}-\d{2}$/.test(values.date)) errors.date = 'Choose the date of the event.';
	else if (values.date < today) errors.date = 'The date has already passed.';

	if (!/^\d{2}:\d{2}$/.test(values.time)) errors.time = 'Choose when the event starts.';

	if (!values.venue) errors.venue = 'Tell us where the event takes place.';
	else if (values.venue.length > LIMITS.venue) errors.venue = 'The venue name is too long.';

	if (!values.city) errors.city = 'Tell us which city.';
	else if (values.city.length > LIMITS.city) errors.city = 'The city name is too long.';

	if (values.url) {
		let valid = false;
		try {
			const parsed = new URL(values.url);
			valid = parsed.protocol === 'https:' || parsed.protocol === 'http:';
		} catch {
			valid = false;
		}
		if (!valid) errors.url = 'Write the full address, starting with https://';
		else if (values.url.length > LIMITS.url) errors.url = 'The link is too long.';
	}

	if (values.description.length > LIMITS.description)
		errors.description = `The description can be at most ${LIMITS.description} characters.`;

	if (image && !IMAGE.types.includes(image.type)) errors.image = 'Choose a JPG, PNG or WebP image.';
	else if (image && image.size > IMAGE.maxBytes) errors.image = 'The image can be at most 10 MB.';

	if (values.imageCredit.length > LIMITS.imageCredit)
		errors.imageCredit = 'The photo credit is too long.';

	if (!values.name) errors.name = 'Tell us your name.';
	else if (values.name.length > LIMITS.name) errors.name = 'The name is too long.';

	if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email))
		errors.email = 'Write a valid email, e.g. name@example.com.';

	if (!values.consent) errors.consent = 'Please confirm before you send.';

	return Object.keys(errors).length ? { ok: false, values, errors } : { ok: true, values, image };
}
