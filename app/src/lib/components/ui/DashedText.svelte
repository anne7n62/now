<script lang="ts">
	let {
		text,
		fill = 'none',
		dash = 10,
		gap = 6,
		strokeWidth = 1.5,
		animated = false
	}: {
		text: string;
		fill?: string;
		dash?: number;
		gap?: number;
		strokeWidth?: number;
		animated?: boolean;
	} = $props();

	const words = $derived(text.split(/\s+/).filter(Boolean));

	function fit(svg: SVGSVGElement) {
		const word = svg.querySelector('text');
		if (!word) return;

		const measure = () => {
			const fontSize = parseFloat(getComputedStyle(svg).fontSize);
			const w = word.getComputedTextLength() + strokeWidth * 2;
			const h = fontSize * 1.02;
			svg.setAttribute('viewBox', `${-strokeWidth} 0 ${w} ${h}`);
			svg.style.width = `${w}px`;
			svg.style.height = 'auto';
			svg.style.aspectRatio = `${w} / ${h}`;
		};

		measure();
		document.fonts.ready.then(measure);
		const observer = new ResizeObserver(measure);
		if (svg.parentElement) observer.observe(svg.parentElement);
		return () => observer.disconnect();
	}
</script>

<span class="sr-only">{text}</span>
{#each words as word, i (i)}
	<svg
		{@attach fit}
		aria-hidden="true"
		class="inline-block h-[1.02em] max-w-full overflow-visible align-baseline"
		style="width: {word.length * 0.7}em"
	>
		<text
			x="0"
			y="0.8em"
			{fill}
			stroke="currentColor"
			stroke-width={strokeWidth}
			stroke-dasharray="{dash} {gap}"
			style:--dash-period="{dash + gap}px"
			stroke-linejoin="round"
			class={{ animated }}
		>
			{word}
		</text>
	</svg>{' '}
{/each}

<style>
	@media (prefers-reduced-motion: no-preference) {
		.animated {
			animation: march 1.5s linear infinite;
		}
	}

	@keyframes march {
		to {
			stroke-dashoffset: calc(var(--dash-period) * -4);
		}
	}
</style>
