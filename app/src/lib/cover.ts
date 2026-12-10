// regler for ordene spin words
// samme regler som i cms, men koden tjekker dem også
export const COVER_WORDS = { max: 6, maxLength: 14 } as const;

/** rydder op i ordene fra cms */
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
