<!--
	Label, hjælpetekst og fejlbesked omkring et formularfelt.
	Feltet selv kommer som snippet og får id, aria-describedby og aria-invalid med,
	så skærmlæsere læser label, hjælpetekst og fejl op sammen med feltet.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	type FieldProps = { id: string; 'aria-describedby': string | undefined; 'aria-invalid': boolean };

	let {
		id,
		label,
		hint,
		error,
		required = false,
		class: className = '',
		children
	}: {
		id: string;
		label: string;
		hint?: string;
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
	{#if hint}
		<p id="{id}-hint" class="text-meta text-ink-soft">{hint}</p>
	{/if}
	{@render children({ id, 'aria-describedby': describedby, 'aria-invalid': !!error })}
	{#if error}
		<p id="{id}-error" class="text-details text-error">{error}</p>
	{/if}
</div>
