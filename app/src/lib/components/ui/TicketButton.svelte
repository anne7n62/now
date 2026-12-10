<!-- knap formet som en billet -->
<script lang="ts">
	import { ArrowUpRight } from '@lucide/svelte';
	import type { Snippet } from 'svelte';

	let {
		href,
		children,
		class: className = ''
	}: { href: string; children: Snippet; class?: string } = $props();
</script>

<a
	{href}
	target="_blank"
	rel="noopener noreferrer"
	class={[
		'group/ticket relative isolate inline-flex min-w-80 items-center justify-center gap-1.5 px-8 py-2 text-button text-white transition duration-200 hover:-rotate-1 hover:text-ink motion-reduce:transition-none motion-reduce:hover:rotate-0',
		className
	]}
>
	<span
		aria-hidden="true"
		class="ticket-shape absolute inset-0 -z-10 bg-black transition-colors group-hover/ticket:bg-pink"
	></span>
	{@render children()}
	<ArrowUpRight size={16} aria-hidden="true" class="shrink-0" />
	<span class="sr-only">(opens in a new tab)</span>
</a>

<style>
	.ticket-shape {
		--notch: 8px;
		/* hak i begge sider */
		mask:
			radial-gradient(circle var(--notch) at left center, transparent 98%, #000 100%) left / 51%
				100% no-repeat,
			radial-gradient(circle var(--notch) at right center, transparent 98%, #000 100%) right / 51%
				100% no-repeat;
	}
</style>
