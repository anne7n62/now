<!-- Stort billede i fuld bredde med fotografens navn på billedet og billedtekst under -->
<script lang="ts">
	import type { CityMoment } from '#lib/types.js';

	let { moment }: { moment: CityMoment } = $props();
</script>

<figure>
	<div>
		<img
			src={moment.image.src}
			alt={moment.image.alt}
			width={moment.image.width}
			height={moment.image.height}
			loading="lazy"
			decoding="async"
		/>
		{#if moment.image.copyright}
			<span>
				{moment.image.copyright}
			</span>
		{/if}
	</div>
	<figcaption>{moment.caption}</figcaption>
</figure>
