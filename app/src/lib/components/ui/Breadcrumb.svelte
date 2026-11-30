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

<nav aria-label="Breadcrumb">
	{#if parent}
		<a href={parent.href}>
			<ChevronLeft size={14} aria-hidden="true" />
			Back to {parent.label}
		</a>
	{/if}

	<ol>
		{#each items as item, i (item.label)}
			<li>
				{#if i > 0}
					<span aria-hidden="true">/</span>
				{/if}
				{#if item.href}
					<a href={item.href}>{item.label}</a>
				{:else}
					<span aria-current="page">{item.label}</span>
				{/if}
			</li>
		{/each}
	</ol>
</nav>
