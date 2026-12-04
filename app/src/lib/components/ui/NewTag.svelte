<!-- New eller sold out tag -->
<script lang="ts">
	let {
		label = 'New',
		background = 'white',
		ink = 'var(--color-ink)',
		rotate = -15,
		class: className = ''
	}: {
		label?: string;
		background?: string;
		ink?: string;
		rotate?: number;
		class?: string;
	} = $props();

	// ca. 21 enheder pr. bogstav ved 30px fed skrift, plus luft i siderne
	const width = $derived(Math.max(140, label.length * 21 + 40));
</script>

<svg
	viewBox="0 0 {width} 80"
	class={['block h-auto', className]}
	style:width="{(width / 140) * 7}rem"
	style:rotate="{rotate}deg"
	role="img"
	aria-label={label}
>
	<ellipse
		cx={width / 2}
		cy="40"
		rx={width / 2 - 3}
		ry="37"
		style:fill={background}
		style:stroke={ink}
		stroke-width="3"
	/>
	<text
		x={width / 2}
		y="40"
		text-anchor="middle"
		dominant-baseline="central"
		style:fill={ink}
		class="font-sans text-[30px] font-bold tracking-[0.02em] uppercase"
	>
		{label}
	</text>
</svg>
