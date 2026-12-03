<!-- Introtekst - Claudias intro. Overskriften står til venstre, så sektionen ikke er halvtom -->
<script lang="ts">
	import { toParagraphs } from '#lib/utils/text.js';

	let { text }: { text: string } = $props();

	const paragraphs = $derived(toParagraphs(text));
</script>

<section aria-labelledby="editors-note" class="px-(--gutter) py-16 lg:py-28">
	<div class="container-content grid gap-8 lg:grid-cols-[52fr_48fr]">
		<h2 id="editors-note" class="scroll-mt-[calc(var(--header-h)+4rem)] text-h2 lg:pr-10">
			Editor’s <span class="font-serif font-normal">note</span>
		</h2>
		<div class="flex max-w-[40rem] flex-col gap-4">
			{#each paragraphs as paragraph, i (i)}
				<p class="text-body-accent">{paragraph}</p>
			{/each}
		</div>
	</div>
</section>
