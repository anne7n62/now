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
	<section
		id="big-events"
		aria-labelledby="big-events-heading"
		class="flex scroll-mt-(--header-h) flex-col gap-6 px-(--gutter) py-16 lg:py-24"
	>
		<div class="flex flex-wrap items-end justify-between gap-6">
			<h2 id="big-events-heading" class="flex flex-col items-start gap-3">
				<span class="text-h2">Let’s plan <span class="font-serif font-normal">some</span></span>
				<BigPlansBadge />
			</h2>
			<p class="flex flex-col pb-2">
				<span class="text-eyebrow">Curated events</span>
				<span class="text-meta">special picks by now</span>
			</p>
		</div>

		<ul class="grid border-t border-l border-ink sm:grid-cols-2 lg:grid-cols-4">
			{#each events.slice(0, 8) as event (event.id)}
				<li class="border-r border-b border-ink">
					<CuratedEventCard {event} />
				</li>
			{/each}
		</ul>
	</section>
{/if}
