import { DIRECTUS_URL } from '$app/env/private';
import type { ImageBlock } from '#lib/types.js';

/** Et billede fra samlingen "images" (alt + copyright) med filens mål, som JSON fra databasen */
export type ImageJson = {
	file: string;
	alt: string | null;
	copyright: string | null;
	width: number | null;
	height: number | null;
} | null;

/**
 * SQL, der slår et billede op ud fra en kolonne med et id fra "images", fx imageJson('e.image').
 * Kolonnenavnet står altid fast i koden og kommer aldrig fra brugeren.
 */
export const imageJson = (column: string) => `(
	SELECT json_build_object('file', f.id, 'alt', i.alt, 'copyright', i.copyright, 'width', f.width, 'height', f.height)
	  FROM images i
	  JOIN directus_files f ON f.id = i.file
	 WHERE i.id = ${column}
)`;

/** Directus skalerer og konverterer billedet til WebP i den ønskede bredde */
export function toImage(image: ImageJson, width = 900): ImageBlock | null {
	if (!image) return null;
	return {
		src: `${DIRECTUS_URL}/assets/${image.file}?width=${width}&format=webp`,
		alt: image.alt ?? '',
		copyright: image.copyright,
		width: image.width ?? 1750,
		height: image.height ?? 1250
	};
}
