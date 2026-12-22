import { MEMBERSHIP_TIERS } from '../data/northPointData';

export type PaymentOption = 'down_payment_50' | 'full_payment';
export type PaymentMethod = 'gcash' | 'maya' | 'bank_transfer' | 'cash';

export const PAYMENT_OPTION_LABELS: Record<PaymentOption, string> = {
  down_payment_50: '50% Down Payment',
  full_payment: 'Full Payment (100%)',
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  gcash: 'GCash',
  maya: 'Maya',
  bank_transfer: 'Bank Transfer',
  cash: 'Cash on Arrival / Pickup',
};

export function calculatePaymentAmounts(
  totalPhp: number,
  option: PaymentOption
): {
  totalPhp: number;
  amountDueNowPhp: number;
  remainingBalancePhp: number;
} {
  const safeTotal = Math.max(0, Math.round(totalPhp));
  if (option === 'down_payment_50') {
    const downPayment = Math.round(safeTotal * 0.5);
    return {
      totalPhp: safeTotal,
      amountDueNowPhp: downPayment,
      remainingBalancePhp: safeTotal - downPayment,
    };
  }
  return {
    totalPhp: safeTotal,
    amountDueNowPhp: safeTotal,
    remainingBalancePhp: 0,
  };
}

export function getInterestPricePhp(
  interest: string,
  billingLabel: string
): number {
  if (interest === 'Facility Tour Only') return 0;
  if (interest === 'Single-Day Pass') return 50;
  if (interest === 'Per Visit (Member)') return 100;
  if (interest === 'Sauna & Shower (Member)') return 150;
  if (interest === 'Sauna 1-Week Pass') return 750;
  if (interest === 'Massage Chair (15 min)') return 50;
  if (interest === 'Massage Chair (30 min)') return 100;
  if (interest === 'Northpoint T-Shirt') return 450;

  const tier = MEMBERSHIP_TIERS.find((t) => t.name === interest);
  if (!tier) return 0;
  const isAnnual = billingLabel.toLowerCase().includes('annual');
  return isAnnual ? tier.annualPrice : tier.monthlyPrice;
}
