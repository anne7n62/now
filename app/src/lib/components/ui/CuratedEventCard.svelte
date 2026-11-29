<!-- Kort i "Let's plan some [BIG] plans". Hele kortet er et link til event-siden. -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import EventImage from '#lib/components/ui/EventImage.svelte';
	import { formatDateRange, formatLongDate } from '#lib/utils/dates.js';
	import type { BigEvent } from '#lib/types.js';

	let { event }: { event: BigEvent } = $props();

	const weekday = $derived(formatLongDate(event.date).weekday);
	const range = $derived(formatDateRange(event.date, event.endDate));
</script>

<a href={resolve('/editorial/events/[slug]', { slug: event.slug })}>
	{#if event.image}
		<div>
			<EventImage image={event.image} label="{event.category}: {event.title}" size="sm" />
		</div>
	{/if}

	<div>
		<p>{event.category}</p>
		<h3>
			{event.title}
		</h3>
		<p>
			<span>{weekday}</span>
			<time datetime={event.date}>{range}</time>
		</p>
		<p>{event.venue}, {event.city}</p>
	</div>
</a>
