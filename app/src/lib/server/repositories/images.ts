import { DIRECTUS_URL } from '$app/env/private';
import type { ImageBlock } from '#lib/types.js';

/** fil fra d9 med alt-tekst, copyright og mål */
export type ImageJson = {
	file: string;
	alt: string | null;
	copyright: string | null;
	width: number | null;
	height: number | null;
} | null;

/** sql til at hente et billede ud fra et fil-id */
export const imageJson = (column: string) => `(
	SELECT json_build_object('file', f.id, 'alt', f.alt, 'copyright', f.copyright, 'width', f.width, 'height', f.height)
	  FROM directus_files f
	 WHERE f.id = ${column}
)`;

/** d9 laver billedet om til webp */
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
