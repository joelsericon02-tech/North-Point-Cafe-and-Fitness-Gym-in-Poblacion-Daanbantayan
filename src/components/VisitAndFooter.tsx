import { useEffect, useState } from 'react';
import { signInWithPopup } from 'firebase/auth';
import { Check, MapPin, Phone, Mail } from 'lucide-react';
import { HOURS } from '../data/northPointData';
import { createBooking } from '../lib/bookings';
import { auth, googleProvider } from '../lib/firebase';
import {
  calculatePaymentAmounts,
  getInterestPricePhp,
  PAYMENT_METHOD_LABELS,
  type PaymentMethod,
  type PaymentOption,
} from '../lib/payments';
import { PaymentSelector } from './PaymentSelector';
import { useAuthUser } from '../lib/useAuthUser';

interface VisitAndFooterProps {
  selectedPlan: string;
  selectedBilling: string;
  onOpenBookings: () => void;
  onOpenOwnerPortal: () => void;
}

export function VisitAndFooter({
  selectedPlan,
  selectedBilling,
  onOpenBookings,
  onOpenOwnerPortal,
}: VisitAndFooterProps) {
  const { user } = useAuthUser();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [interest, setInterest] = useState(selectedPlan || 'All-Access Club');
  const [visitTime, setVisitTime] = useState('Monday – Friday (9:00 AM – 10:25 AM)');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<{ fullName?: string; email?: string; submit?: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [paymentOption, setPaymentOption] = useState<PaymentOption>('down_payment_50');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('gcash');
  const [paymentReference, setPaymentReference] = useState('');

  const purchasePricePhp = getInterestPricePhp(interest, selectedBilling);
  const paymentAmounts = calculatePaymentAmounts(purchasePricePhp, paymentOption);

  useEffect(() => {
    if (user) {
      if (!fullName && user.displayName) setFullName(user.displayName);
      if (!email && user.email) setEmail(user.email);
    }
  }, [user]);

  useEffect(() => {
    if (selectedPlan) {
      setInterest(selectedPlan);
      setSubmitted(false);
    }
  }, [selectedPlan, selectedBilling]);

  const handleSignInToBook = async () => {
    setErrors((prev) => ({ ...prev, submit: undefined }));
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        submit:
          err instanceof Error
            ? err.message
            : 'Unable to sign in with Google. Please try again.',
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { fullName?: string; email?: string; submit?: string } = {};

    if (!user) {
      nextErrors.submit = 'Please log in with Google first to submit your booking.';
      setErrors(nextErrors);
      return;
    }

    if (!fullName.trim()) {
      nextErrors.fullName = 'Please enter your full name.';
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const detailParts = [
        selectedBilling ? `Billing: ${selectedBilling}` : '',
        `Preferred window: ${visitTime}`,
        purchasePricePhp > 0 ? `Payment: ${PAYMENT_METHOD_LABELS[paymentMethod]}` : '',
        notes.trim() ? `Notes: ${notes.trim()}` : '',
      ].filter(Boolean);

      await createBooking({
        type: 'tour',
        customerName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        summary: `${interest} · ${visitTime}`,
        details: detailParts.join(' | '),
        totalPhp: purchasePricePhp > 0 ? paymentAmounts.totalPhp : undefined,
        paymentOption: purchasePricePhp > 0 ? paymentOption : undefined,
        paymentMethod: purchasePricePhp > 0 ? paymentMethod : undefined,
        downPaymentPhp: purchasePricePhp > 0 ? paymentAmounts.amountDueNowPhp : undefined,
        remainingBalancePhp: purchasePricePhp > 0 ? paymentAmounts.remainingBalancePhp : undefined,
        paymentReference:
          purchasePricePhp > 0 && paymentMethod !== 'cash'
            ? paymentReference
            : undefined,
      });
      setSubmitted(true);
      setPaymentReference('');
    } catch {
      setErrors({
        submit: 'Could not save your booking right now. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section id="visit" className="w-full border-t border-[#1A263A] bg-[#070C16] text-white">
        <div className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 sm:py-24">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            {/* Left: Location & Hours */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-10">
              <div>
                <p className="text-xs font-semibold tracking-[0.06em] uppercase text-[#3B93FF]">
                  Visit North Point
                </p>
                <h2
                  className="font-display mt-2 text-4xl sm:text-5xl font-bold leading-[1.02] tracking-tight text-white"
                  style={{ textWrap: 'balance' }}
                >
                  Walk In for Coffee. Stay for a Tour.
                </h2>
                <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#A8B6C8]">
                  Every tour includes a complimentary coffee or protein shake. Free 2-hour garage parking sits directly behind the courtyard.
                </p>

                <div className="mt-8 space-y-4 text-sm text-white">
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#3B93FF]" />
                    <div>
                      <p className="font-medium">Poblacion Daanbantayan</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="h-4 w-4 shrink-0 text-[#3B93FF]" />
                    <span className="tabular-nums">+63 917 555 0194</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Mail className="h-4 w-4 shrink-0 text-[#3B93FF]" />
                    <span>hello@northpointclub.com</span>
                  </div>
                </div>
              </div>

              <div className="border-t border-[#1A263A] pt-6">
                <h3 className="text-xs font-semibold uppercase tracking-[0.06em] text-[#6FA8FF]">
                  Opening Hours
                </h3>
                <dl className="mt-4 divide-y divide-[#1A263A] text-sm">
                  {HOURS.map((entry) => (
                    <div key={`${entry.label}-${entry.days}`} className="flex justify-between gap-4 py-2.5">
                      <div>
                        <dt className="font-medium text-white">{entry.label}</dt>
                        <dd className="text-xs text-[#A8B6C8]">{entry.days}</dd>
                      </div>
                      <dd className="shrink-0 font-medium text-white tabular-nums">
                        {entry.time}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            {/* Right: Validated Tour / Membership Form */}
            <div className="lg:col-span-7">
              <div className="rounded-sm border border-[#1A263A] bg-[#0B121F] p-6 sm:p-10">
                {submitted ? (
                  <div className="py-10">
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-sm bg-[#1D6FE2] text-white">
                      <Check className="h-5 w-5" />
                    </div>
                    <h3 className="font-display mt-5 text-3xl font-bold tracking-tight text-white">
                      Tour Request Received
                    </h3>
                    <p className="mt-3 max-w-lg text-sm sm:text-base leading-relaxed text-[#A8B6C8]">
                      Thanks, {fullName}. Our front desk team will confirm your {interest} inquiry ({visitTime}) via {email} within one business day—and have a coffee ready on arrival.
                    </p>
                    {purchasePricePhp > 0 && (
                      <p className="mt-3 max-w-lg rounded-sm border border-[#3B93FF]/40 bg-[#0E2240] px-4 py-2.5 text-xs font-medium text-[#DCE9FF] tabular-nums">
                        {paymentOption === 'down_payment_50'
                          ? `50% down payment: ₱${paymentAmounts.amountDueNowPhp.toLocaleString('en-PH')} (${PAYMENT_METHOD_LABELS[paymentMethod]}) · Remaining balance: ₱${paymentAmounts.remainingBalancePhp.toLocaleString('en-PH')} on arrival.`
                          : `Full payment: ₱${paymentAmounts.totalPhp.toLocaleString('en-PH')} (${PAYMENT_METHOD_LABELS[paymentMethod]}).`}
                      </p>
                    )}
                    <div className="mt-7 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={onOpenBookings}
                        className="rounded-sm bg-[#1D6FE2] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#175AB8] transition-colors cursor-pointer"
                      >
                        {user ? 'View My Booking Status' : 'Log In to Track Bookings'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSubmitted(false);
                          setPhone('');
                          setNotes('');
                        }}
                        className="rounded-sm border border-[#3B93FF] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1D6FE2] hover:border-[#1D6FE2] transition-colors cursor-pointer"
                      >
                        Submit Another Request
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-5">
                    <div className="border-b border-[#1A263A] pb-4">
                      <h3 className="font-display text-3xl font-bold tracking-tight text-white">
                        Book a Tour or Request Membership
                      </h3>
                      {selectedBilling && (
                        <p className="mt-1 text-xs text-[#6FA8FF] font-medium">
                          Pre-selected: {interest} · {selectedBilling}
                        </p>
                      )}
                      <p className="mt-1.5 text-xs text-[#A8B6C8]">
                        {user ? (
                          <span>
                            Signed in as {user.email}. This request will appear in{' '}
                            <button
                              type="button"
                              onClick={onOpenBookings}
                              className="font-medium text-[#6FA8FF] underline cursor-pointer"
                            >
                              My Bookings
                            </button>{' '}
                            for live confirmation updates.
                          </span>
                        ) : (
                          <span>
                            Customer login is required to book so you can track confirmation updates.{' '}
                            <button
                              type="button"
                              onClick={onOpenBookings}
                              className="font-medium text-[#6FA8FF] underline cursor-pointer"
                            >
                              Open Customer Login
                            </button>
                            .
                          </span>
                        )}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="full-name" className="block text-xs font-medium text-white">
                          Full Name *
                        </label>
                        <input
                          id="full-name"
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => {
                            setFullName(e.target.value);
                            if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
                          }}
                          placeholder="Marco Reyes"
                          className="mt-1.5 w-full rounded-sm border border-[#1A263A] bg-[#070C16] px-3.5 py-2.5 text-sm text-white placeholder:text-[#6E819A] focus:border-[#3B93FF] focus:outline-none"
                        />
                        {errors.fullName && (
                          <p className="mt-1.5 text-xs text-[#F87171]">{errors.fullName}</p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="email" className="block text-xs font-medium text-white">
                          Email Address *
                        </label>
                        <input
                          id="email"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                          }}
                          placeholder="marco.reyes@example.com"
                          className="mt-1.5 w-full rounded-sm border border-[#1A263A] bg-[#070C16] px-3.5 py-2.5 text-sm text-white placeholder:text-[#6E819A] focus:border-[#3B93FF] focus:outline-none"
                        />
                        {errors.email && (
                          <p className="mt-1.5 text-xs text-[#F87171]">{errors.email}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="phone" className="block text-xs font-medium text-white">
                          Phone (Optional)
                        </label>
                        <input
                          id="phone"
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="0917 123 4567"
                          className="mt-1.5 w-full rounded-sm border border-[#1A263A] bg-[#070C16] px-3.5 py-2.5 text-sm text-white placeholder:text-[#6E819A] focus:border-[#3B93FF] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label htmlFor="interest" className="block text-xs font-medium text-white">
                          Interest
                        </label>
                        <select
                          id="interest"
                          value={interest}
                          onChange={(e) => setInterest(e.target.value)}
                          className="mt-1.5 w-full rounded-sm border border-[#1A263A] bg-[#070C16] px-3.5 py-2.5 text-sm text-white focus:border-[#3B93FF] focus:outline-none"
                        >
                          <option value="Open Floor">Open Floor Membership</option>
                          <option value="All-Access Club">All-Access Club</option>
                          <option value="Club + Coaching">Club + Coaching</option>
                          <option value="Per Visit (Member)">Per Visit (Member · ₱100)</option>
                          <option value="Sauna & Shower (Member)">Sauna &amp; Shower (Member · ₱150)</option>
                          <option value="Sauna 1-Week Pass">Sauna 1-Week Pass (₱750)</option>
                          <option value="Massage Chair (15 min)">Massage Chair · 15 min (₱50)</option>
                          <option value="Massage Chair (30 min)">Massage Chair · 30 min (₱100)</option>
                          <option value="Northpoint T-Shirt">Northpoint T-Shirt + 3 Day Passes (₱450)</option>
                          <option value="Single-Day Pass">Single-Day Pass</option>
                          <option value="Facility Tour Only">Facility Tour Only</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="visit-time" className="block text-xs font-medium text-white">
                        Preferred Tour Window
                      </label>
                      <select
                        id="visit-time"
                        value={visitTime}
                        onChange={(e) => setVisitTime(e.target.value)}
                        className="mt-1.5 w-full rounded-sm border border-[#1A263A] bg-[#070C16] px-3.5 py-2.5 text-sm text-white focus:border-[#3B93FF] focus:outline-none"
                      >
                        <option>Monday – Friday (9:00 AM – 10:25 AM)</option>
                        <option>Monday – Friday (10:40 AM – 12:00 PM)</option>
                        <option>Monday – Friday (1:00 PM – 2:00 PM)</option>
                        <option>Monday – Friday (2:20 PM – 4:20 PM)</option>
                        <option>Monday – Friday (4:30 PM – 6:20 PM)</option>
                        <option>Monday – Friday (6:30 PM – 8:30 PM)</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="notes" className="block text-xs font-medium text-white">
                        Training Goals or Questions
                      </label>
                      <textarea
                        id="notes"
                        rows={3}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Tell us about your current training routine or if you'd like to try a class during your visit."
                        className="mt-1.5 w-full rounded-sm border border-[#1A263A] bg-[#070C16] px-3.5 py-2.5 text-sm text-white placeholder:text-[#6E819A] focus:border-[#3B93FF] focus:outline-none"
                      />
                    </div>

                    <PaymentSelector
                      totalPhp={purchasePricePhp}
                      paymentOption={paymentOption}
                      onPaymentOptionChange={setPaymentOption}
                      paymentMethod={paymentMethod}
                      onPaymentMethodChange={setPaymentMethod}
                      paymentReference={paymentReference}
                      onPaymentReferenceChange={setPaymentReference}
                      idPrefix="visit"
                      balanceNote="Pay on arrival"
                      variant="dark"
                    />

                    {errors.submit && (
                      <p className="text-xs text-[#F87171]">{errors.submit}</p>
                    )}

                    {user ? (
                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full rounded-sm bg-[#1D6FE2] px-5 py-3.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#175AB8] cursor-pointer disabled:opacity-60"
                      >
                        {submitting ? 'Saving Booking...' : 'Schedule My Tour'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void handleSignInToBook()}
                        className="w-full rounded-sm bg-[#1D6FE2] px-5 py-3.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#175AB8] cursor-pointer"
                      >
                        Log In with Google to Book
                      </button>
                    )}
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-[#DCDBD4] bg-[#EFEFEA]">
        <div className="mx-auto flex max-w-[1280px] flex-col justify-between gap-8 px-5 py-12 sm:px-8 md:flex-row md:items-center">
          <div>
            <p className="font-classic inline-block text-xl sm:text-2xl font-semibold tracking-[0.14em] uppercase border-y border-current/25 py-0.5 text-[#171B1A]">
              North Point
            </p>
            <p className="mt-1 text-xs text-[#525B58]">
              Cafe and Fitness Gym · Poblacion Daanbantayan
            </p>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#525B58]">
            <a href="#spaces" className="hover:text-[#171B1A] transition-colors">Training</a>
            <a href="#cafe" className="hover:text-[#171B1A] transition-colors">Cafe Menu</a>
            <a href="#schedule" className="hover:text-[#171B1A] transition-colors">Schedule</a>
            <a href="#membership" className="hover:text-[#171B1A] transition-colors">Membership</a>
            <a href="#visit" className="hover:text-[#171B1A] transition-colors">Visit</a>
            <button
              type="button"
              onClick={onOpenBookings}
              className="hover:text-[#171B1A] transition-colors cursor-pointer"
            >
              Customer Login
            </button>
            <button
              type="button"
              onClick={onOpenOwnerPortal}
              className="hover:text-[#171B1A] transition-colors cursor-pointer"
            >
              Owner Login
            </button>
          </nav>

          <p className="text-xs text-[#525B58]">
            &copy; {new Date().getFullYear()} North Point Cafe and Fitness Gym
          </p>
        </div>
      </footer>
    </>
  );
}
