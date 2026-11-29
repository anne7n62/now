<!--
	"Let's plan some [BIG] plans": kuraterede events, 4 pr. række, max 8.
	id="big-events" bruges af brødkrummen på event-siden ("Back to Big events").
-->
<script lang="ts">
	import BigPlansBadge from '#lib/components/ui/BigPlansBadge.svelte';
	import CuratedEventCard from '#lib/components/ui/CuratedEventCard.svelte';
	import type { BigEvent } from '#lib/types.js';

	let { events }: { events: BigEvent[] } = $props();
</script>

{#if events.length}
	<section id="big-events" aria-labelledby="big-events-heading">
		<div>
			<h2 id="big-events-heading">
				<span>Let’s plan <span>some</span></span>
				<BigPlansBadge />
			</h2>
			<p>
				<span>Curated events</span>
				<span>special picks by now</span>
			</p>
		</div>

		<ul>
			{#each events.slice(0, 8) as event (event.id)}
				<li>
					<CuratedEventCard {event} />
				</li>
			{/each}
		</ul>
	</section>
{/if}
