<script lang="ts">
	import { formatWeekRange } from '#lib/utils/dates.js';
	import type { WeekGroup } from '#lib/types.js';
	let { week }: { week: WeekGroup } = $props();
</script>

<h2
	id="week-{week.key}"
	class="border-y border-ink bg-pink px-(--gutter) py-3 font-serif text-[22px] leading-4"
>
	<span class="container-content block">
		Week {week.week} ({formatWeekRange(week.year, week.week)})
	</span>
</h2>
