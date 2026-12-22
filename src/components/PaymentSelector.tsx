import { Wallet } from 'lucide-react';
import {
  calculatePaymentAmounts,
  PAYMENT_METHOD_LABELS,
  type PaymentMethod,
  type PaymentOption,
} from '../lib/payments';

interface PaymentSelectorProps {
  totalPhp: number;
  paymentOption: PaymentOption;
  onPaymentOptionChange: (next: PaymentOption) => void;
  paymentMethod: PaymentMethod;
  onPaymentMethodChange: (next: PaymentMethod) => void;
  paymentReference: string;
  onPaymentReferenceChange: (next: string) => void;
  idPrefix: string;
  balanceNote?: string;
  variant?: 'light' | 'dark';
}

const METHODS: PaymentMethod[] = ['gcash', 'maya', 'bank_transfer', 'cash'];

export function PaymentSelector({
  totalPhp,
  paymentOption,
  onPaymentOptionChange,
  paymentMethod,
  onPaymentMethodChange,
  paymentReference,
  onPaymentReferenceChange,
  idPrefix,
  balanceNote = 'Pay on arrival / pickup',
  variant = 'light',
}: PaymentSelectorProps) {
  if (totalPhp <= 0) return null;

  const { amountDueNowPhp, remainingBalancePhp } = calculatePaymentAmounts(
    totalPhp,
    paymentOption
  );
  const needsReference = paymentMethod !== 'cash';
  const isDark = variant === 'dark';

  return (
    <div
      className={`space-y-4 rounded-sm border p-4 ${
        isDark
          ? 'border-[#1A263A] bg-[#070C16]'
          : 'border-[#DCDBD4] bg-[#F6F6F3]'
      }`}
    >
      <div
        className={`flex items-center gap-2 border-b pb-2.5 ${
          isDark ? 'border-[#1A263A]' : 'border-[#E0DFD8]'
        }`}
      >
        <Wallet
          className={`h-4 w-4 shrink-0 ${isDark ? 'text-[#3B93FF]' : 'text-[#1E4D3B]'}`}
        />
        <h4
          className={`text-xs font-semibold uppercase tracking-[0.06em] ${
            isDark ? 'text-white' : 'text-[#171B1A]'
          }`}
        >
          Payment Option &amp; 50% Down Payment
        </h4>
      </div>

      {/* 50% Down Payment vs Full Payment */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => onPaymentOptionChange('down_payment_50')}
          className={`rounded-sm border px-3 py-2.5 text-left transition-colors cursor-pointer ${
            paymentOption === 'down_payment_50'
              ? isDark
                ? 'border-[#3B93FF] bg-[#0E2240] text-white'
                : 'border-[#1E4D3B] bg-[#EAF2EE] text-[#143729]'
              : isDark
                ? 'border-[#1A263A] bg-[#0B121F] text-[#A8B6C8] hover:border-[#3B93FF]'
                : 'border-[#CFCFC7] bg-white text-[#525B58] hover:border-[#1E4D3B]'
          }`}
        >
          <p className="text-xs font-semibold">50% Down Payment</p>
          <p className="mt-0.5 text-xs tabular-nums">
            ₱{Math.round(totalPhp * 0.5).toLocaleString('en-PH')} now
          </p>
        </button>

        <button
          type="button"
          onClick={() => onPaymentOptionChange('full_payment')}
          className={`rounded-sm border px-3 py-2.5 text-left transition-colors cursor-pointer ${
            paymentOption === 'full_payment'
              ? isDark
                ? 'border-[#3B93FF] bg-[#0E2240] text-white'
                : 'border-[#1E4D3B] bg-[#EAF2EE] text-[#143729]'
              : isDark
                ? 'border-[#1A263A] bg-[#0B121F] text-[#A8B6C8] hover:border-[#3B93FF]'
                : 'border-[#CFCFC7] bg-white text-[#525B58] hover:border-[#1E4D3B]'
          }`}
        >
          <p className="text-xs font-semibold">Full Payment (100%)</p>
          <p className="mt-0.5 text-xs tabular-nums">
            ₱{totalPhp.toLocaleString('en-PH')} now
          </p>
        </button>
      </div>

      {/* Payment Method */}
      <div>
        <label
          htmlFor={`${idPrefix}-payment-method`}
          className={`block text-xs font-medium ${isDark ? 'text-white' : 'text-[#171B1A]'}`}
        >
          Payment Method
        </label>
        <select
          id={`${idPrefix}-payment-method`}
          value={paymentMethod}
          onChange={(e) => onPaymentMethodChange(e.target.value as PaymentMethod)}
          className={`mt-1.5 w-full rounded-sm border px-3 py-2 text-sm focus:outline-none ${
            isDark
              ? 'border-[#1A263A] bg-[#0B121F] text-white focus:border-[#3B93FF]'
              : 'border-[#CFCFC7] bg-white text-[#171B1A] focus:border-[#1E4D3B]'
          }`}
        >
          {METHODS.map((m) => (
            <option key={m} value={m}>
              {PAYMENT_METHOD_LABELS[m]}
            </option>
          ))}
        </select>
      </div>

      {needsReference && (
        <div>
          <label
            htmlFor={`${idPrefix}-payment-ref`}
            className={`block text-xs font-medium ${isDark ? 'text-white' : 'text-[#171B1A]'}`}
          >
            Payment Reference No. (Optional)
          </label>
          <input
            id={`${idPrefix}-payment-ref`}
            type="text"
            maxLength={80}
            value={paymentReference}
            onChange={(e) => onPaymentReferenceChange(e.target.value)}
            placeholder={`Enter ${PAYMENT_METHOD_LABELS[paymentMethod]} ref # after sending`}
            className={`mt-1.5 w-full rounded-sm border px-3 py-2 text-sm focus:outline-none ${
              isDark
                ? 'border-[#1A263A] bg-[#0B121F] text-white placeholder:text-[#6E819A] focus:border-[#3B93FF]'
                : 'border-[#CFCFC7] bg-white text-[#171B1A] placeholder:text-[#7D8582] focus:border-[#1E4D3B]'
            }`}
          />
        </div>
      )}

      {/* Price Breakdown */}
      <dl
        className={`space-y-1.5 border-t pt-3 text-xs ${
          isDark ? 'border-[#1A263A]' : 'border-[#E0DFD8]'
        }`}
      >
        <div className={`flex justify-between ${isDark ? 'text-[#A8B6C8]' : 'text-[#525B58]'}`}>
          <dt>Purchased Price</dt>
          <dd className={`font-medium tabular-nums ${isDark ? 'text-white' : 'text-[#171B1A]'}`}>
            ₱{totalPhp.toLocaleString('en-PH')}
          </dd>
        </div>
        <div
          className={`flex justify-between font-semibold ${
            isDark ? 'text-[#6FA8FF]' : 'text-[#1E4D3B]'
          }`}
        >
          <dt>
            {paymentOption === 'down_payment_50'
              ? '50% Down Payment Due'
              : 'Full Payment Due'}
          </dt>
          <dd className="tabular-nums">
            ₱{amountDueNowPhp.toLocaleString('en-PH')}
          </dd>
        </div>
        {remainingBalancePhp > 0 && (
          <div className={`flex justify-between ${isDark ? 'text-[#A8B6C8]' : 'text-[#525B58]'}`}>
            <dt>Remaining Balance ({balanceNote})</dt>
            <dd className={`font-medium tabular-nums ${isDark ? 'text-white' : 'text-[#171B1A]'}`}>
              ₱{remainingBalancePhp.toLocaleString('en-PH')}
            </dd>
          </div>
        )}
      </dl>
    </div>
  );
}
