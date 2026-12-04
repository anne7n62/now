<!-- Kort i "Let's plan some [BIG] plans". Hele kortet er et link til event-siden. -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import EventImage from '#lib/components/ui/EventImage.svelte';
	import NewTag from '#lib/components/ui/NewTag.svelte';
	import { formatDateRange, formatLongDate } from '#lib/utils/dates.js';
	import type { BigEvent } from '#lib/types.js';

	let { event }: { event: BigEvent } = $props();

	const weekday = $derived(formatLongDate(event.date).weekday);
	const range = $derived(formatDateRange(event.date, event.endDate));
</script>

<a
	href={resolve('/editorial/events/[slug]', { slug: event.slug })}
	class="group flex h-full flex-col gap-12 px-6 pt-14 pb-6 transition-colors hover:bg-butter lg:pt-20"
>
	{#if event.image}
		<div
			class="relative mx-auto w-40 transition-transform group-hover:-rotate-2 motion-reduce:transition-none"
		>
			<EventImage image={event.image} label="{event.category}: {event.title}" size="sm" />
			{#if event.isNew}
				<NewTag class="absolute -top-8 -left-12" />
			{/if}
			{#if event.soldOut}
				<NewTag
					label="Sold out"
					background="var(--color-pink)"
					rotate={12}
					class="absolute -right-14 -bottom-6"
				/>
			{/if}
		</div>
	{/if}

	<div class="mt-auto flex flex-col">
		<p class="text-details capitalize">{event.category}</p>
		<h3>
			{event.title}
		</h3>
		<p class="mt-8 flex justify-between gap-3 border-b border-ink pb-1">
			<span>{weekday}</span>
			<time datetime={event.date}>{range}</time>
		</p>
		<p class="mt-2">{event.venue}, {event.city}</p>
	</div>
</a>
