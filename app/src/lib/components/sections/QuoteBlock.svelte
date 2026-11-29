<!--
	Citat med afsender. Bruges til "local voice" (med overskrift og playlist-link)
	og "our mission" (med lille overskrift/eyebrow).
-->
<script lang="ts">
	import { ArrowUpRight } from '@lucide/svelte';
	import type { Quote } from '#lib/types.js';

	let {
		quote,
		authorAlign = 'start'
	}: { quote: Quote; authorAlign?: 'start' | 'end' } = $props();

	const headingId = $props.id();
</script>

<section aria-labelledby={headingId}>
	{#if quote.heading}
		<h2 id={headingId}>
			{quote.heading.text} <span>{quote.heading.accent}</span>
		</h2>
	{/if}

	<figure>
		{#if quote.eyebrow}
			{#if quote.heading}
				<p>{quote.eyebrow}</p>
			{:else}
				<h2 id={headingId}>{quote.eyebrow}</h2>
			{/if}
		{/if}
		<blockquote>“{quote.text}”</blockquote>
		<figcaption>
			{quote.author}
		</figcaption>
	</figure>

	{#if quote.link}
		<a href={quote.link.url} target="_blank" rel="noopener noreferrer">
			{quote.link.label}
			<ArrowUpRight size={22} aria-hidden="true" />
			<span class="sr-only">(opens in a new tab)</span>
		</a>
	{/if}
</section>
