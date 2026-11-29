<!-- Kunstner eller initiativ i fokus: tekst til venstre, billede til højre -->
<script lang="ts">
	import { ArrowUpRight } from '@lucide/svelte';
	import LinkButton from '#lib/components/ui/LinkButton.svelte';
	import { toParagraphs } from '#lib/utils/text.js';
	import { INSTAGRAM_URL } from '#lib/site.js';
	import type { Spotlight } from '#lib/types.js';

	let { spotlight, instagramUrl = INSTAGRAM_URL }: { spotlight: Spotlight; instagramUrl?: string } =
		$props();

	const paragraphs = $derived(toParagraphs(spotlight.text));
	// Links, der starter med "/", er sider på NOW (fx et event) og åbner i samme fane
	const ctaIsExternal = $derived(!spotlight.cta?.url.startsWith('/'));
</script>

<section aria-labelledby="spotlight-heading">
	<div>
		<p>{spotlight.eyebrow}</p>
		<h2 id="spotlight-heading">{spotlight.title}</h2>
		<div>
			{#each paragraphs as paragraph, i (i)}
				<p>{paragraph}</p>
			{/each}
		</div>

		<div>
			<!-- Primær: videre til kunstneren (event, musik eller profil). Vises kun, hvis redaktøren har udfyldt den. -->
			{#if spotlight.cta}
				<LinkButton href={spotlight.cta.url} variant="primary" external={ctaIsExternal}>
					{spotlight.cta.label}
				</LinkButton>
			{/if}

			<!-- Sekundær: forslag til næste kunstner. Samme tekst i alle udgaver. -->
			<p>
				Know someone we should meet?
				<a href={instagramUrl} target="_blank" rel="noopener noreferrer">
					Tell us on Instagram
					<ArrowUpRight size={16} aria-hidden="true" />
					<span class="sr-only">(opens in a new tab)</span>
				</a>
			</p>
		</div>
	</div>

	<figure>
		<img
			src={spotlight.image.src}
			alt={spotlight.image.alt}
			width={spotlight.image.width}
			height={spotlight.image.height}
			loading="lazy"
			decoding="async"
		/>
		{#if spotlight.image.copyright}
			<figcaption>
				Photography by {spotlight.image.copyright}
			</figcaption>
		{/if}
		{#if spotlight.handle}
			<p>
				{spotlight.handle}
			</p>
		{/if}
	</figure>
</section>
