<script lang="ts">
	import type { Editorial } from '#lib/types.js';
	let { editorial }: { editorial: Editorial } = $props();

	const weeks = $derived(editorial.weeks.map((week) => `${week}'`).join('  '));
</script>

<section>
	<div>
		<h1>
			{editorial.title.text}
			<span>{editorial.title.accent}</span>
		</h1>

		<p>
			Edit No {editorial.issue}<br />
			<span>Week {weeks}</span>
		</p>
	</div>

	<figure>
		<img
			src={editorial.coverImage.src}
			alt={editorial.coverImage.alt}
			width={editorial.coverImage.width}
			height={editorial.coverImage.height}
			fetchpriority="high"
		/>
		{#if editorial.coverCaption || editorial.coverImage.copyright}
			<figcaption>
				{#if editorial.coverCaption}{editorial.coverCaption}<br />{/if}
				{#if editorial.coverImage.copyright}Photography by {editorial.coverImage.copyright}{/if}
			</figcaption>
		{/if}
	</figure>
</section>
