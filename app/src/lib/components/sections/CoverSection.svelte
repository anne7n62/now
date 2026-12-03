<script lang="ts">
	import { resolve } from '$app/paths';
	import BigPlansBadge from '#lib/components/ui/BigPlansBadge.svelte';
	import OnThisDayBadge from '#lib/components/ui/OnThisDayBadge.svelte';
	import SpinningWord from '#lib/components/ui/SpinningWord.svelte';

	// Ordene der snurrer i overskriften, fra CMS'et (frontpage_cover)
	let { words = [] }: { words?: string[] } = $props();
</script>

<section class="px-(--gutter) py-16 md:py-[100px]">
	<div class="flex flex-col items-start gap-11">
		<h1 class="text-h1">
			Aarhus <span class="font-serif font-normal">event calendar</span>
			<br />
			this is the <SpinningWord {words} />
		</h1>

		<div class="flex flex-wrap items-end gap-[22px]">
			<a href="#calendar" class="block transition-transform hover:-rotate-2">
				<OnThisDayBadge />
			</a>
			<a
				href="{resolve('/editorial')}#big-events"
				class="block transition-transform hover:-rotate-2"
			>
				<BigPlansBadge />
			</a>
		</div>
	</div>
</section>
