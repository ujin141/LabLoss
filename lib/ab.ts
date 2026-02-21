import { cookies } from 'next/headers';

export type AbVariant = 'A' | 'B';
export type AbSelectionMode = 'winner_locked' | 'explore';

export const AB_COOKIE_KEY = 'labloss_ab_variant';
export const AB_MODE_COOKIE_KEY = 'labloss_ab_mode';

export function getAbVariantFromCookie(raw?: string | null): AbVariant {
  return raw === 'B' ? 'B' : 'A';
}

export function getServerAbVariant(): AbVariant {
  const raw = cookies().get(AB_COOKIE_KEY)?.value;
  return getAbVariantFromCookie(raw);
}

export function pickVariantByMab(input: {
  startsA: number;
  startsB: number;
  completesA: number;
  completesB: number;
}): { variant: AbVariant; mode: AbSelectionMode; rates: { a: number; b: number } } {
  const { startsA, startsB, completesA, completesB } = input;

  // Beta(1,1) smoothing to avoid overfitting on tiny sample.
  const rateA = (completesA + 1) / (startsA + 2);
  const rateB = (completesB + 1) / (startsB + 2);
  const totalStarts = startsA + startsB;
  const diff = Math.abs(rateA - rateB);

  if (totalStarts >= 40 && diff >= 0.03) {
    return {
      variant: rateA >= rateB ? 'A' : 'B',
      mode: 'winner_locked',
      rates: { a: rateA, b: rateB },
    };
  }

  // During exploration, keep traffic balanced but biased toward higher expected value.
  const sum = rateA + rateB;
  const pA = sum > 0 ? rateA / sum : 0.5;
  const variant = Math.random() < pA ? 'A' : 'B';
  return {
    variant,
    mode: 'explore',
    rates: { a: rateA, b: rateB },
  };
}
