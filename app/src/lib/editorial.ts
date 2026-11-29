// Testdata til Editorial-siden
import type { Editorial } from '#lib/types.js';
import { getUpcomingBigEvents } from '#lib/big-events.js';
import { todayKey } from '#lib/utils/dates.js';

const manifesto = `In this river of nowness we hope you find something that sparks questions, that make you want to know more. Clues, hints. We hope you research albums, the year in which they were "downloaded from the sky", the historic references, the instrumentation, the producers, their stories, the songwriters, the notes on napkins, the breakups, the films that inspired them, the overlap and layers and complexities of art before we were trapped by algorithms and fragments.

We hope you research films, done in the 50's, 60's, 70's, the directors and the directors inspiring directors, art inspiring art. An infinite cycle. We hope that together, we surrender, fall,`;

export function getEditorial(today = todayKey()): Editorial {
	return {
		issue: 2,
		weeks: [45, 46, 47, 48],
		title: { text: 'Now we are', accent: 'hurry up we’re dreaming' },
		coverImage: {
			src: '/images/editorial/cover.avif',
			alt: 'Jazzband spiller på gaden',
			copyright: 'Test Photographer',
			width: 1750,
			height: 1250
		},
		coverCaption: 'The local band @de4maver',
		intro: manifesto,
		curatedEvents: getUpcomingBigEvents(today, 8),
		localVoice: {
			eyebrow: null,
			heading: { text: 'How would you describe', accent: '(Aarhus) 🫀 ?' },
			text: 'Breaking the moment of past habits is the challenge here: In the life of the spirit you are always at the beginning.',
			author: 'Local artist',
			link: {
				label: 'This is what it feels like to be in Aarhus _ playlist no. 1 (EDITED)',
				url: 'https://open.spotify.com/'
			}
		},
		cityMoment: {
			image: {
				src: '/images/editorial/cover.avif',
				alt: 'Bål i skoven en decemberaften',
				copyright: '@testphotographer',
				width: 1750,
				height: 1250
			},
			caption:
				'Erik & Signe. An afternoon in Graven. Wearing boots because it’s (going to be) THAT night. The "butterfly effect", with every step, they are changing the world <3<3<3'
		},
		mission: {
			eyebrow: 'Our mission',
			heading: null,
			text: 'Everything I learned in my life, I learned because I decided to try something new.',
			author: 'NOW team',
			link: null
		},
		spotlight: {
			eyebrow: 'Artist of the season',
			title: 'Meet DE4MAVER',
			text: `Jazz meets dogma-95. Friends and musicians hoping for good weather to hit the streets.

Holding the energy of the moment to create sounds always new. Carrying their instruments on wheels around town, de4maver are a whole mood, a whole adventure, a whole lot of fun.

And the city can sense their genuine love for music, their friendship, their love for each other. Each note echoes their epic presence, making you stop, dance, smile, stay a little longer.

Jazz reinterpreted by 4 very different humans.`,
			image: {
				src: '/images/editorial/cover.avif',
				alt: 'Bandet med deres instrumenter',
				copyright: 'Test Photographer',
				width: 1750,
				height: 1250
			},
			handle: '@de4maver',
			cta: { label: 'Listen to DE4MAVER', url: 'https://open.spotify.com/' }
		},
		manifesto: { title: 'NOW manifesto', text: manifesto }
	};
}
