<!-- Toppen af event-siden: "billetten" med titel, dato, sted, billet-knap og billede -->
<script lang="ts">
	import TicketFrame from '#lib/components/ui/TicketFrame.svelte';
	import LinkButton from '#lib/components/ui/LinkButton.svelte';
	import EventImage from '#lib/components/ui/EventImage.svelte';
	import { formatLongDate } from '#lib/utils/dates.js';
	import type { BigEvent } from '#lib/types.js';

	let { event }: { event: BigEvent } = $props();

	const day = $derived(formatLongDate(event.date));
</script>

<TicketFrame>
	<div>
		<div>
			<div>
				<!-- Titlen gemmes normalt i CMS'et og vises med versaler her via CSS -->
				<h1>{event.title}</h1>

				<p>
					<time datetime="{event.date}T{event.time}">{day.weekday}&nbsp; {day.date}</time>
				</p>

				<p>
					{event.venue}, {event.city}<br />
					Kl. {event.time}
				</p>
			</div>

			{#if event.ticketUrl}
				<LinkButton href={event.ticketUrl} variant="primary">Get ticket</LinkButton>
			{/if}
		</div>

		{#if event.image}
			<EventImage image={event.image} label="{event.category}: {event.title}" />
		{/if}
	</div>
</TicketFrame>
