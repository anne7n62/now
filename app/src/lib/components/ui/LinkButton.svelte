<!--
	Knap-link.
	primary   = sort 
	secondary = blå
	external  = åbner et andet vindue
-->
<script lang="ts">
	import { ArrowRight, ArrowUpRight } from '@lucide/svelte';
	import type { Snippet } from 'svelte';

	let {
		href,
		variant = 'secondary',
		external = true,
		children,
		class: className = ''
	}: {
		href: string;
		variant?: 'primary' | 'secondary';
		external?: boolean;
		children: Snippet;
		class?: string;
	} = $props();
</script>

<a
	{href}
	target={external ? '_blank' : undefined}
	rel={external ? 'noopener noreferrer' : undefined}
	class={[
		'inline-flex items-center justify-center gap-2 rounded-full border border-ink leading-none transition duration-200 hover:-rotate-1 motion-reduce:transition-none motion-reduce:hover:rotate-0',
		variant === 'primary'
			? 'bg-ink px-6 py-3 text-[clamp(1.125rem,2vw,28px)] text-white hover:bg-pink hover:text-ink md:px-8 md:py-4'
			: 'bg-sky px-5 py-3 text-[clamp(1rem,1.6vw,24px)] text-ink hover:bg-pink md:px-6 md:py-3.5',
		className
	]}
>
	{@render children()}
	{#if external}
		<ArrowUpRight aria-hidden="true" class="size-4.5 shrink-0 md:size-5.5" />
		<span class="sr-only">(opens in a new tab)</span>
	{:else}
		<ArrowRight aria-hidden="true" class="size-4.5 shrink-0 md:size-5.5" />
	{/if}
</a>
