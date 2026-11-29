<!--
	Billede i en lys ramme med lodret tekst i venstre side (fx "CONCERT: PONNY")
	og copyright øverst til højre.
	size="lg" bruges på event-siden, size="sm" på kortene i Editorial.
-->
<script lang="ts">
	import type { ImageBlock } from '#lib/types.js';

	let {
		image,
		label,
		size = 'lg'
	}: { image: ImageBlock; label: string; size?: 'sm' | 'lg' } = $props();
</script>

<figure
	class={[
		'relative bg-white',
		size === 'lg' ? 'px-5 py-6 pl-9 md:px-7 md:py-7 md:pl-11' : 'px-2 py-2.5 pl-4 shadow-sm'
	]}
>
	<!-- Dekorativ gentagelse af kategori og titel – skjult for skærmlæsere -->
	<span
		aria-hidden="true"
		class={[
			'absolute rotate-180 font-semibold whitespace-nowrap uppercase [writing-mode:vertical-rl]',
			size === 'lg'
				? 'bottom-6 left-2.5 text-meta md:bottom-7 md:left-4'
				: 'bottom-2.5 left-1 text-[6px] leading-none'
		]}
	>
		{label}
	</span>

	<img
		src={image.src}
		alt={image.alt}
		width={image.width}
		height={image.height}
		loading={size === 'sm' ? 'lazy' : undefined}
		decoding="async"
		class="aspect-square w-full object-cover"
	/>

	{#if image.copyright}
		<figcaption
			class={[
				'absolute font-semibold',
				size === 'lg'
					? 'top-1.5 right-5 text-meta md:right-7'
					: 'top-0.5 right-2 text-[6px] leading-none'
			]}
		>
			© {image.copyright}
		</figcaption>
	{/if}
</figure>
