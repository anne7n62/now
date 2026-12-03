<!--
	Editorial-cover: avishoved (hvad, hvilken udgave, hvilke datoer), overskrift og
	starten af editor's note til venstre, coverfoto ud til kanten til højre.
-->
<script lang="ts">
	import { ArrowDown } from '@lucide/svelte';
	import { formatWeeksRange } from '#lib/utils/dates.js';
	import { toParagraphs } from '#lib/utils/text.js';
	import type { Editorial } from '#lib/types.js';

	let { editorial }: { editorial: Editorial } = $props();

	const dates = $derived(formatWeeksRange(editorial.year, editorial.weeks));
	const lede = $derived(toParagraphs(editorial.intro)[0] ?? '');
</script>

<section class="grid dashed-b lg:grid-cols-[52fr_48fr]">
	<div
		class="flex flex-col justify-between gap-12 pt-6 pr-(--gutter) pb-8 pl-content lg:pt-8 lg:pr-10 lg:pb-10"
	>
		<div class="flex flex-col gap-10 lg:gap-14">
			<p class="flex flex-wrap justify-between gap-x-6 gap-y-1 dashed-b pb-3 text-button">
				<span>NOW Editorial · No {editorial.issue}</span>
				<span>{dates} {editorial.year}</span>
			</p>

			<h1 class="text-h1">
				{editorial.title.text}
				<span class="block font-serif font-normal">{editorial.title.accent}</span>
			</h1>
		</div>

		{#if lede}
			<div class="flex max-w-[36rem] flex-col items-start gap-4">
				<p class="line-clamp-4 text-h3-accent">{lede}</p>
				<a
					href="#editors-note"
					class="inline-flex items-center gap-1.5 text-button underline-offset-4 hover:underline"
				>
					Read the editor’s note
					<ArrowDown size={16} aria-hidden="true" />
				</a>
			</div>
		{/if}
	</div>

	<figure class="relative">
		<img
			src={editorial.coverImage.src}
			alt={editorial.coverImage.alt}
			width={editorial.coverImage.width}
			height={editorial.coverImage.height}
			fetchpriority="high"
			class="aspect-square size-full object-cover lg:aspect-auto"
		/>
		{#if editorial.coverCaption || editorial.coverImage.copyright}
			<figcaption
				class="absolute right-6 bottom-4 text-meta font-semibold text-white drop-shadow-sm"
			>
				{#if editorial.coverCaption}{editorial.coverCaption}<br />{/if}
				{#if editorial.coverImage.copyright}Photography by {editorial.coverImage.copyright}{/if}
			</figcaption>
		{/if}
	</figure>
</section>
