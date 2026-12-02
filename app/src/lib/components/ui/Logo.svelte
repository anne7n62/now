<script lang="ts">
	import { resolve } from '$app/paths';
	import LogoMark from '#lib/components/ui/LogoMark.svelte';
</script>

<a href={resolve('/')} class="block shrink-0" aria-label="NOW Aarhus – til forsiden">
	<LogoMark class="h-10 w-auto md:h-[54px]" />
</a>
