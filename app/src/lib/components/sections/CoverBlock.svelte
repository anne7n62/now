<script lang="ts">
	import type { Editorial } from '#lib/types.js';
	let { editorial }: { editorial: Editorial } = $props();

	const weeks = $derived(editorial.weeks.map((week) => `${week}'`).join('  '));
</script>

<section class="grid border-b border-dashed border-ink lg:grid-cols-[52fr_48fr]">
	<div class="flex flex-col justify-between gap-16 px-(--gutter) pt-10 pb-8 lg:pt-12 lg:pr-6">
		<h1 class="text-h1">
			{editorial.title.text}
			<span class="block font-serif font-normal">{editorial.title.accent}</span>
		</h1>

		<p class="self-end text-right text-h3-accent">
			Edit No {editorial.issue}<br />
			<span class="whitespace-pre">Week {weeks}</span>
		</p>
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
