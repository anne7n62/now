import type { CalendarEvent, WeekGroup } from '#lib/types.js';

/** dato uden tidszone-problemer */
export function toDate(date: string): Date {
	return new Date(`${date}T00:00`);
}

/** ISO standard - uge starte mandag - uge 1 er den første uge i året som torsdag ligger i **/
export function getIsoWeek(date: Date): { week: number; year: number } {
	const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
	const day = d.getUTCDay() || 7; // Søndag = 7 (ikke 0)
	d.setUTCDate(d.getUTCDate() + 4 - day); // hopper til torsdag i samme uge - afgør hvilket år ugen hører til
	const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
	const week = Math.ceil(((d.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7); // antal dage siden 1. januar / 7 = uge nummer
	return { week, year: d.getUTCFullYear() };
}

/** mandag i en iso-uge */
function isoWeekMonday(year: number, week: number): Date {
	const jan4 = new Date(Date.UTC(year, 0, 4));
	const monday = new Date(jan4);
	monday.setUTCDate(jan4.getUTCDate() - ((jan4.getUTCDay() || 7) - 1) + (week - 1) * 7);
	return monday;
}

/** fra-til dato */
function formatSpan(from: Date, to: Date): string {
	const month = (d: Date) =>
		new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' }).format(d);

	return from.getUTCMonth() === to.getUTCMonth()
		? `${from.getUTCDate()}–${to.getUTCDate()} ${month(to)}`
		: `${from.getUTCDate()} ${month(from)} – ${to.getUTCDate()} ${month(to)}`;
}

/** iso-uge til mandag-søndag */
export function formatWeekRange(year: number, week: number): string {
	return formatWeeksRange(year, [week]);
}

/** flere uger til første mandag - sidste søndag */
export function formatWeeksRange(year: number, weeks: number[]): string {
	if (!weeks.length) return '';
	const first = weeks[0];
	const last = weeks[weeks.length - 1];
	const monday = isoWeekMonday(year, first);
	const sunday = isoWeekMonday(last < first ? year + 1 : year, last);
	sunday.setUTCDate(sunday.getUTCDate() + 6);
	return formatSpan(monday, sunday);
}

/** fx 'Thu 19' */
export function formatDay(date: string): string {
	return new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric' }).format(
		toDate(date)
	);
}

/** sortere event efter dato og tidpunkt. Derefter grupperes de efter uge */
export function groupByWeek(events: CalendarEvent[]): WeekGroup[] {
	const sorted = [...events].sort((a, b) =>
		`${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`)
	);

	const groups = new Map<string, WeekGroup>();
	for (const event of sorted) {
		const { week, year } = getIsoWeek(toDate(event.date));
		const key = `${year}-${week}`;
		if (!groups.has(key)) groups.set(key, { key, week, year, events: [] });
		groups.get(key)!.events.push(event);
	}
	return [...groups.values()];
}

/** de næste uger fra i dag */
export function getUpcomingWeeks(
	events: CalendarEvent[],
	count = 4,
	today = new Date()
): WeekGroup[] {
	// fjern events der er overstået
	const todayStr = todayKey(today);
	const upcoming = events.filter((event) => event.date >= todayStr);

	const groups = groupByWeek(upcoming);
	const weeks: WeekGroup[] = [];

	for (let i = 0; i < count; i++) {
		const day = new Date(today);
		day.setDate(today.getDate() + i * 7); // samme ugedag, i uger senere
		const { week, year } = getIsoWeek(day);
		const key = `${year}-${week}`;
		weeks.push(groups.find((group) => group.key === key) ?? { key, week, year, events: [] });
	}
	return weeks;
}

/** true hvis '2026-11-24' er i dag (lokal tid) */
export function todayKey(today = new Date()): string {
	const y = today.getFullYear();
	const m = String(today.getMonth() + 1).padStart(2, '0');
	const d = String(today.getDate()).padStart(2, '0');
	return `${y}-${m}-${d}`;
}

export function isToday(date: string, today = new Date()): boolean {
	return date === todayKey(today);
}

export function formatLongDate(date: string): { weekday: string; date: string } {
	const d = toDate(date);
	const weekday = new Intl.DateTimeFormat('en-GB', { weekday: 'long' }).format(d);
	const dd = String(d.getDate()).padStart(2, '0');
	const mm = String(d.getMonth() + 1).padStart(2, '0');
	return { weekday, date: `${dd}.${mm}.${d.getFullYear()}` };
}

export function formatShortDate(date: string): string {
	return new Intl.DateTimeFormat('en-GB', {
		day: 'numeric',
		month: 'short',
		year: 'numeric'
	}).format(toDate(date));
}

export function formatDateRange(start: string, end: string | null): string {
	const from = formatLongDate(start).date;
	return end && end !== start ? `${from} – ${formatLongDate(end).date}` : from;
}
