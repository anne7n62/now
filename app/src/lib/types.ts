// Kategorierne kommer nu fra databasen, så de er ikke en fast liste længere
export type Category = string;

export type ImageBlock = {
	src: string;
	alt: string;
	copyright: string | null;
	width: number;
	height: number;
};

export type CalendarEvent = {
	id: string; // UUID fra CMS'et
	title: string;
	extraDescription: string | null;
	categories: Category[];
	date: string;
	time: string;
	venue: string;
	city: string;
	url: string | null;
	image: ImageBlock | null;
};

export type WeekGroup = {
	key: string; //
	week: number;
	year: number;
	events: CalendarEvent[];
};

export type EventLink = {
	label: string;
	url: string;
};

export type BigEvent = {
	id: string;
	slug: string;
	title: string;
	category: Category;
	date: string;
	endDate: string | null;
	time: string;
	venue: string;
	city: string;
	ticketUrl: string | null;
	image: ImageBlock | null;
	aboutHeading: string | null;
	about: string | null;
	isNew: boolean;
	soldOut: boolean;
	links: EventLink[];
	blocks: ContentBlock[];
};

export type ContentBlock =
	| { id: string; type: 'richtext'; html: string }
	| { id: string; type: 'button'; label: string; url: string; variant: 'primary' | 'secondary' }
	| { id: string; type: 'quote'; text: string; author: string | null }
	| { id: string; type: 'image'; image: ImageBlock; caption: string | null };

/** Det mindste, forrige/næste-knapperne skal bruge */
export type BigEventTeaser = Pick<BigEvent, 'slug' | 'title' | 'date'>;

/** Overskrift i to dele: sans + serif-accent, fx "Let's plan" + "some" */
export type SplitHeading = {
	text: string;
	accent: string;
};

export type Quote = {
	eyebrow: string | null;
	heading: SplitHeading | null;
	text: string;
	author: string;
	link: EventLink | null;
};

export type CityMoment = {
	image: ImageBlock;
	caption: string;
};

export type Spotlight = {
	eyebrow: string;
	title: string;
	text: string;
	image: ImageBlock;
	handle: string | null;
	cta: EventLink | null;
};

/** Editorial-siden. Hver sektion er sin egen singleton i CMS'et. */
export type Editorial = {
	issue: number;
	year: number; // året ugerne hører til
	weeks: number[];
	title: SplitHeading;
	lede: string | null; // kort tekst på coveret
	coverImage: ImageBlock;
	coverCaption: string | null;
	note: string; // editor's note
	curatedEvents: BigEvent[]; // de næste big events, se BIG_PLANS_COUNT
	localVoice: Quote;
	cityMoment: CityMoment;
	spotlight: Spotlight;
	manifesto: { title: string; text: string };
	playlist: Playlist | null;
	question: SplitHeading | null; // månedens spørgsmål – læserne svarer via formularen
};

/** "Sound of the issue": en Spotify-playliste med redaktionens egne udvalgte numre */
export type Playlist = {
	title: string;
	url: string; // almindeligt Spotify-delingslink, fx https://open.spotify.com/playlist/…
	curator: string | null; // fx "A local artist"
	picks: string[]; // max 3 korte linjer
};

/** Billetten under kalenderen på forsiden */
export type AddEventCta = {
	title: SplitHeading;
	text: string | null;
	buttonLabel: string;
};

/** Den blå sektion nederst på forsiden */
export type Announcement = {
	eyebrow: string;
	text: string;
	tags: string[]; // max 6
};

/** Et godkendt læsersvar på månedens spørgsmål */
export type ReaderAnswer = {
	id: string;
	answer: string;
	name: string | null;
	area: string | null;
};
