<script lang="ts">
	let { class: className = '' }: { class?: string } = $props();

	let white: SVGCircleElement | undefined = $state();
	let look = $state({ x: 0, y: 0 });
	let pupil = $state({ x: 0, y: 1 });

	function followCursor(svg: SVGSVGElement) {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

		let target = { x: 0, y: 0, px: 0, py: 1 };
		let frame = 0;

		const tick = () => {
			look = { x: look.x + (target.x - look.x) * 0.1, y: look.y + (target.y - look.y) * 0.1 };
			pupil = {
				x: pupil.x + (target.px - pupil.x) * 0.15,
				y: pupil.y + (target.py - pupil.y) * 0.15
			};
			const moving =
				Math.abs(target.x - look.x) + Math.abs(target.y - look.y) > 0.01 ||
				Math.abs(target.px - pupil.x) + Math.abs(target.py - pupil.y) > 0.01;
			frame = moving ? requestAnimationFrame(tick) : 0;
		};

		const onMove = (e: PointerEvent) => {
			if (e.pointerType !== 'mouse' || !white) return;
			const box = white.getBoundingClientRect();
			const dx = e.clientX - (box.left + box.width / 2);
			const dy = e.clientY - (box.top + box.height / 2);
			const distance = Math.hypot(dx, dy) || 1;
			const strength = Math.min(distance / 400, 1);
			target = {
				x: (dx / distance) * strength,
				y: (dy / distance) * strength,
				px: dx / distance,
				py: dy / distance
			};
			if (!frame) frame = requestAnimationFrame(tick);
		};

		window.addEventListener('pointermove', onMove, { passive: true });
		return () => {
			window.removeEventListener('pointermove', onMove);
			cancelAnimationFrame(frame);
		};
	}
</script>

<svg
	{@attach followCursor}
	width="136"
	height="51"
	viewBox="0 0 136 51"
	fill="none"
	aria-hidden="true"
	class={className}
>
	<path
		d="M32.06 17.7403V39.7804C32.06 39.7804 27.99 39.8404 22.74 39.8703C22.76 39.6404 22.77 39.3904 22.77 39.1604C22.77 36.6404 21.43 34.4303 19.43 33.2203C18.39 32.5803 17.16 32.2104 15.85 32.2104C14.54 32.2104 13.39 32.5603 12.37 33.1803C10.31 34.3603 8.94 36.6004 8.94 39.1704C8.94 39.4004 8.96 39.6504 8.97 39.8804C4.06 39.8504 0.26 39.7403 0.03 39.5103V18.5004C0.01 18.1604 0 17.8203 0 17.4703C0 8.58035 7.17 1.36035 16.01 1.36035C24.85 1.36035 32.01 8.58035 32.01 17.4703V17.7504H32.06V17.7403Z"
		fill="black"
	/>
	<path
		d="M53.4104 49.7105C43.7404 49.7105 35.9004 41.8205 35.9004 32.0805V17.9405C35.9004 8.21055 43.7404 0.310547 53.4104 0.310547C63.0804 0.310547 70.9204 8.20055 70.9204 17.9405V32.0805C70.9204 41.8105 63.0804 49.7105 53.4104 49.7105Z"
		fill="black"
	/>
	<path
		d="M75.6496 26.6802L73.3496 3.01016C73.3496 3.01016 77.4196 2.95016 82.6696 2.92016C82.6496 3.15016 82.6396 3.40016 82.6396 3.63016C82.6396 6.15016 83.9796 8.36016 85.9796 9.57016C87.0196 10.2202 88.2496 10.5802 89.5596 10.5802C90.8696 10.5802 92.0196 10.2302 93.0396 9.61016C95.0996 8.43016 96.4696 6.19016 96.4696 3.62016C96.4696 3.39016 96.4596 3.14016 96.4396 2.91016C99.9896 2.99016 100.89 2.98016 103.25 2.99016L105.38 24.2802C105.39 24.6202 105.41 24.9602 105.41 25.3102C105.41 34.2002 98.2396 41.6302 89.3996 41.4202C81.1096 41.2202 76.7896 34.8802 75.6696 26.6402H75.6396V26.6702L75.6496 26.6802Z"
		fill="black"
	/>
	<path
		d="M103.17 25.0402V3.01016C103.17 3.01016 107.24 2.95016 112.49 2.92016C112.47 3.15016 112.46 3.40016 112.46 3.63016C112.46 6.15016 113.8 8.36016 115.8 9.57016C116.84 10.2202 118.07 10.5802 119.38 10.5802C120.69 10.5802 121.84 10.2302 122.86 9.61016C124.92 8.43016 126.29 6.19016 126.29 3.62016C126.29 3.39016 126.28 3.14016 126.26 2.91016C131.17 2.94016 134.97 3.05016 135.2 3.28016L133.4 26.2802C133.4 26.4002 133.42 26.1402 133.36 26.8202C132.73 33.1802 128.06 41.4202 119.22 41.4202C110.38 41.4202 103.22 34.2002 103.22 25.3102V25.0302H103.17V25.0402Z"
		fill="black"
	/>
	<g style:transform="translate({look.x * 8}px, {look.y * 9}px)">
		<circle bind:this={white} cx="53.6" cy="18.28" r="6.77" fill="#F7F7F7" />
		<circle cx={53.6 + pupil.x * 2.9} cy={18.28 + pupil.y * 2.9} r="3.7" fill="black" />
	</g>
</svg>
