<script lang="ts">
	import BigPlansBadge from '#lib/components/ui/BigPlansBadge.svelte';
	import CuratedEventCard from '#lib/components/ui/CuratedEventCard.svelte';
	import Eye from '#lib/components/ui/Eye.svelte';
	import type { BigEvent } from '#lib/types.js';

	let { events }: { events: BigEvent[] } = $props();

	let eye: HTMLDivElement | undefined = $state();
	let eyeVisible = $state(false);

	function followPointer(list: HTMLElement) {
		const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
		let x = 0;
		let y = 0;
		let targetX = 0;
		let targetY = 0;
		let frame = 0;

		const place = () => {
			if (!eye) return;
			eye.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;

			const dx = targetX - x;
			const dy = targetY - y;
			const distance = Math.hypot(dx, dy);
			const strength = distance ? Math.min(distance / 60, 1) / distance : 0;
			eye.style.setProperty('--look-x', `${dx * strength}`);
			eye.style.setProperty('--look-y', `${dy * strength}`);
		};
		const tick = () => {
			x += (targetX - x) * 0.08;
			y += (targetY - y) * 0.08;
			place();
			const moving = Math.abs(targetX - x) + Math.abs(targetY - y) > 0.5;
			frame = moving ? requestAnimationFrame(tick) : 0;
		};

		const onMove = (e: PointerEvent) => {
			if (e.pointerType !== 'mouse') return;
			targetX = e.clientX;
			targetY = e.clientY;
			if (!eyeVisible || reduceMotion) {
				x = targetX;
				y = targetY;
				place();
				eyeVisible = true;
			} else if (!frame) {
				frame = requestAnimationFrame(tick);
			}
		};
		const onLeave = () => {
			eyeVisible = false;
		};

		list.addEventListener('pointermove', onMove);
		list.addEventListener('pointerleave', onLeave);
		return () => {
			list.removeEventListener('pointermove', onMove);
			list.removeEventListener('pointerleave', onLeave);
			cancelAnimationFrame(frame);
		};
	}
</script>

{#if events.length}
	<section
		id="big-events"
		aria-labelledby="big-events-heading"
		class="scroll-mt-(--header-h) px-(--gutter) py-16 lg:py-24"
	>
		<div class="container-content flex flex-col gap-6">
			<div class="flex flex-wrap items-end justify-between gap-6">
				<h2 id="big-events-heading" class="flex flex-col items-start gap-3">
					<span class="text-h2">Let’s plan <span class="font-serif font-normal">some</span></span>
					<BigPlansBadge />
				</h2>
				<p class="flex flex-col pb-2">
					<span class="text-eyebrow">Curated events</span>
					<span class="text-meta">special picks by now</span>
				</p>
			</div>

			<ul
				{@attach followPointer}
				class="grid cursor-none border-t border-l border-ink sm:grid-cols-2 lg:grid-cols-4 [&_a]:cursor-none"
			>
				{#each events.slice(0, 12) as event (event.id)}
					<li class="border-r border-b border-ink">
						<CuratedEventCard {event} />
					</li>
				{/each}
			</ul>
		</div>

		<div
			bind:this={eye}
			aria-hidden="true"
			class={[
				'pointer-events-none fixed top-0 left-0 z-20 w-16 transition-opacity duration-200',
				eyeVisible ? 'opacity-100' : 'opacity-0'
			]}
		>
			<Eye />
		</div>
	</section>
{/if}
