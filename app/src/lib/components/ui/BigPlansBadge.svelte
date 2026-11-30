<!--
	"[BIG] PLANS"-mærket under overskriften: en stiplet billetstub med hak oppe og nede.
	Fast størrelse, så formen tegnes direkte som SVG.
-->
<script lang="ts">
	const w = 325;
	const h = 93;
	const r = 36; // hjørneradius
	const c = 160; // hakkenes placering (mellem BIG og PLANS)
	const n = 12; // hakkenes radius

	const path = [
		`M${1 + r} 1H${c - n}`,
		`A${n} ${n} 0 0 0 ${c + n} 1`,
		`H${w - r}A${r} ${r} 0 0 1 ${w} ${1 + r}`,
		`V${h - r}A${r} ${r} 0 0 1 ${w - r} ${h}`,
		`H${c + n}A${n} ${n} 0 0 0 ${c - n} ${h}`,
		`H${1 + r}A${r} ${r} 0 0 1 1 ${h - r}`,
		`V${1 + r}A${r} ${r} 0 0 1 ${1 + r} 1Z`
	].join('');
</script>

<span class="relative inline-flex h-[94px] w-[326px] max-w-full items-center">
	<svg
		class="absolute inset-0 size-full text-ink"
		viewBox="0 0 326 94"
		fill="none"
		aria-hidden="true"
	>
		<path d={path} stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 4" />
	</svg>
	<span class="relative flex w-full items-center">
		<span class="w-[160px] text-center font-serif text-[64px] leading-none font-normal tracking-[-0.04em]">
			[BIG]
		</span>
		<span class="flex-1 text-center text-[22px] font-normal tracking-[0.12em] uppercase">plans</span>
	</span>
</span>
