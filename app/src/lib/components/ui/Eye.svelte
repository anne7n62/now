<script lang="ts">
	let {
		ink = 'var(--color-ink)',
		white = 'white',
		blink = true,
		class: className = ''
	}: { ink?: string; white?: string; blink?: boolean; class?: string } = $props();
</script>

<svg viewBox="64.46 0 145.42 145.42" aria-hidden="true" class={['block', className]}>
	<circle cx="137.17" cy="72.71" r="72.71" style:fill={ink} />
	<g class="look">
		<g class={{ blink }}>
			<circle cx="145.75" cy="95.87" r="29.09" style:fill={white} />
			<circle class="pupil" cx="145.75" cy="104.83" r="13.17" style:fill={ink} />
		</g>
	</g>
</svg>

<style>
	.look {
		transform: translate(calc(var(--look-x, 0) * 12px), calc(var(--look-y, 0) * 12px));
	}

	.pupil {
		transform: translate(calc(var(--look-x, 0) * 5px), calc(var(--look-y, 0) * 5px));
	}

	.blink {
		transform-box: fill-box;
		transform-origin: center;
	}

	@media (prefers-reduced-motion: no-preference) {
		.blink {
			animation: blink 4s ease-in-out infinite;
		}
	}

	@keyframes blink {
		0%,
		90%,
		100% {
			transform: scaleY(1);
		}
		94% {
			transform: scaleY(0.08);
		}
	}
</style>
