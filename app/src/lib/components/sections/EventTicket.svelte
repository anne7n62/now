<!-- Toppen af event-siden: "billetten" med titel, dato, sted, billet-knap og billede -->
<script lang="ts">
	import TicketFrame from '#lib/components/ui/TicketFrame.svelte';
	import LinkButton from '#lib/components/ui/LinkButton.svelte';
	import EventImage from '#lib/components/ui/EventImage.svelte';
	import NewTag from '#lib/components/ui/NewTag.svelte';
	import { formatLongDate } from '#lib/utils/dates.js';
	import type { BigEvent } from '#lib/types.js';

	let { event }: { event: BigEvent } = $props();

	const day = $derived(formatLongDate(event.date));
</script>

<TicketFrame>
	<div
		class="grid gap-10 px-6 py-10 md:px-12 md:py-10 lg:grid-cols-2 lg:items-stretch lg:gap-14 lg:px-[clamp(3rem,4vw,4.5rem)] lg:py-20"
	>
		<div class="flex min-w-0 flex-col items-start justify-between gap-10">
			<div class="flex max-w-full flex-col gap-4">
				<h1 lang="da" class="text-h1 text-balance wrap-anywhere hyphens-auto text-ink-soft">
					{event.title}
				</h1>

				<p class="text-h2-accent">
					<time datetime="{event.date}T{event.time}">{day.weekday}&nbsp; {day.date}</time>
				</p>

				<p class="text-h3">
					{event.venue}, {event.city}<br />
					Kl. {event.time}
				</p>
			</div>

			{#if event.soldOut}
				<NewTag label="Sold out" background="var(--color-pink)" rotate={-6} />
			{:else if event.ticketUrl}
				<LinkButton href={event.ticketUrl} variant="primary">Get ticket</LinkButton>
			{/if}
		</div>

		{#if event.image}
			<EventImage image={event.image} label="{event.category}: {event.title}" />
		{/if}
	</div>
</TicketFrame>
