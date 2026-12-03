<!--
	Ord der snurrer som en enarmet tyveknægt og lander på et nyt ord.
	Kører én runde, når siden åbner (hvert ord én gang, så tilbage til base-ordet), og står så stille.
	Med musen over ordet snurrer det igen. Skærmlæsere hører kun base-ordet.
-->
<script lang="ts">
	import { tick } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';

	let { words, base = 'moment' }: { words: string[]; base?: string } = $props();

	// Starter på base-ordet; derefter styrer spinTo, hvad der står i strimlen
	// svelte-ignore state_referenced_locally
	let strip = $state<string[]>([base]);
	let index = $state(0);
	let animate = $state(false);
	let column: HTMLElement | undefined = $state();
	let autoplaying = false;
	let backToBase: ReturnType<typeof setTimeout> | undefined;

	const all = $derived([base, ...words]);

	function shuffle<T>(list: T[]): T[] {
		return [...list].sort(() => Math.random() - 0.5);
	}

	async function spinTo(target: string) {
		const current = strip[index];
		const filler = shuffle(all.filter((word) => word !== target && word !== current)).slice(0, 4);

		// Start fra det ord, der står nu, uden animation …
		animate = false;
		strip = [current, ...filler, target];
		index = 0;
		await tick();
		column?.getBoundingClientRect();

		// … og rul så ned til målet
		animate = true;
		index = strip.length - 1;
	}

	$effect(() => {
		if (prefersReducedMotion.current || words.length === 0) return;

		autoplaying = true;
		const sequence = [...words, base];
		const timers = sequence.map((word, i) =>
			setTimeout(
				() => {
					spinTo(word);
					if (i === sequence.length - 1) autoplaying = false;
				},
				1800 + i * 2800
			)
		);
		return () => {
			timers.forEach(clearTimeout);
			clearTimeout(backToBase);
		};
	});

	function onHover() {
		if (autoplaying || prefersReducedMotion.current || words.length === 0) return;
		clearTimeout(backToBase);
		spinTo(shuffle(words.filter((word) => word !== strip[index]))[0] ?? base);
		backToBase = setTimeout(() => spinTo(base), 3500);
	}
</script>

<span class="sr-only">{base}</span>
<!-- svelte-ignore a11y_no_static_element_interactions -->
<span
	aria-hidden="true"
	class="relative inline-grid h-[1lh] overflow-hidden align-bottom"
	onpointerenter={onHover}
>
	<!-- Alle ord usynligt oven i hinanden: giver plads til det længste ord -->
	{#each all as word (word)}
		<span class="invisible col-start-1 row-start-1 whitespace-nowrap">{word}</span>
	{/each}

	<span
		bind:this={column}
		class={[
			'absolute inset-x-0 top-0 flex flex-col',
			animate && 'transition-transform duration-1400 ease-[cubic-bezier(.2,.9,.25,1.05)]'
		]}
		style:transform="translateY(calc({index} * -1lh))"
	>
		{#each strip as word, i (i)}
			<span class="h-[1lh] whitespace-nowrap">{word}</span>
		{/each}
	</span>
</span>
