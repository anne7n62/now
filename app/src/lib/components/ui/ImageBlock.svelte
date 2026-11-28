<!--
	Genbrugelig billedblok: billede med alt-tekst og evt. copyright.
	Svarer til collection "images" i CMS'et (file, alt, copyright).
-->
<script lang="ts">
	import type { ImageBlock } from '#lib/types.js';

	let { image, class: className = '' }: { image: ImageBlock; class?: string } = $props();
</script>

<figure class={['flex flex-col gap-1.5', className]}>
	<img
		src={image.src}
		alt={image.alt}
		width={image.width}
		height={image.height}
		loading="lazy"
		decoding="async"
		class="h-auto w-full border border-ink"
	/>
	{#if image.copyright}
		<figcaption class="text-meta text-ink-soft">© {image.copyright}</figcaption>
	{/if}
</figure>
