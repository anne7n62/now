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
</script>

<section aria-labelledby="manifesto-heading">
	<TicketFrame fill={themeColors[color]}>
		<div>
			<h2 id="manifesto-heading">{title}</h2>

			<div>
				{#each paragraphs as paragraph, i (i)}
					<p>{paragraph}</p>
				{/each}
			</div>

			<div>
				<p>
					Got something happening?
					<span>Get your event on the calendar.</span>
				</p>
				<LinkButton href={resolve('/add-event')} variant="primary" external={false}>
					Add your event
				</LinkButton>
			</div>
		</div>
	</TicketFrame>
</section>
