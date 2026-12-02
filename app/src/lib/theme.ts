export const themeColors = {
	pink: 'var(--color-pink)',
	butter: 'var(--color-butter)',
	sky: 'var(--color-sky)',
	sage: 'var(--color-sage)'
} as const;

export type ThemeColor = keyof typeof themeColors;
