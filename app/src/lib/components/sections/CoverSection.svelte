<script lang="ts">
	import { resolve } from '$app/paths';
	import BigPlansBadge from '#lib/components/ui/BigPlansBadge.svelte';
	import OnThisDayBadge from '#lib/components/ui/OnThisDayBadge.svelte';
	import SpinningWord from '#lib/components/ui/SpinningWord.svelte';

	let { words = [] }: { words?: string[] } = $props();
</script>

<section class="px-(--gutter) py-16 md:py-[100px]">
	<div class="container-content flex flex-col items-start gap-11">
		<h1 class="text-h1">
			Aarhus <span class="font-serif font-normal">event calendar</span>
			<br />
			This is the <SpinningWord {words} />
		</h1>

		<div class="flex flex-wrap items-end gap-4 md:gap-5.5">
			<a href="#calendar" class="block transition-transform hover:-rotate-2">
				<OnThisDayBadge class="max-md:w-38" />
			</a>
			<a
				href="{resolve('/editorial')}#big-events"
				class="block transition-transform hover:-rotate-2"
			>
				<BigPlansBadge class="max-md:w-58" />
			</a>
		</div>
	</div>
</section>
