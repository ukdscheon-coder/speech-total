export const colors = {
  bg: '#0B1020',
  surface: '#141B2E',
  surface2: '#1C2540',
  border: '#2A3456',
  text: '#F4F6FB',
  sub: '#A6B0CF',
  faint: '#6B7598',
  accent: '#8B5CF6',
  accent2: '#22D3EE',
  good: '#34D399',
  warn: '#FBBF24',
  bad: '#F87171',
};

export const radius = { sm: 10, md: 16, lg: 24, pill: 999 };
export const space = (n: number) => n * 4;

export function scoreColor(score: number) {
  if (score >= 80) return colors.good;
  if (score >= 60) return colors.warn;
  return colors.bad;
}
