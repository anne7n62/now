<script lang="ts">
	import LinkButton from '#lib/components/ui/LinkButton.svelte';
	import ImageBlock from '#lib/components/ui/ImageBlock.svelte';
	import type { ContentBlock } from '#lib/types.js';

	let { blocks }: { blocks: ContentBlock[] } = $props();
</script>

{#if blocks.length}
	<div class="mx-auto flex w-full max-w-[38rem] flex-col gap-10">
		{#each blocks as block (block.id)}
			{#if block.type === 'richtext'}
				<div class="richtext">
					{@html block.html}
				</div>
			{:else if block.type === 'button'}
				<LinkButton href={block.url} variant={block.variant} class="self-start">
					{block.label}
				</LinkButton>
			{:else if block.type === 'quote'}
				<figure class="flex flex-col gap-4 border-l border-ink pl-6">
					<blockquote class="text-h3">“{block.text}”</blockquote>
					{#if block.author}
						<figcaption class="text-h3-accent">{block.author}</figcaption>
					{/if}
				</figure>
			{:else if block.type === 'image'}
				<div class="flex flex-col gap-2">
					<ImageBlock image={block.image} />
					{#if block.caption}
						<p class="text-meta text-ink-soft">{block.caption}</p>
					{/if}
				</div>
			{/if}
		{/each}
	</div>
{/if}

<style>
	.richtext {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
	}
	.richtext :global(p),
	.richtext :global(li) {
		font-family: var(--font-serif);
		font-size: clamp(1.25rem, 2.2vw, 32px);
		line-height: 1.08;
		letter-spacing: -0.03em;
	}
	.richtext :global(h2),
	.richtext :global(h3) {
		font-weight: 700;
		line-height: 1.067;
		letter-spacing: -0.05em;
	}
	.richtext :global(h2) {
		font-size: clamp(1.75rem, 4vw, 60px);
	}
	.richtext :global(h3) {
		font-size: clamp(1.375rem, 3vw, 44px);
	}
	.richtext :global(ul),
	.richtext :global(ol) {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		padding-left: 1.25em;
	}
	.richtext :global(ul) {
		list-style: disc;
	}
	.richtext :global(ol) {
		list-style: decimal;
	}
	.richtext :global(a) {
		text-decoration: underline;
		text-underline-offset: 4px;
	}
	.richtext :global(a:hover) {
		background-color: var(--color-pink);
	}
	.richtext :global(strong) {
		font-weight: 700;
	}
</style>
