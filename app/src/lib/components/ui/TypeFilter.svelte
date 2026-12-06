<!--
	Kategori-dropdown. Knappen ligner uge-filtrene (firkantet, sort kant, pink når aktiv).
	Valgmulighederne vises som piller – samme form som kategori-tags i rækkerne,
	så man vælger "det tag, man ser på eventsne".
	Tastatur: Enter/mellemrum åbner, pil op/ned flytter, Escape lukker.
-->
<script lang="ts">
	import { Check, ChevronDown } from '@lucide/svelte';
	import { tick } from 'svelte';
	import { slide } from 'svelte/transition';
	import { prefersReducedMotion } from 'svelte/motion';
	import type { Category } from '#lib/types.js';

	// Kategorierne kommer fra CMS'et via +page.server.ts
	let { categories, value = $bindable() }: { categories: Category[]; value: Category | 'all' } =
		$props();

	const id = $props.id();
	let open = $state(false);
	let root: HTMLElement;
	let trigger: HTMLButtonElement;

	const options = $derived([
		{ value: 'all' as const, label: 'All event types' },
		...categories.map((category) => ({ value: category, label: category }))
	]);
	const currentLabel = $derived(
		options.find((option) => option.value === value)?.label ?? 'All event types'
	);

	function optionButtons() {
		return [...root.querySelectorAll<HTMLButtonElement>('[data-option]')];
	}

	async function toggle() {
		open = !open;
		if (open) {
			await tick();
			(optionButtons().find((b) => b.ariaPressed === 'true') ?? optionButtons()[0])?.focus();
		}
	}

	function close() {
		open = false;
		trigger.focus();
	}

	function select(option: Category | 'all') {
		value = option;
		close();
	}

	function onkeydown(e: KeyboardEvent) {
		if (!open) return;
		if (e.key === 'Escape') {
			e.preventDefault();
			close();
			return;
		}
		if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
			e.preventDefault();
			const buttons = optionButtons();
			const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
			const step = e.key === 'ArrowDown' ? 1 : -1;
			buttons[(index + step + buttons.length) % buttons.length]?.focus();
		}
	}

	// Luk ved klik udenfor eller når fokus forlader komponenten (Tab væk)
	function onpointerdown(e: PointerEvent) {
		if (open && !root.contains(e.target as Node)) open = false;
	}
	function onfocusin(e: FocusEvent) {
		if (open && !root.contains(e.target as Node)) open = false;
	}
</script>

<svelte:window {onkeydown} {onpointerdown} {onfocusin} />

<div bind:this={root} class="relative">
	<button
		bind:this={trigger}
		type="button"
		aria-expanded={open}
		aria-controls="{id}-list"
		onclick={toggle}
		class={[
			'flex cursor-pointer items-center gap-1.5 border border-ink py-0.5 pr-1.5 pl-2.5 max-lg:min-h-9 max-lg:pr-2.5 max-lg:pl-3.5 text-filter whitespace-nowrap text-ink-soft transition-colors',
			value !== 'all' ? 'bg-pink' : 'hover:bg-pink/50'
		]}
	>
		<span class="sr-only">Event type:</span>
		{currentLabel}
		<ChevronDown
			size={16}
			aria-hidden="true"
			class={['transition-transform motion-reduce:transition-none', open && 'rotate-180']}
		/>
	</button>

	{#if open}
		<div
			id="{id}-list"
			class="absolute top-full left-0 z-30 mt-1.5 w-max min-w-full border border-ink bg-paper p-2"
			transition:slide={{ duration: prefersReducedMotion.current ? 0 : 150 }}
		>
			<ul class="flex max-h-[60vh] flex-col items-start gap-1.5 overflow-y-auto">
				{#each options as option (option.value)}
					{@const selected = value === option.value}
					<li class="w-full">
						<button
							type="button"
							data-option
							aria-pressed={selected}
							onclick={() => select(option.value)}
							class={[
								'flex w-full cursor-pointer items-center justify-between gap-4 rounded-full border px-2.5 py-0.5 text-filter whitespace-nowrap text-ink-soft transition-colors',
								selected ? 'border-ink bg-pink' : 'border-ink/0 hover:border-ink focus-visible:border-ink'
							]}
						>
							{option.label}
							{#if selected}
								<Check size={12} aria-hidden="true" class="shrink-0" />
							{/if}
						</button>
					</li>
				{/each}
			</ul>
		</div>
	{/if}
</div>
