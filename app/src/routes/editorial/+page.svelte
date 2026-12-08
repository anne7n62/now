<script lang="ts">
	import CoverBlock from '#lib/components/sections/CoverBlock.svelte';
	import EditorsNote from '#lib/components/sections/EditorsNote.svelte';
	import CuratedEventsGrid from '#lib/components/sections/CuratedEventsGrid.svelte';
	import QuoteBlock from '#lib/components/sections/QuoteBlock.svelte';
	import CityMoment from '#lib/components/sections/CityMoment.svelte';
	import FeatureBlock from '#lib/components/sections/FeatureBlock.svelte';
	import ManifestoBlock from '#lib/components/sections/ManifestoBlock.svelte';
	import SoundBlock from '#lib/components/sections/SoundBlock.svelte';
	import QuestionBlock from '#lib/components/sections/QuestionBlock.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const editorial = $derived(data.editorial);
</script>

<svelte:head>
	<title>Editorial No {editorial.issue} – NOW Aarhus</title>
	<meta
		name="description"
		content="Editorial No {editorial.issue} from NOW Aarhus: the big events, people and moments in the city right now."
	/>
</svelte:head>

<main class="bg-white">
	<CoverBlock {editorial} />
	<EditorsNote text={editorial.note} />

	<CuratedEventsGrid events={editorial.curatedEvents} />

	<CityMoment moment={editorial.cityMoment} />
	<QuoteBlock quote={editorial.localVoice} />
	{#if editorial.question}
		<QuestionBlock question={editorial.question} answers={data.answers} {form} />
	{/if}

	<FeatureBlock spotlight={editorial.spotlight} instagramUrl={data.site.instagramUrl} />
	{#if editorial.playlist}
		<SoundBlock playlist={editorial.playlist} />
	{/if}

	<ManifestoBlock title={editorial.manifesto.title} text={editorial.manifesto.text} />
</main>
