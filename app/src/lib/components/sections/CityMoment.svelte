<!-- Stort billede i fuld bredde med fotografens navn på billedet og billedtekst under -->
<script lang="ts">
	import type { CityMoment } from '#lib/types.js';

	let { moment }: { moment: CityMoment } = $props();
</script>

<figure class="flex flex-col gap-4 pb-16 lg:pb-24">
	<div class="relative">
		<img
			src={moment.image.src}
			alt={moment.image.alt}
			width={moment.image.width}
			height={moment.image.height}
			loading="lazy"
			decoding="async"
			class="aspect-[3/2] w-full border-y border-ink object-cover md:aspect-[2/1]"
		/>
		{#if moment.image.copyright}
			<span
				class="absolute bottom-3 left-1/2 rotate-180 text-meta font-semibold text-white/90 drop-shadow-sm [writing-mode:vertical-rl]"
			>
				{moment.image.copyright}
			</span>
		{/if}
	</div>
	<figcaption class="px-(--gutter) text-details">
		<span class="container-content flex justify-end">
			<span class="max-w-xl">{moment.caption}</span>
		</span>
	</figcaption>
</figure>
