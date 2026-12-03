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

<section aria-labelledby="spotlight-heading" class="grid dashed-y lg:grid-cols-[52fr_48fr]">
	<div class="flex flex-col gap-3 py-12 pr-(--gutter) pl-content lg:py-24 lg:pr-12">
		<p class="text-eyebrow">{spotlight.eyebrow}</p>
		<h2 id="spotlight-heading" class="text-h2">{spotlight.title}</h2>
		<div class="mt-6 flex max-w-xl flex-col gap-5">
			{#each paragraphs as paragraph, i (i)}
				<p>{paragraph}</p>
			{/each}
		</div>

		<div class="mt-10 flex flex-col items-start gap-5">
			<!-- Primær: videre til kunstneren (event, musik eller profil). Vises kun, hvis redaktøren har udfyldt den. -->
			{#if spotlight.cta}
				<LinkButton href={spotlight.cta.url} variant="primary" external={ctaIsExternal}>
					{spotlight.cta.label}
				</LinkButton>
			{/if}

			<!-- Sekundær: forslag til næste kunstner. Samme tekst i alle udgaver. -->
			<p class="text-button">
				Know someone we should meet?
				<a
					href={instagramUrl}
					target="_blank"
					rel="noopener noreferrer"
					class="inline-flex items-center gap-1 underline underline-offset-4 hover:no-underline"
				>
					Tell us on Instagram
					<ArrowUpRight size={16} aria-hidden="true" />
					<span class="sr-only">(opens in a new tab)</span>
				</a>
			</p>
		</div>
	</div>

	<figure class="relative">
		<img
			src={spotlight.image.src}
			alt={spotlight.image.alt}
			width={spotlight.image.width}
			height={spotlight.image.height}
			loading="lazy"
			decoding="async"
			class="aspect-[4/3] w-full object-cover lg:absolute lg:inset-0 lg:aspect-auto lg:h-full"
		/>
		{#if spotlight.image.copyright}
			<figcaption
				class="absolute bottom-6 left-4 rotate-180 text-filter font-bold tracking-widest text-white drop-shadow-sm [writing-mode:vertical-rl]"
			>
				Photography by {spotlight.image.copyright}
			</figcaption>
		{/if}
		{#if spotlight.handle}
			<p class="absolute right-6 bottom-6 text-button font-bold text-white drop-shadow-sm">
				{spotlight.handle}
			</p>
		{/if}
	</figure>
</section>
