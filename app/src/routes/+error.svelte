<!--
	Fejlside for hele sitet. 404 = siden findes ikke, alt andet = noget gik galt hos os.
	Header og footer kommer fra +layout.svelte, så man altid kan navigere videre.
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import TicketFrame from '#lib/components/ui/TicketFrame.svelte';
	import LinkButton from '#lib/components/ui/LinkButton.svelte';

	const notFound = $derived(page.status === 404);
</script>

<svelte:head>
	<title>{notFound ? 'Page not found' : 'Something went wrong'} – NOW Aarhus</title>
</svelte:head>

<main class="bg-paper px-(--gutter) py-16 lg:py-24">
	<div class="container-content">
		<TicketFrame fill={notFound ? 'var(--color-butter)' : 'var(--color-pink)'}>
			<div class="flex flex-col items-start gap-8 p-8 md:p-12 lg:p-16">
				<p class="text-details">Error {page.status}</p>

				<h1 class="text-h1">
					{#if notFound}
						This moment <span class="block font-serif font-normal">doesn’t exist (yet)</span>
					{:else}
						Something went wrong <span class="block font-serif font-normal">(not your fault)</span>
					{/if}
				</h1>

				<p class="max-w-prose text-body-accent">
					{#if notFound}
						The page you are looking for has passed, moved or never happened. There is plenty
						happening right now, though.
					{:else}
						We could not load this page. Try again in a moment, or go back to the calendar.
					{/if}
				</p>

				<div class="flex flex-wrap gap-4">
					<LinkButton href={resolve('/')} variant="primary" external={false}>
						Back to the calendar
					</LinkButton>
					<LinkButton href={resolve('/editorial')} external={false}>Read the Editorial</LinkButton>
				</div>
			</div>
		</TicketFrame>
	</div>
</main>
