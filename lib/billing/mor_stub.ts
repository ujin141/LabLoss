export function createMorStubCheckoutUrl(input: {
  appUrl: string;
  userId: string;
  priceId: string;
  abVariant: string;
}) {
  const params = new URLSearchParams({
    billing: 'mor_stub',
    uid: input.userId,
    priceId: input.priceId,
    ab: input.abVariant,
  });
  return `${input.appUrl}/dashboard?${params.toString()}`;
}

export function createMorStubPortalUrl(input: { appUrl: string; userId: string }) {
  const params = new URLSearchParams({
    billing: 'mor_stub',
    portal: '1',
    uid: input.userId,
  });
  return `${input.appUrl}/settings?${params.toString()}`;
}

