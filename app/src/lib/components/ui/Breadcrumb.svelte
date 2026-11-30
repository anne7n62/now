<!--
	Brødkrummesti. Desktop viser hele stien, mobil viser kun "tilbage" til det nærmeste niveau,
	så linjen ikke bryder over flere linjer på en smal skærm.
-->
<script lang="ts">
	import { ChevronLeft } from '@lucide/svelte';

	type Crumb = { label: string; href?: string };

	let { items }: { items: Crumb[] } = $props();

	// Det nærmeste niveau med et link = "tilbage til oversigt"
	const parent = $derived(items.findLast((item) => item.href));
</script>

<nav aria-label="Breadcrumb" class="text-filter text-ink-soft">
	{#if parent}
		<a
			href={parent.href}
			class="inline-flex items-center gap-1 underline-offset-4 hover:underline md:hidden"
		>
			<ChevronLeft size={14} aria-hidden="true" />
			Back to {parent.label}
		</a>
	{/if}

	<ol class="hidden flex-wrap items-center gap-1.5 md:flex">
		{#each items as item, i (item.label)}
			<li class="flex items-center gap-1.5">
				{#if i > 0}
					<span aria-hidden="true">/</span>
				{/if}
				{#if item.href}
					<a href={item.href} class="underline-offset-4 hover:underline">{item.label}</a>
				{:else}
					<span aria-current="page">{item.label}</span>
				{/if}
			</li>
		{/each}
	</ol>
</nav>
