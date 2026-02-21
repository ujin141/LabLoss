export type BillingProviderKind = 'stripe' | 'mor_stub';

export function getBillingProviderKind(): BillingProviderKind {
  return process.env.BILLING_PROVIDER === 'mor_stub' ? 'mor_stub' : 'stripe';
}

export function isMorStubProvider() {
  return getBillingProviderKind() === 'mor_stub';
}

