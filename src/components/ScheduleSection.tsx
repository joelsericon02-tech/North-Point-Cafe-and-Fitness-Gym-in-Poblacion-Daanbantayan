import { useEffect, useState } from 'react';
import { signInWithPopup } from 'firebase/auth';
import { Check } from 'lucide-react';
import { CLASS_SCHEDULE, DAYS, type DayKey, type GymClass } from '../data/northPointData';
import { createBooking } from '../lib/bookings';
import { auth, googleProvider } from '../lib/firebase';
import {
  calculatePaymentAmounts,
  PAYMENT_METHOD_LABELS,
  type PaymentMethod,
  type PaymentOption,
} from '../lib/payments';
import { useAuthUser } from '../lib/useAuthUser';
import { PaymentSelector } from './PaymentSelector';

interface ScheduleSectionProps {
  onOpenBookings: () => void;
}

const STORAGE_KEY = 'north_point_reserved_classes';
const CLASS_SPOT_PRICE_PHP = 200;

export function ScheduleSection({ onOpenBookings }: ScheduleSectionProps) {
  const { user } = useAuthUser();
  const [selectedDay, setSelectedDay] = useState<DayKey>('Mon');
  const [reservedIds, setReservedIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [pendingClassId, setPendingClassId] = useState<string | null>(null);
  const [guestName, setGuestName] = useState('');
  const [guestContact, setGuestContact] = useState('');
  const [paymentOption, setPaymentOption] = useState<PaymentOption>('down_payment_50');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('gcash');
  const [paymentReference, setPaymentReference] = useState('');
  const [bookingError, setBookingError] = useState('');
  const [confirmationNote, setConfirmationNote] = useState('');
  const [submittingId, setSubmittingId] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      if (!guestName && user.displayName) setGuestName(user.displayName);
      if (!guestContact && user.email) setGuestContact(user.email);
    }
  }, [user]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(reservedIds));
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, [reservedIds]);

  const classesForDay = CLASS_SCHEDULE.filter((item) => item.day === selectedDay);

  const handleRowButtonClick = (gymClass: GymClass) => {
    setBookingError('');
    setConfirmationNote('');
    if (reservedIds.includes(gymClass.id)) {
      setReservedIds((prev) => prev.filter((existing) => existing !== gymClass.id));
      return;
    }
    setPendingClassId((curr) => (curr === gymClass.id ? null : gymClass.id));
  };

  const handleSignInToReserve = async () => {
    setBookingError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setBookingError(
        err instanceof Error
          ? err.message
          : 'Unable to sign in with Google. Please try again.'
      );
    }
  };

  const handleConfirmClass = async (e: React.FormEvent, gymClass: GymClass) => {
    e.preventDefault();
    if (!user) {
      setBookingError('Please log in with Google before reserving a class spot.');
      return;
    }
    if (!guestName.trim()) {
      setBookingError('Please enter your name to hold this spot.');
      return;
    }

    setBookingError('');
    setConfirmationNote('');
    setSubmittingId(gymClass.id);

    const contact = guestContact.trim();
    const looksLikeEmail = contact.includes('@');
    const amounts = calculatePaymentAmounts(CLASS_SPOT_PRICE_PHP, paymentOption);
    const trimmedRef = paymentReference.trim();

    try {
      await createBooking({
        type: 'class',
        customerName: guestName.trim(),
        email: looksLikeEmail ? contact : undefined,
        phone: !looksLikeEmail && contact ? contact : undefined,
        summary: `${gymClass.title} (${gymClass.day} · ${gymClass.time})`,
        details: `Coach: ${gymClass.coach} · ${gymClass.room} · ₱${CLASS_SPOT_PRICE_PHP}/spot · ${PAYMENT_METHOD_LABELS[paymentMethod]}`,
        totalPhp: amounts.totalPhp,
        paymentOption,
        paymentMethod,
        downPaymentPhp: amounts.amountDueNowPhp,
        remainingBalancePhp: amounts.remainingBalancePhp,
        paymentReference: paymentMethod !== 'cash' && trimmedRef ? trimmedRef : undefined,
      });
      setReservedIds((prev) =>
        prev.includes(gymClass.id) ? prev : [...prev, gymClass.id]
      );
      setConfirmationNote(
        `Spot saved for ${gymClass.title} (${gymClass.day} · ${gymClass.time}) — ₱${amounts.amountDueNowPhp.toLocaleString('en-PH')} ${
          paymentOption === 'down_payment_50' ? '50% down payment' : 'full payment'
        } via ${PAYMENT_METHOD_LABELS[paymentMethod]}${
          amounts.remainingBalancePhp > 0
            ? `, ₱${amounts.remainingBalancePhp.toLocaleString('en-PH')} balance due before class.`
            : '.'
        }`
      );
      setPendingClassId(null);
      setPaymentReference('');
    } catch {
      setBookingError('Could not save your reservation right now. Please try again.');
    } finally {
      setSubmittingId(null);
    }
  };

  return (
    <section id="schedule" className="w-full border-b border-[#1A263A] bg-[#050911] text-white">
      <div className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 sm:py-24">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold tracking-[0.06em] uppercase text-[#3B93FF]">
              Gym Schedule · Monday to Friday (9:00 AM – 12:00 PM · 1:00 PM – 9:00 PM)
            </p>
            <h2
              className="font-display mt-2 text-4xl sm:text-5xl font-bold leading-[1.02] tracking-tight text-white"
              style={{ textWrap: 'balance' }}
            >
              Small-Group Training, Coached Properly
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-[#A8B6C8]">
            Capped at 14 athletes per session for real coaching feedback. ₱{CLASS_SPOT_PRICE_PHP} per spot — tap any class to reserve with a 50% down payment or full payment.
          </p>
        </div>

        {/* Day Tabs */}
        <div className="mt-10 flex flex-col justify-between gap-4 border-b border-[#1A263A] pb-5 sm:flex-row sm:items-center">
          <div
            role="tablist"
            aria-label="Class schedule days"
            className="flex flex-wrap items-center gap-1 rounded-sm border border-[#1A263A] bg-[#0B121F] p-1"
          >
            {DAYS.map((day) => {
              const active = selectedDay === day;
              return (
                <button
                  key={day}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => {
                    setSelectedDay(day);
                    setPendingClassId(null);
                    setBookingError('');
                  }}
                  className={`rounded-sm px-3.5 py-2 text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#1D6FE2] text-white shadow-xs'
                      : 'text-[#A8B6C8] hover:text-white'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          {reservedIds.length > 0 && (
            <p className="text-xs text-[#A8B6C8] tabular-nums">
              {`${reservedIds.length} class${reservedIds.length === 1 ? '' : 'es'} held in your week`}
            </p>
          )}
        </div>

        {confirmationNote && (
          <div
            role="status"
            className="mt-4 flex flex-col justify-between gap-2 rounded-sm border border-[#3B93FF]/40 bg-[#0E2240] px-4 py-3 text-xs text-[#DCE9FF] sm:flex-row sm:items-center"
          >
            <span>{confirmationNote}</span>
            <button
              type="button"
              onClick={onOpenBookings}
              className="font-semibold text-[#6FA8FF] underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              View in My Bookings
            </button>
          </div>
        )}

        {/* Class Rows */}
        <div className="divide-y divide-[#1A263A] border-b border-[#1A263A]">
          {classesForDay.map((gymClass) => {
            const isReserved = reservedIds.includes(gymClass.id);
            const isPending = pendingClassId === gymClass.id;
            const adjustedSpots = Math.max(0, gymClass.spotsLeft - (isReserved ? 1 : 0));

            return (
              <div key={gymClass.id} className="py-5">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-center md:gap-6">
                  <div className="md:col-span-3">
                    <p className="font-display text-xl lg:text-[22px] font-bold tracking-tight text-white tabular-nums leading-none whitespace-nowrap">
                      {gymClass.time}
                    </p>
                  </div>

                  <div className="md:col-span-4">
                    <h3 className="text-base font-semibold text-white">{gymClass.title}</h3>
                    <p className="mt-1 text-xs text-[#A8B6C8]">
                      {gymClass.discipline} · {gymClass.room}
                    </p>
                  </div>

                  <div className="md:col-span-3">
                    <p className="text-sm font-medium text-white">{gymClass.coach}</p>
                    <p className="mt-0.5 text-xs text-[#A8B6C8] tabular-nums">
                      {gymClass.intensity} ·{' '}
                      {adjustedSpots === 1 ? '1 spot open' : `${adjustedSpots} spots open`} ·{' '}
                      <span className="font-semibold text-[#6FA8FF]">₱{CLASS_SPOT_PRICE_PHP}/spot</span>
                    </p>
                  </div>

                  <div className="md:col-span-2 md:flex md:flex-col md:items-end md:gap-1">
                    <button
                      type="button"
                      onClick={() => handleRowButtonClick(gymClass)}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-sm px-4 py-2 text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                        isReserved
                          ? 'bg-[#1D6FE2] text-white hover:bg-[#175AB8]'
                          : 'border border-[#3B93FF] text-white hover:bg-[#1D6FE2] hover:border-[#1D6FE2]'
                      }`}
                    >
                      {isReserved && <Check className="h-3.5 w-3.5" />}
                      <span>{isReserved ? 'Spot Held' : isPending ? 'Cancel' : 'Reserve Spot'}</span>
                    </button>
                  </div>
                </div>

                {isPending && (
                  <form
                    onSubmit={(e) => void handleConfirmClass(e, gymClass)}
                    className="mt-4 grid grid-cols-1 gap-3 rounded-sm border border-[#1A263A] bg-[#0B121F] p-4 sm:grid-cols-12 sm:items-end"
                  >
                    <div className="sm:col-span-5">
                      <label
                        htmlFor={`class-name-${gymClass.id}`}
                        className="block text-xs font-medium text-white"
                      >
                        Your Name *
                      </label>
                      <input
                        id={`class-name-${gymClass.id}`}
                        type="text"
                        value={guestName}
                        onChange={(e) => {
                          setGuestName(e.target.value);
                          if (bookingError) setBookingError('');
                        }}
                        placeholder="Full name"
                        className="mt-1 w-full rounded-sm border border-[#1A263A] bg-[#070C16] px-3 py-2 text-sm text-white placeholder:text-[#6E819A] focus:border-[#3B93FF] focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-4">
                      <label
                        htmlFor={`class-contact-${gymClass.id}`}
                        className="block text-xs font-medium text-white"
                      >
                        Phone or Email (Optional)
                      </label>
                      <input
                        id={`class-contact-${gymClass.id}`}
                        type="text"
                        value={guestContact}
                        onChange={(e) => setGuestContact(e.target.value)}
                        placeholder="0917... or email"
                        className="mt-1 w-full rounded-sm border border-[#1A263A] bg-[#070C16] px-3 py-2 text-sm text-white placeholder:text-[#6E819A] focus:border-[#3B93FF] focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-3">
                      {user ? (
                        <button
                          type="submit"
                          disabled={submittingId === gymClass.id}
                          className="w-full rounded-sm bg-[#1D6FE2] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#175AB8] transition-colors cursor-pointer disabled:opacity-60"
                        >
                          {submittingId === gymClass.id ? 'Saving...' : 'Confirm Spot'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => void handleSignInToReserve()}
                          className="w-full rounded-sm bg-[#1D6FE2] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#175AB8] transition-colors cursor-pointer"
                        >
                          Log In to Reserve
                        </button>
                      )}
                    </div>

                    <div className="sm:col-span-12">
                      <PaymentSelector
                        totalPhp={CLASS_SPOT_PRICE_PHP}
                        paymentOption={paymentOption}
                        onPaymentOptionChange={setPaymentOption}
                        paymentMethod={paymentMethod}
                        onPaymentMethodChange={setPaymentMethod}
                        paymentReference={paymentReference}
                        onPaymentReferenceChange={setPaymentReference}
                        idPrefix={`class-${gymClass.id}`}
                        balanceNote="Pay at front desk before class"
                        variant="dark"
                      />
                    </div>

                    <p className="sm:col-span-12 text-xs text-[#A8B6C8]">
                      {user ? (
                        <>
                          Linked to {user.email} — check{' '}
                          <button
                            type="button"
                            onClick={onOpenBookings}
                            className="font-medium text-[#6FA8FF] underline cursor-pointer"
                          >
                            My Bookings
                          </button>{' '}
                          to see when your spot is confirmed.
                        </>
                      ) : (
                        <>
                          Customer login is required to reserve a class spot.{' '}
                          <button
                            type="button"
                            onClick={onOpenBookings}
                            className="font-medium text-[#6FA8FF] underline cursor-pointer"
                          >
                            Open Customer Login
                          </button>
                          .
                        </>
                      )}
                    </p>

                    {bookingError && (
                      <p className="sm:col-span-12 text-xs text-[#F87171]">{bookingError}</p>
                    )}
                  </form>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
