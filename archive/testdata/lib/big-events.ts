// Testdata til big events, indtil "big_events" findes i CMS'et.
import type { BigEvent, BigEventTeaser, ImageBlock } from '#lib/types.js';

const about = `In this river of nowness we hope you find something that sparks questions, that make you want to know more. Clues, hints. We hope you research albums, the year in which they were "downloaded from the sky", the historic references, the instrumentation, the producers, their stories, the songwriters, the notes on napkins, the breakups, the films that inspired them, the overlap and layers and complexities of art before we were trapped by algorithms and fragments.

We hope you research films, done in the 50's, 60's, 70's, the directors and the directors inspiring directors, art inspiring art. An infinite cycle. We hope that together, we surrender, fall,`;

const img = (file: string, alt: string, copyright: string | null = null): ImageBlock => ({
	src: `/images/big-events/${file}`,
	alt,
	copyright,
	width: 1750,
	height: 1250
});

export const bigEvents: BigEvent[] = [
	{
		id: 'big-1',
		slug: 'ponny',
		title: 'Ponny',
		category: 'Concert',
		date: '2027-02-03',
		endDate: null,
		time: '20:00',
		venue: 'Phono',
		city: 'Aarhus',
		ticketUrl: 'https://phono.billetten.dk/index/eventdetails/eventno/152890',
		image: img('ponny.png', 'Ponny'),
		aboutHeading: 'Om bandet',
		about,
		isNew: false,
		links: [
			{ label: 'Instagram', url: 'https://www.instagram.com/' },
			{ label: 'Website', url: 'https://phono.dk/' }
		],
		blocks: [
			{
				id: 'ponny-1',
				type: 'richtext',
				html: '<h2>Support</h2><p>The evening opens with <strong>Kasper Bjørke</strong> on the decks. Doors open at 19:00.</p><ul><li>18+ only</li><li>Cloakroom: 20 kr.</li></ul><p>Read more on <a href="https://phono.dk/">phono.dk</a>.</p>'
			},
			{
				id: 'ponny-2',
				type: 'quote',
				text: 'The best live band in Aarhus right now.',
				author: 'Claudia, NOW'
			},
			{
				id: 'ponny-3',
				type: 'image',
				image: img('ponny.png', 'Ponny live'),
				caption: 'Ponny at Phono, 2026'
			},
			{
				id: 'ponny-4',
				type: 'button',
				label: 'Listen on Spotify',
				url: 'https://open.spotify.com/',
				variant: 'secondary'
			}
		]
	},
	{
		id: 'big-2',
		slug: '100-wet',
		title: '100% Wet',
		category: 'Concert',
		date: '2027-03-12',
		endDate: null,
		time: '21:00',
		venue: 'VoxHall',
		city: 'Aarhus',
		ticketUrl: 'https://voxhall.dk/koncerter/100wet/',
		image: img('100-wet.png', '100% Wet'),
		aboutHeading: 'Om bandet',
		about,
		isNew: false,
		links: [{ label: 'Website', url: 'https://voxhall.dk/' }],
		blocks: []
	},
	{
		id: 'big-3',
		slug: 'downtown-july',
		title: 'Downtown July',
		category: 'Concert',
		date: '2027-04-22',
		endDate: null,
		time: '20:00',
		venue: 'Track',
		city: 'Aarhus',
		ticketUrl: null, // test: ingen billet-knap
		image: img('downtown-july.png', 'Downtown July', 'Test copyright'),
		aboutHeading: null, // test: ingen overskrift
		about,
		isNew: false,
		links: [],
		blocks: []
	},
	{
		id: 'big-4',
		slug: 'aros-permanent-exhibition',
		title: 'ARoS Permanent Exhibition 2.0',
		category: 'Art',
		date: '2026-11-27',
		endDate: '2027-01-31', // test: datointerval
		time: '10:00',
		venue: 'ARoS',
		city: 'Aarhus',
		ticketUrl: null,
		image: img('aros.png', 'ARoS Permanent Exhibition 2.0'),
		aboutHeading: 'Om udstillingen',
		about,
		isNew: false,
		links: [{ label: 'Website', url: 'https://www.aros.dk/' }],
		blocks: []
	},
	{
		id: 'big-5',
		slug: 'anne-linnet-julekoncert',
		title: "Anne Linnet's Julekoncert",
		category: 'Concert',
		date: '2026-12-12',
		endDate: null,
		time: '19:30',
		venue: 'Skt. Pauls Kirke',
		city: 'Aarhus',
		ticketUrl: 'https://www.billetto.dk/',
		image: img('julekoncert.png', "Anne Linnet's Julekoncert"),
		aboutHeading: null,
		about,
		isNew: true,
		links: [],
		blocks: []
	},
	{
		id: 'big-6',
		slug: 'ml-buch',
		title: 'ML Buch & Jules Reidy',
		category: 'Concert',
		date: '2027-01-15',
		endDate: null,
		time: '20:00',
		venue: 'Phono',
		city: 'Aarhus',
		ticketUrl: 'https://phono.dk/',
		image: img('ml-buch.png', 'ML Buch & Jules Reidy'),
		aboutHeading: 'Om bandet',
		about,
		isNew: false,
		links: [],
		blocks: []
	},
	{
		id: 'big-7',
		slug: 'arkitektskolens-julemarked',
		title: 'Arkitektskolens Julemarked',
		category: 'Market',
		date: '2026-12-05',
		endDate: '2026-12-06',
		time: '11:00',
		venue: 'Arkitektskolen',
		city: 'Aarhus',
		ticketUrl: null,
		image: img('julemarked.png', 'Arkitektskolens Julemarked'),
		aboutHeading: null,
		about,
		isNew: true,
		links: [],
		blocks: []
	},
	{
		id: 'big-8',
		slug: 'one-irishman-in-aarhus',
		title: 'One Irishman in Aarhus',
		category: 'Stage',
		date: '2027-05-06',
		endDate: null,
		time: '20:00',
		venue: 'Helsingør Theatre',
		city: 'Aarhus',
		ticketUrl: 'https://www.billetto.dk/',
		image: img('one-irishman.png', 'One Irishman in Aarhus'),
		aboutHeading: null,
		about,
		isNew: false,
		links: [],
		blocks: []
	}
];

function sortByDate(events: BigEvent[]) {
	return [...events].sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`));
}

/** Kommende big events i datoorden (et event med slutdato vises, til det er slut) */
export function getUpcomingBigEvents(today: string, limit = 8): BigEvent[] {
	return sortByDate(bigEvents)
		.filter((event) => (event.endDate ?? event.date) >= today)
		.slice(0, limit);
}

const toTeaser = ({ slug, title, date }: BigEvent): BigEventTeaser => ({ slug, title, date });

/** Finder et event og dets naboer i datoorden. null hvis sluggen ikke findes. */
export function getBigEvent(slug: string) {
	const sorted = sortByDate(bigEvents);
	const index = sorted.findIndex((event) => event.slug === slug);
	if (index === -1) return null;

	return {
		event: sorted[index],
		previous: index > 0 ? toTeaser(sorted[index - 1]) : null,
		next: index < sorted.length - 1 ? toTeaser(sorted[index + 1]) : null
	};
}
