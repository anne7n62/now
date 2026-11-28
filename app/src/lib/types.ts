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
	categories: Category[]; // M2M – et event kan have flere kategorier
	date: string; // '2026-11-19' (dansk tid)
	time: string; // '20:00' (dansk tid)
	venue: string;
	city: string;
	url: string | null;
	image: ImageBlock | null;
};

export type WeekGroup = {
	key: string; // '2026-47' – unique, used as the #each key
	week: number;
	year: number;
	events: CalendarEvent[];
};
