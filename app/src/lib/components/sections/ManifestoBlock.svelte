<!--
	NOW manifesto i en farvet billet (samme hakkede hjørner som event-siden og formularen).
	Ved hover drejer billetten og alt indhold lidt – samme bevægelse som knapperne, bare større flade.
	Nederst en opfordring til at få sit event i kalenderen, som leder videre til Add Event.
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import TicketFrame from '#lib/components/ui/TicketFrame.svelte';
	import LinkButton from '#lib/components/ui/LinkButton.svelte';
	import { toParagraphs } from '#lib/utils/text.js';
	import { themeColors, type ThemeColor } from '#lib/theme.js';

	let {
		title,
		text,
		color = 'butter'
	}: { title: string; text: string; color?: ThemeColor } = $props();

	const paragraphs = $derived(toParagraphs(text));
	const titleAfterLogo = $derived(/^now\b/i.test(title) ? title.replace(/^now\s*/i, '') : null);

	function tiltOnScroll(node: HTMLElement) {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

		let frame = 0;
		const update = () => {
			frame = 0;
			const box = node.getBoundingClientRect();
			const progress = (innerHeight - box.top) / (innerHeight + box.height);
			node.style.transform = `rotate(${Math.min(Math.max(progress, 0), 1) * -4}deg)`;
		};
		const onScroll = () => {
			if (!frame) frame = requestAnimationFrame(update);
		};

		update();
		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('resize', onScroll);
		return () => {
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('resize', onScroll);
			cancelAnimationFrame(frame);
		};
	}
</script>

<section aria-labelledby="manifesto-heading" class="overflow-x-clip px-(--gutter) py-16 lg:py-24">
	<div {@attach tiltOnScroll} class="container-content">
		<TicketFrame
			fill={themeColors[color]}
			class="transition-transform duration-300 ease-out hover:-rotate-1 motion-reduce:transition-none motion-reduce:hover:rotate-0"
		>
			<div class="grid gap-10 p-8 md:p-12 lg:grid-cols-[2fr_3fr] lg:gap-14 lg:p-16">
				<h2 id="manifesto-heading" class="text-h1 wrap-break-word uppercase">
					{#if titleAfterLogo !== null}
						<span class="sr-only">{title}</span>
						<span aria-hidden="true">
							<img
								src="/images/logo.svg"
								alt=""
								width="147"
								height="54"
								class="inline-block h-[0.72em] w-auto align-baseline"
							/>
							{titleAfterLogo}
						</span>
					{:else}
						{title}
					{/if}
				</h2>

				<div class="flex flex-col gap-6">
					{#each paragraphs as paragraph, i (i)}
						<p class="text-body-accent">{paragraph}</p>
					{/each}
				</div>

				<div
					class="flex flex-col gap-6 dashed-t pt-10 sm:flex-row sm:items-end sm:justify-between lg:col-span-2"
				>
					<p class="text-h3">
						Got something happening?
						<span class="block font-serif">Get your event on the calendar.</span>
					</p>
					<LinkButton href={resolve('/add-event')} variant="primary" external={false}>
						Add your event
					</LinkButton>
				</div>
			</div>
		</TicketFrame>
	</div>
</section>
