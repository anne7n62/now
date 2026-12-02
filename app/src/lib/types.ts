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

/** Én udgave af Editorial */
export type Editorial = {
	issue: number; 
	weeks: number[]; 
	title: SplitHeading; 
	coverImage: ImageBlock;
	coverCaption: string | null;
	intro: string; // editor's note
	curatedEvents: BigEvent[]; // max 8
	localVoice: Quote;
	cityMoment: CityMoment;
	mission: Quote;
	spotlight: Spotlight;
	manifesto: { title: string; text: string };
};
