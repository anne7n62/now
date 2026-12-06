<script lang="ts">
	import WeekFilter from '#lib/components/ui/WeekFilter.svelte';
	import TypeFilter from '#lib/components/ui/TypeFilter.svelte';
	import SearchField from '#lib/components/ui/SearchField.svelte';
	import type { Category, WeekGroup } from '#lib/types.js';

	let {
		allWeeks,
		categories,
		selectedWeek = $bindable(),
		selectedCategory = $bindable(),
		search = $bindable(),
		height = $bindable(0)
	}: {
		allWeeks: WeekGroup[];
		categories: Category[];
		selectedWeek: number | null;
		selectedCategory: Category | 'all';
		search: string;
		height?: number;
	} = $props();
</script>

<!-- /***/ WEEK FILTERS **/ -->
<div
	bind:offsetHeight={height}
	class="sticky top-[calc(var(--header-h)-1px)] z-20 -mb-px border-y border-ink bg-sage px-(--gutter) py-3"
>
	<div class="container-content flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
		<div
			role="group"
			aria-labelledby="week-filter-label"
			class="-mx-(--gutter) flex items-center gap-2.5 overflow-x-auto px-(--gutter) scrollbar-none lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden"
		>
			<span id="week-filter-label" class="shrink-0 text-filter whitespace-nowrap max-lg:sr-only">Weekly filters:</span>

			<WeekFilter
				label="All weeks"
				active={selectedWeek === null}
				onclick={() => (selectedWeek = null)}
			/>
			{#each allWeeks as week (week.key)}
				<WeekFilter
					label="Week {week.week}"
					active={selectedWeek === week.week}
					onclick={() => (selectedWeek = week.week)}
				/>
			{/each}
		</div>

		<!-- Mobil: type-filter og søgning på én række, søgefeltet fylder resten -->
		<div class="flex items-center gap-2.5">
			<TypeFilter {categories} bind:value={selectedCategory} />
			<div class="min-w-0 flex-1 lg:flex-none">
				<SearchField bind:value={search} />
			</div>
		</div>
	</div>
</div>
