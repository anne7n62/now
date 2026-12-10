<!-- stiplet billet ramme, tegnes som svg -->
<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		children,
		fill = 'none',
		class: className = ''
	}: { children: Snippet; fill?: string; class?: string } = $props();

	let width = $state(0);
	let height = $state(0);

	// mindre hak på mobil
	const notch = $derived(width < 640 ? 14 : 32);
	// 1px inde så stregen ikke skæres over
	const path = $derived.by(() => {
		const w = width - 1;
		const h = height - 1;
		const n = notch;
		return `M${n} 1H${w - n}V${n}H${w}V${h - n}H${w - n}V${h}H${n}V${h - n}H1V${n}H${n}Z`;
	});
</script>

<div bind:clientWidth={width} bind:clientHeight={height} class={['relative', className]}>
	{#if width && height}
		<svg
			class="pointer-events-none absolute inset-0 text-ink"
			{width}
			{height}
			viewBox="0 0 {width} {height}"
			aria-hidden="true"
		>
			<path
				d={path}
				{fill}
				stroke="currentColor"
				style:stroke-width="var(--dash-width)"
				style:stroke-dasharray="var(--dash) var(--dash-gap)"
			/>
		</svg>
	{/if}
	<!-- relative så indholdet ligger over svg -->
	<div class="relative">
		{@render children()}
	</div>
</div>
