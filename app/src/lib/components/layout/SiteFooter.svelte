<script lang="ts">
	import { resolve } from '$app/paths';
	import LiveClock from '#lib/components/ui/LiveClock.svelte';

	// fra site settings i cms via layout.server.ts
	let { instagramUrl }: { instagramUrl: string } = $props();

	const links = [
		{ href: resolve('/editorial'), label: 'Editorial' },
		{ href: resolve('/add-event'), label: 'Add Event' }
	];
</script>

<footer class=" border-t-2 border-ink">
	<p
		class="flex flex-wrap items-baseline justify-center gap-3 gap-x-[13px] bg-white px-(--gutter) py-3 text-center"
	>
		<span class="text-h2-accent">We are here now</span>
		<LiveClock city="Aarhus" />
	</p>

	<div class="bg-ink p-(--gutter) py-10 text-button text-white md:py-12">
		<div class="container-content flex flex-col gap-6 sm:flex-row sm:justify-between md:gap-10">
			<nav aria-label="Footer">
				<ul class="flex flex-col gap-6">
					{#each links as link (link.href)}
						<li><a href={link.href} class="underline-offset-4 hover:underline">{link.label}</a></li>
					{/each}
				</ul>
			</nav>
			<a
				href={instagramUrl}
				target="_blank"
				rel="noopener noreferrer"
				class="self-start underline-offset-4 hover:underline"
			>
				Add Us on INSTAGRAM
			</a>
		</div>
	</div>
</footer>
