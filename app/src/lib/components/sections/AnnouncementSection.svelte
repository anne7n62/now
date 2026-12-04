<script lang="ts">
	import DraggableTags from './DraggableTags.svelte';
	import type { Announcement } from '#lib/types.js';

	let { announcement }: { announcement: Announcement } = $props();

	let section = $state<HTMLElement>();
</script>

<section
	bind:this={section}
	aria-labelledby="announcement-title"
	class="relative flex flex-col items-center gap-12 overflow-hidden border-t border-ink bg-sky px-(--gutter) py-24 md:py-[150px]"
>
	<h2 id="announcement-title" class="text-eyebrow text-ink-soft">{announcement.eyebrow}</h2>
	<p class="max-w-[994px] text-center text-h2-accent">{announcement.text}</p>

	<DraggableTags labels={announcement.tags} bounds={section} />
</section>
