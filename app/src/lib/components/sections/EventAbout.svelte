<!-- "Om bandet": brødtekst og links under billetten -->
<script lang="ts">
	import LinkButton from '#lib/components/ui/LinkButton.svelte';
	import type { BigEvent } from '#lib/types.js';

	let { event }: { event: BigEvent } = $props();

	// Teksten er almindelig tekst fra CMS'et (ingen HTML). Tomme linjer deler den i afsnit.
	const paragraphs = $derived(
		(event.about ?? '')
			.split(/\n\s*\n/)
			.map((paragraph) => paragraph.trim())
			.filter(Boolean)
	);
</script>

{#if event.aboutHeading || paragraphs.length || event.links.length}
	<section
		aria-labelledby={event.aboutHeading ? 'about-heading' : undefined}
		aria-label={event.aboutHeading ? undefined : 'About'}
		class="mx-auto flex w-full max-w-[38rem] flex-col gap-6"
	>
		{#if event.aboutHeading}
			<h2 id="about-heading" class="text-h2">{event.aboutHeading}</h2>
		{/if}

		{#each paragraphs as paragraph, i (i)}
			<p class="text-body-accent">{paragraph}</p>
		{/each}

		{#if event.links.length}
			<ul class="mt-2 flex flex-col gap-3">
				{#each event.links as link (link.url)}
					<li><LinkButton href={link.url} class="w-full">{link.label}</LinkButton></li>
				{/each}
			</ul>
		{/if}
	</section>
{/if}
