/**
 * Almindeligt Spotify-delingslink → adressen til Spotifys afspiller (embed).
 * 'https://open.spotify.com/playlist/37i9…?si=abc' → 'https://open.spotify.com/embed/playlist/37i9…'
 * Giver null, hvis linket ikke er en playliste, et album, et nummer eller en kunstner på Spotify.
 */
export function toSpotifyEmbed(url: string): string | null {
	const match = url.match(
		/^https:\/\/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(playlist|album|track|artist)\/([A-Za-z0-9]+)/
	);
	return match ? `https://open.spotify.com/embed/${match[1]}/${match[2]}` : null;
}
