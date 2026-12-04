<!-- Opfordring til at tilføje sit event. Står på forsiden lige under ugekalenderen. Teksten kommer fra CMS'et. -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import TicketFrame from '#lib/components/ui/TicketFrame.svelte';
	import LinkButton from '#lib/components/ui/LinkButton.svelte';
	import type { AddEventCta } from '#lib/types.js';

	let { cta }: { cta: AddEventCta } = $props();
</script>

<section aria-labelledby="add-event-cta" class="px-(--gutter) py-16 lg:py-24">
	<div class="container-content">
		<TicketFrame fill="var(--color-butter)">
			<div
				class="flex flex-col gap-8 p-8 md:p-12 lg:flex-row lg:items-end lg:justify-between lg:gap-14 lg:p-16"
			>
				<div class="flex max-w-3xl flex-col gap-5">
					<h2 id="add-event-cta" class="text-h2">
						{cta.title.text}
						{#if cta.title.accent}
							<span class="block font-serif font-normal">{cta.title.accent}</span>
						{/if}
					</h2>
					{#if cta.text}
						<p class="max-w-prose text-base md:text-lg">{cta.text}</p>
					{/if}
				</div>

				<LinkButton
					href={resolve('/add-event')}
					variant="primary"
					external={false}
					class="shrink-0 self-start lg:self-auto"
				>
					{cta.buttonLabel}
				</LinkButton>
			</div>
		</TicketFrame>
	</div>
</section>
