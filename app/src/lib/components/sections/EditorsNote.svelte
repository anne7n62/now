<!-- Introtekst - Claudias intro -->
<script lang="ts">
	import { toParagraphs } from '#lib/utils/text.js';

	let { text }: { text: string } = $props();

	const paragraphs = $derived(toParagraphs(text));
</script>

<section aria-labelledby="editors-note" class="px-(--gutter) py-16 lg:py-28">
	<div class="container-content grid lg:grid-cols-[52fr_48fr]">
		<div class="flex max-w-[40rem] flex-col gap-4 lg:col-start-2">
			<h2 id="editors-note" class="text-eyebrow">Editors note</h2>
			{#each paragraphs as paragraph, i (i)}
				<p class="text-body-accent">{paragraph}</p>
			{/each}
		</div>
	</div>
</section>
