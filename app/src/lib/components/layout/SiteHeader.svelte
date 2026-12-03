<script>
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import Logo from '#lib/components/ui/Logo.svelte';

	const links = [
		{ href: resolve('/editorial'), label: 'Editorial' },
		{ href: resolve('/add-event'), label: 'Add Event' }
	];

	let height = $state(0);

	$effect(() => {
		document.documentElement.style.setProperty('--header-h', `${height}px`);
	});
</script>

<header
	bind:offsetHeight={height}
	class="sticky top-0 z-30 border-b-2 border-ink bg-white px-(--gutter) py-4"
>
	<div class="container-content flex items-center justify-between">
		<Logo />
		<nav aria-label="Main">
			<ul class="flex items-center gap-6 text-button">
				{#each links as link (link.href)}
					<li>
						<a
							href={link.href}
							aria-current={page.url.pathname.startsWith(link.href) ? 'page' : undefined}
							class="underline-offset-4 hover:underline aria-[current=page]:underline"
						>
							{link.label}
						</a>
					</li>
				{/each}
			</ul>
		</nav>
	</div>
</header>
