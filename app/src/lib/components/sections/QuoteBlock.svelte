<!--
	Citat med afsender. Bruges til "local voice" (med overskrift og playlist-link).
	Kan også vise en lille overskrift (eyebrow) i stedet for en stor.
-->
<script lang="ts">
	import { ArrowUpRight } from '@lucide/svelte';
	import type { Quote } from '#lib/types.js';

	let { quote, authorAlign = 'start' }: { quote: Quote; authorAlign?: 'start' | 'end' } = $props();

	const headingId = $props.id();
</script>

<section aria-labelledby={headingId} class="px-(--gutter) py-16 lg:py-24">
	<div class="container-content flex flex-col gap-14">
		{#if quote.heading}
			<h2 id={headingId} class="text-h2 lg:text-right">
				{quote.heading.text} <span class="font-serif font-normal">{quote.heading.accent}</span>
			</h2>
		{/if}

		<figure class="flex max-w-[34rem] flex-col gap-6">
			{#if quote.eyebrow}
				{#if quote.heading}
					<p class="text-eyebrow">{quote.eyebrow}</p>
				{:else}
					<h2 id={headingId} class="text-eyebrow">{quote.eyebrow}</h2>
				{/if}
			{/if}
			<blockquote class="text-h3">“{quote.text}”</blockquote>
			<figcaption class={['text-h3-accent', authorAlign === 'end' && 'self-end']}>
				{quote.author}
			</figcaption>
		</figure>

		{#if quote.link}
			<a
				href={quote.link.url}
				target="_blank"
				rel="noopener noreferrer"
				class="flex items-center justify-center gap-2 rounded-full border border-dashed border-ink bg-sage px-6 py-5 text-center text-h3-accent transition-colors hover:bg-pink"
			>
				{quote.link.label}
				<ArrowUpRight size={22} aria-hidden="true" class="shrink-0" />
				<span class="sr-only">(opens in a new tab)</span>
			</a>
		{/if}
	</div>
</section>
