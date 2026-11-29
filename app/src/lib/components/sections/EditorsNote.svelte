<!-- Introtekst - Claudias intro -->
<script lang="ts">
	import { toParagraphs } from '#lib/utils/text.js';
	let { text }: { text: string } = $props();
	const paragraphs = $derived(toParagraphs(text));
</script>

<section aria-labelledby="editors-note">
	<div>
		<h2 id="editors-note">Editors note</h2>
		{#each paragraphs as paragraph, i (i)}
			<p>{paragraph}</p>
		{/each}
	</div>
</section>
