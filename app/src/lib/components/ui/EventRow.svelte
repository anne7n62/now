<script lang="ts">
	import { ChevronDown, MapPin } from '@lucide/svelte';
	import CategoryTag from '#lib/components/ui/CategoryTag.svelte';
	import PillButton from '#lib/components/ui/PillButton.svelte';
	import ImageBlock from '#lib/components/ui/ImageBlock.svelte';
	import TicketButton from '#lib/components/ui/TicketButton.svelte';
	import { formatDay, isToday } from '#lib/utils/dates.js';
	import type { CalendarEvent } from '#lib/types.js';
	import { slide } from 'svelte/transition';
	import { prefersReducedMotion } from 'svelte/motion';

	let { event }: { event: CalendarEvent } = $props();

	//state til at toggle event
	let isOpen = $state(false);

	function toggleOnClick(node: HTMLElement) {
		const onclick = (e: MouseEvent) => {
			if ((e.target as Element).closest('a, button, input, select, label')) return;
			if (window.getSelection()?.toString()) return;
			isOpen = !isOpen;
		};
		node.addEventListener('click', onclick);
		return () => node.removeEventListener('click', onclick);
	}
</script>

<article
	{@attach toggleOnClick}
	class="group flex cursor-pointer flex-col border-b border-ink bg-paper transition-colors hover:bg-sage"
>
	<div class="flex">
		<div class="w-[72px] shrink-0 border-r border-ink p-3 text-ink-soft md:w-[89px]">
			<p class="text-details md:text-button">
				{isToday(event.date) ? 'Today' : formatDay(event.date)}
			</p>
			<p class="text-meta md:text-details">{event.time}</p>
		</div>

		<div class="flex min-w-0 flex-1 flex-col px-4 py-2.5 md:px-6">
			<!-- Toprække: titel + kategorier til venstre, knap til højre -->
			<div class="flex items-start justify-between gap-3 sm:gap-6">
				<div class="flex min-w-0 flex-col items-start gap-[9px]">
					<!-- Titlen er maks 80 tegn (CMS); line-clamp er et sikkerhedsnet, så den aldrig fylder mere end 2 linjer på desktop -->
					<h3
						class="font-sans text-[clamp(1.5rem,3.4vw,50px)] leading-[1.1] font-normal tracking-[-0.04em]"
					>
						{event.title}
					</h3>
					<div class="flex flex-wrap gap-1.5">
						{#each event.categories as category (category)}
							<CategoryTag {category} />
						{/each}
					</div>
				</div>

				<PillButton
					aria-expanded={isOpen}
					aria-controls="event-{event.id}-details"
					onclick={() => (isOpen = !isOpen)}
					class={[
						'max-sm:size-9 max-sm:justify-center max-sm:px-0 max-sm:py-0',
						!isOpen && 'group-hover:bg-pink'
					]}
				>
					<!-- Mobil: kun rund ikon-knap ved siden af titlen; teksten er stadig til skærmlæsere -->
					<span class="max-sm:sr-only">{isOpen ? 'hide details' : 'more details'}</span>
					<ChevronDown
						aria-hidden="true"
						class={[
							'size-3.5 transition-transform duration-250 motion-reduce:transition-none max-sm:size-5.5',
							isOpen && 'rotate-180'
						]}
					/>
				</PillButton>
			</div>

			<!-- Detaljer: fylder hele bredden under toprækken. Tekst + billet-knap til venstre, billede til højre -->
			{#if isOpen}
				<div
					id="event-{event.id}-details"
					class="grid gap-6 pt-6 pb-2 md:grid-cols-[minmax(0,1fr)_auto] md:gap-12 md:pt-10"
					transition:slide={{ duration: prefersReducedMotion.current ? 0 : 250 }}
				>
					<div class="flex flex-col items-start justify-between gap-6 md:gap-10">
						{#if event.extraDescription}
							<p class="max-w-prose text-base leading-snug md:text-lg">{event.extraDescription}</p>
						{/if}
						<p class="mt-auto flex items-center gap-[0.25em] text-h3-accent">
							<MapPin aria-hidden="true" strokeWidth={1.5} class="size-[0.8em] shrink-0" />
							<span class="sr-only">Location:</span>
							[{event.venue}, {event.city}]
						</p>
					</div>

					{#if event.image}
						<!-- Mobil: billedet øverst. Desktop: fast bredde i højre kolonne -->
						<ImageBlock image={event.image} class="order-first w-full md:order-0 md:w-72" />
					{/if}
				</div>
			{/if}
		</div>
	</div>

	{#if isOpen && event.url}
		<div
			class="flex justify-end dashed-t px-4 py-4 md:px-6"
			transition:slide={{ duration: prefersReducedMotion.current ? 0 : 250 }}
		>
			<TicketButton href={event.url} class="max-sm:w-full">Go to event website</TicketButton>
		</div>
	{/if}
</article>
