<script lang="ts">
	import { Check, Link } from '@lucide/svelte';
	import PillButton from '#lib/components/ui/PillButton.svelte';

	let { label = 'Copy event link' }: { label?: string } = $props();

	let copied = $state(false);
	let timer: ReturnType<typeof setTimeout>;

	async function copy() {
		try {
			await navigator.clipboard.writeText(window.location.href);
			copied = true;
			clearTimeout(timer);
			timer = setTimeout(() => (copied = false), 2000);
		} catch {
			window.prompt('Copy this link:', window.location.href);
		}
	}
</script>

<PillButton onclick={copy}>
	{#if copied}
		<Check size={14} aria-hidden="true" />
		Copied
	{:else}
		<Link size={14} aria-hidden="true" />
		{label}
	{/if}
</PillButton>
<span class="sr-only" aria-live="polite">{copied ? 'Link copied to clipboard' : ''}</span>
