<script lang="ts">
	import CoverBlock from '#lib/components/sections/CoverBlock.svelte';
	import EditorsNote from '#lib/components/sections/EditorsNote.svelte';
	import QuoteBlock from '#lib/components/sections/QuoteBlock.svelte';
	import CityMoment from '#lib/components/sections/CityMoment.svelte';
	import FeatureBlock from '#lib/components/sections/FeatureBlock.svelte';
	import ManifestoBlock from '#lib/components/sections/ManifestoBlock.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const editorial = $derived(data.editorial);
</script>

<svelte:head>
	<title>Editorial No {editorial.issue} – NOW Aarhus</title>
</svelte:head>

<main class="bg-white">
	<CoverBlock {editorial} />
	<EditorsNote text={editorial.intro} />
	<QuoteBlock quote={editorial.localVoice} />
	<CityMoment moment={editorial.cityMoment} />
	<QuoteBlock quote={editorial.mission} />
	<FeatureBlock spotlight={editorial.spotlight} />
	<ManifestoBlock title={editorial.manifesto.title} text={editorial.manifesto.text} />
</main>
