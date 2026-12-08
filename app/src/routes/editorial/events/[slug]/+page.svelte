<script lang="ts">
	import { resolve } from '$app/paths';
	import Breadcrumb from '#lib/components/ui/Breadcrumb.svelte';
	import EventTicket from '#lib/components/sections/EventTicket.svelte';
	import EventAbout from '#lib/components/sections/EventAbout.svelte';
	import EventPager from '#lib/components/sections/EventPager.svelte';
	import ContentBlocks from '#lib/components/sections/ContentBlocks.svelte';
	import CopyLinkButton from '#lib/components/ui/CopyLinkButton.svelte';
	import type { PageProps } from './$types';

	// event, previous og next fra +page.ts
	let { data }: PageProps = $props();

	const crumbs = $derived([
		{ label: 'Editorial', href: resolve('/editorial') },
		{ label: 'Big events', href: `${resolve('/editorial')}#big-events` },
		{ label: data.event.title }
	]);
</script>

<svelte:head>
	<title>{data.event.title} – NOW Aarhus</title>
	<meta
		name="description"
		content="{data.event.title} at {data.event.venue}, {data.event.city}. Dates, tickets and what to expect, from NOW Aarhus."
	/>
</svelte:head>

<main class="bg-paper px-(--gutter) pt-6 pb-16 md:pt-8 md:pb-24">
	<div class="container-content flex flex-col gap-10 md:gap-8">
		<div class="flex items-center justify-between gap-4">
			<Breadcrumb items={crumbs} />
			<CopyLinkButton />
		</div>
		<EventTicket event={data.event} />
		<EventAbout event={data.event} />
		<ContentBlocks blocks={data.event.blocks} />
	</div>
</main>

<EventPager previous={data.previous} next={data.next} />
