<script lang="ts">
	import type { Snippet } from 'svelte';

	type FieldProps = { id: string; 'aria-describedby': string | undefined; 'aria-invalid': boolean };

	let {
		id,
		label,
		hint,
		hintBelow = false,
		error,
		required = false,
		class: className = '',
		children
	}: {
		id: string;
		label: string;
		hint?: string;
		hintBelow?: boolean;
		error?: string;
		required?: boolean;
		class?: string;
		children: Snippet<[FieldProps]>;
	} = $props();

	const describedby = $derived(
		[hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined
	);
</script>

<div class={['flex flex-col gap-1.5', className]}>
	<label for={id} class="text-button">
		{label}
		{#if !required}<span class="text-meta font-normal text-ink-soft">(optional)</span>{/if}
	</label>
	{#if hint && !hintBelow}
		<p id="{id}-hint" class="text-meta text-ink-soft">{hint}</p>
	{/if}
	{@render children({ id, 'aria-describedby': describedby, 'aria-invalid': !!error })}
	{#if hint && hintBelow}
		<p id="{id}-hint" class="text-meta text-ink-soft">{hint}</p>
	{/if}
	{#if error}
		<p id="{id}-error" class="text-details text-error">{error}</p>
	{/if}
</div>
