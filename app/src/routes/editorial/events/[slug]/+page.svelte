<script lang="ts">
	import { resolve } from '$app/paths';
	import Breadcrumb from '#lib/components/ui/Breadcrumb.svelte';
	import EventTicket from '#lib/components/sections/EventTicket.svelte';
	import EventAbout from '#lib/components/sections/EventAbout.svelte';
	import EventPager from '#lib/components/sections/EventPager.svelte';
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
</svelte:head>

<main class="flex flex-col gap-10 bg-paper px-(--gutter) pt-6 pb-16 md:gap-16 md:pt-8 md:pb-24">
	<Breadcrumb items={crumbs} />
	<EventTicket event={data.event} />
	<EventAbout event={data.event} />
</main>

<EventPager previous={data.previous} next={data.next} />
