/** laver spotify-link om til embed-link, null hvis det ikke er spotify */
export function toSpotifyEmbed(url: string): string | null {
	const match = url.match(
		/^https:\/\/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(playlist|album|track|artist)\/([A-Za-z0-9]+)/
	);
	return match ? `https://open.spotify.com/embed/${match[1]}/${match[2]}` : null;
}
