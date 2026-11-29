<script lang="ts">
	import CoverBlock from '#lib/components/sections/CoverBlock.svelte';
	import EditorsNote from '#lib/components/sections/EditorsNote.svelte';

	let { data }: PageProps = $props();

	const editorial = $derived(data.editorial);
</script>

<svelte:head>
	<title>Editorial No {editorial.issue} – NOW Aarhus</title>
</svelte:head>

<main class="bg-white">
	<CoverBlock {editorial} />
	<EditorsNote text={editorial.intro} />
</main>
