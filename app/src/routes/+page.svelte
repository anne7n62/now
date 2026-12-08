<script lang="ts">
	import { tick } from 'svelte';
	import { getUpcomingWeeks } from '#lib/utils/dates.js';
	import type { CalendarEvent, Category } from '#lib/types.js';
	import type { PageProps } from './$types';

	import AnnouncementSection from '#lib/components/sections/AnnouncementSection.svelte';
	import CoverSection from '#lib/components/sections/CoverSection.svelte';
	import CalendarToolbar from '#lib/components/sections/CalendarToolbar.svelte';
	import WeekCalendar from '#lib/components/sections/WeekCalendar.svelte';
	import AddEventCta from '#lib/components/sections/AddEventCta.svelte';

	// Data fra +page.server.ts (events og kategorier fra CMS'et)
	let { data }: PageProps = $props();

	//alle uger, filteres aldrig og skal bruge af uge-knapperne i toolbar
	const allWeeks = $derived(getUpcomingWeeks(data.events));

	// state for filtre. null = "all weeks", 'all' = "all categories".
	let selectedWeek = $state<number | null>(null);
	let selectedCategory = $state<Category | 'all'>('all');
	let search = $state('');

	//find højde på toolbar
	let toolbarH = $state(0);

	let calendar: HTMLElement;

	async function scrollToCalendar() {
		await tick();
		const offset = parseFloat(getComputedStyle(calendar).scrollMarginTop);
		if (calendar.getBoundingClientRect().top < offset - 1) {
			calendar.scrollIntoView({ block: 'start' });
		}
	}

	function matches(event: CalendarEvent) {
		if (selectedCategory !== 'all' && !event.categories.includes(selectedCategory)) return false;

		const query = search.trim().toLowerCase();
		if (!query) return true;

		const text = `${event.title} ${event.extraDescription ?? ''} ${event.venue} ${event.city}`;
		return text.toLowerCase().includes(query);
	}

	// Valgt uge - genberegnes hver gang selectedWeek skifter (derived genberegner og opdatere værdi automatisk)
	const weeks = $derived(
		allWeeks
			.filter((week) => selectedWeek === null || week.week === selectedWeek)
			.map((week) => ({ ...week, events: week.events.filter(matches) }))
			.filter((week) => week.events.length > 0)
	);
</script>

<svelte:head>
	<title>NOW Aarhus – event calendar</title>
	<meta
		name="description"
		content="What's on in Aarhus this week and the weeks ahead. Concerts, art, talks and nights out, gathered in one calendar."
	/>
</svelte:head>

<main>
	<CoverSection words={data.coverWords} />

	<section
		bind:this={calendar}
		id="calendar"
		aria-label="Event calendar"
		class="scroll-mt-(--header-h)"
		style="--toolbar-h: {toolbarH}px"
	>
		<CalendarToolbar
			{allWeeks}
			categories={data.categories}
			bind:selectedWeek={
				() => selectedWeek,
				(value) => {
					selectedWeek = value;
					scrollToCalendar();
				}
			}
			bind:selectedCategory={
				() => selectedCategory,
				(value) => {
					selectedCategory = value;
					scrollToCalendar();
				}
			}
			bind:search={
				() => search,
				(value) => {
					search = value;
					scrollToCalendar();
				}
			}
			bind:height={toolbarH}
		/>
		<WeekCalendar {weeks} />
	</section>

	{#if data.addEventCta}
		<AddEventCta cta={data.addEventCta} />
	{/if}

	{#if data.announcement}
		<AnnouncementSection announcement={data.announcement} />
	{/if}
</main>
