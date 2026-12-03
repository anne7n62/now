<script lang="ts">
	import WeekGroup from './WeekGroup.svelte';
	import DashedText from '#lib/components/ui/DashedText.svelte';
	import type { WeekGroup as WeekGroupData } from '#lib/types.js';

	let { weeks }: { weeks: WeekGroupData[] } = $props();
</script>

<div class="scroll-mt-[calc(var(--header-h)+var(--toolbar-h))]">
	{#each weeks as week (week.key)}
		<WeekGroup {week} />
	{:else}
		<div class="px-(--gutter)">
			<div
				role="status"
				class="container-content flex flex-col items-center gap-6 border-x border-t border-ink bg-white px-4 py-16 text-center md:py-24"
			>
				<h2 class="text-h1">
					<DashedText text="No events found" animated />
				</h2>
				<p class="text-h3-accent">Try another week, type or search.</p>
			</div>
		</div>
	{/each}
	<div class="h-[42px] border-y border-ink" aria-hidden="true"></div>
</div>
