<!-- Opfordring til at tilføje sit event. Står på forsiden lige under ugekalenderen -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import TicketFrame from '#lib/components/ui/TicketFrame.svelte';
	import LinkButton from '#lib/components/ui/LinkButton.svelte';
</script>

<section aria-labelledby="add-event-cta" class="px-(--gutter) py-16 lg:py-24">
	<div class="container-content">
		<TicketFrame fill="var(--color-butter)">
			<div
				class="flex flex-col gap-8 p-8 md:p-12 lg:flex-row lg:items-end lg:justify-between lg:gap-14 lg:p-16"
			>
				<div class="flex max-w-3xl flex-col gap-5">
					<h2 id="add-event-cta" class="text-h2">
						Missing your event?
						<span class="block font-serif font-normal">Put it in the calendar.</span>
					</h2>
					<p class="max-w-prose text-base md:text-lg">
						Concerts, markets, club nights, readings, anything happening in Aarhus. Send it to us,
						and it shows up in the weekly calendar once we’ve had a quick look.
					</p>
				</div>

				<LinkButton
					href={resolve('/add-event')}
					variant="primary"
					external={false}
					class="shrink-0 self-start lg:self-auto"
				>
					Add your event
				</LinkButton>
			</div>
		</TicketFrame>
	</div>
</section>
