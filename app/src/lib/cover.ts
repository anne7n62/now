// regler for ordene spin words
// Samme tal står i CMS-feltet "spin_words" (frontpage_cover), men koden håndhæver dem også,
// så et for langt ord aldrig kan få overskriften til at knække forkert.
export const COVER_WORDS = { max: 6, maxLength: 14 } as const;

/** Rydder op i ordene fra CMS'et: trimmer, fjerner tomme, for lange og dubletter, og tager højst 6 */
export function cleanCoverWords(words: unknown, base = 'moment'): string[] {
	if (!Array.isArray(words)) return [];

	const seen = new Set([base.toLowerCase()]);
	const result: string[] = [];
	for (const item of words) {
		const word = String((item as { word?: unknown })?.word ?? '').trim();
		const key = word.toLowerCase();
		if (!word || word.length > COVER_WORDS.maxLength || seen.has(key)) continue;
		seen.add(key);
		result.push(word);
		if (result.length === COVER_WORDS.max) break;
	}
	return result;
}
