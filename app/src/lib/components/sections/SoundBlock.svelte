<!--
	"Sound of the issue": udgavens playliste i en billet-ramme.
	Spotifys afspiller sætter cookies, så den indlæses først, når læseren selv klikker.
	Indtil da vises en knap og et almindeligt link til Spotify.
-->
<script lang="ts">
	import { ArrowUpRight, Play } from '@lucide/svelte';
	import TicketFrame from '#lib/components/ui/TicketFrame.svelte';
	import { toSpotifyEmbed } from '#lib/utils/spotify.js';
	import type { Playlist } from '#lib/types.js';

	let { playlist }: { playlist: Playlist } = $props();

	const embed = $derived(toSpotifyEmbed(playlist.url));
	const picks = $derived(playlist.picks.slice(0, 3));
	let loaded = $state(false);
</script>

<section aria-labelledby="sound-heading" class="px-(--gutter) py-16 lg:py-24">
	<div class="container-content flex flex-col gap-10">
		<h2 id="sound-heading" class="text-h2">
			Sound of <span class="font-serif font-normal">the issue</span>
		</h2>

		<TicketFrame fill="var(--color-sage)">
			<div
				class="grid gap-10 p-8 md:p-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-14 lg:p-16"
			>
				<div class="flex flex-col gap-6">
					<p class="text-h3-accent">{playlist.title}</p>
					{#if playlist.curator}
						<p class="text-button">Picked by {playlist.curator}</p>
					{/if}
					{#if picks.length}
						<ol class="flex flex-col gap-4">
							{#each picks as pick, i (i)}
								<li class="grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-4">
									<span aria-hidden="true" class="font-serif text-[26px] leading-none">
										({i + 1})
									</span>
									<span class="text-base md:text-lg">{pick}</span>
								</li>
							{/each}
						</ol>
					{/if}
				</div>

				<div class="flex flex-col items-start gap-4">
					{#if embed && loaded}
						<iframe
							src="{embed}?utm_source=generator"
							title="Spotify playlist: {playlist.title}"
							height="352"
							loading="lazy"
							allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
							class="block h-[352px] w-full rounded-xl border-0"
						></iframe>
					{:else if embed}
						<div
							class="flex h-[352px] w-full flex-col items-center justify-center gap-5 rounded-xl bg-ink p-8 text-center text-white"
						>
							<p class="text-h3-accent">Listen while you read</p>
							<button
								type="button"
								onclick={() => (loaded = true)}
								class="inline-flex cursor-pointer items-center gap-2 rounded-full bg-white px-6 py-3 text-button text-ink transition-colors hover:bg-pink"
							>
								<Play size={16} aria-hidden="true" class="fill-current" />
								Load the Spotify player
							</button>
							<p class="max-w-xs text-meta text-white/80">
								The player comes from Spotify, which may set cookies when it loads.
							</p>
						</div>
					{/if}

					<a
						href={playlist.url}
						target="_blank"
						rel="noopener noreferrer"
						class="inline-flex items-center gap-1.5 text-button underline-offset-4 hover:underline"
					>
						Open in Spotify
						<ArrowUpRight size={16} aria-hidden="true" />
						<span class="sr-only">(opens in a new tab)</span>
					</a>
				</div>
			</div>
		</TicketFrame>
	</div>
</section>
