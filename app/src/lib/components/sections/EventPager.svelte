<!--
navigation mellem events
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { ArrowLeft, ArrowRight } from '@lucide/svelte';
	import { formatShortDate } from '#lib/utils/dates.js';
	import type { BigEventTeaser } from '#lib/types.js';

	let { previous, next }: { previous: BigEventTeaser | null; next: BigEventTeaser | null } =
		$props();
</script>

{#if previous || next}
	<nav aria-label="More big events" class="grid border-t border-ink bg-paper sm:grid-cols-2">
		{#if previous}
			<a
				href={resolve('/editorial/events/[slug]', { slug: previous.slug })}
				rel="prev"
				class="group flex flex-col items-start gap-1.5 border-b border-ink py-6 pr-(--gutter) pl-content transition-colors hover:bg-butter sm:border-r sm:border-b-0 md:py-8"
			>
				<span class="inline-flex items-center gap-1.5 text-filter">
					<ArrowLeft
						size={14}
						aria-hidden="true"
						class="transition-transform group-hover:-translate-x-1 motion-reduce:transition-none"
					/>
					Previous event
				</span>
				<span class="text-h3">{previous.title}</span>
				<span class="text-meta">{formatShortDate(previous.date)}</span>
			</a>
		{:else}
			<div class="hidden border-r border-ink sm:block"></div>
		{/if}

		{#if next}
			<a
				href={resolve('/editorial/events/[slug]', { slug: next.slug })}
				rel="next"
				class="group flex flex-col items-end gap-1.5 py-6 pr-content pl-(--gutter) text-right transition-colors hover:bg-butter md:py-8"
			>
				<span class="inline-flex items-center gap-1.5 text-filter">
					Next event
					<ArrowRight
						size={14}
						aria-hidden="true"
						class="transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
					/>
				</span>
				<span class="text-h3">{next.title}</span>
				<span class="text-meta">{formatShortDate(next.date)}</span>
			</a>
		{/if}
	</nav>
{/if}
