<script lang="ts">
	let {
		label = 'New',
		background = 'white',
		ink = 'var(--color-ink)',
		class: className = ''
	}: { label?: string; background?: string; ink?: string; class?: string } = $props();
</script>

<svg
	viewBox="0 0 140 80"
	class={['block h-auto w-28 -rotate-15', className]}
	role="img"
	aria-label={label}
>
	<ellipse
		cx="70"
		cy="40"
		rx="67"
		ry="37"
		style:fill={background}
		style:stroke={ink}
		stroke-width="3"
	/>
	<text
		x="70"
		y="40"
		text-anchor="middle"
		dominant-baseline="central"
		style:fill={ink}
		class="font-sans text-[30px] font-bold tracking-[0.02em] uppercase"
	>
		{label}
	</text>
</svg>
