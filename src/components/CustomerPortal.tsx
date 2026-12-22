import { useEffect, useState } from 'react';
import { signInWithPopup, signOut } from 'firebase/auth';
import { collection, limit, onSnapshot, query, where } from 'firebase/firestore';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  LogOut,
  RefreshCw,
  ShieldCheck,
  UserCheck,
  XCircle,
} from 'lucide-react';
import {
  ADMIN_EMAIL,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import type { BookingRecord, BookingStatus, BookingType } from '../lib/bookings';
import {
  PAYMENT_METHOD_LABELS,
  PAYMENT_OPTION_LABELS,
  type PaymentMethod,
  type PaymentOption,
} from '../lib/payments';
import { useAuthUser } from '../lib/useAuthUser';

interface CustomerPortalProps {
  onBackToSite: (sectionId?: string) => void;
  onOpenOwnerPortal: () => void;
}

type FilterKey = 'all' | BookingType;

const FILTER_TABS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'All Bookings' },
  { key: 'tour', label: 'Tours & Memberships' },
  { key: 'class', label: 'Class Spots' },
  { key: 'cafe_order', label: 'Cafe Orders' },
];

const TYPE_LABELS: Record<BookingType, string> = {
  tour: 'Tour / Membership',
  class: 'Class Spot',
  cafe_order: 'Cafe Order',
};

function formatDate(record: BookingRecord): string {
  if (!record.createdAt) return 'Just now';
  try {
    return record.createdAt.toDate().toLocaleString('en-PH', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return 'Recent';
  }
}

function getCreatedMillis(record: BookingRecord): number {
  try {
    return record.createdAt ? record.createdAt.toMillis() : Date.now();
  } catch {
    return 0;
  }
}

function CustomerStatusBadge({ status }: { status: BookingStatus }) {
  if (status === 'confirmed') {
    return (
      <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E4D3B]">
        <CheckCircle2 className="h-4 w-4 shrink-0" />
        <span>Confirmed</span>
      </div>
    );
  }
  if (status === 'completed') {
    return (
      <div className="inline-flex items-center gap-1.5 text-sm font-medium text-[#525B58]">
        <CheckCircle2 className="h-4 w-4 shrink-0" />
        <span>Completed</span>
      </div>
    );
  }
  if (status === 'cancelled') {
    return (
      <div className="inline-flex items-center gap-1.5 text-sm font-medium text-[#9E2A2B]">
        <XCircle className="h-4 w-4 shrink-0" />
        <span>Cancelled</span>
      </div>
    );
  }
  return (
    <div className="inline-flex items-center gap-1.5 text-sm font-medium text-[#8C6218]">
      <Clock className="h-4 w-4 shrink-0" />
      <span>Pending Confirmation</span>
    </div>
  );
}

export function CustomerPortal({
  onBackToSite,
  onOpenOwnerPortal,
}: CustomerPortalProps) {
  const { user, authReady } = useAuthUser();
  const [authError, setAuthError] = useState('');
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [filter, setFilter] = useState<FilterKey>('all');
  const [copiedLink, setCopiedLink] = useState(false);

  const customerUrl = `${window.location.origin}/#login`;
  const isOwner = Boolean(user && user.emailVerified && user.email === ADMIN_EMAIL);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Customer Login & My Bookings · North Point Cafe and Fitness Gym';
    return () => {
      document.title = previousTitle;
    };
  }, []);

  useEffect(() => {
    if (!authReady || !user) {
      setBookings([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setLoadError('');

    const q = query(
      collection(db, 'bookings'),
      where('userId', '==', user.uid),
      limit(50)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const next: BookingRecord[] = snapshot.docs.map((snap) => {
          const data = snap.data();
          return {
            id: snap.id,
            type: data.type as BookingType,
            customerName: String(data.customerName ?? ''),
            email: typeof data.email === 'string' ? data.email : undefined,
            phone: typeof data.phone === 'string' ? data.phone : undefined,
            summary: String(data.summary ?? ''),
            details: typeof data.details === 'string' ? data.details : undefined,
            totalPhp: typeof data.totalPhp === 'number' ? data.totalPhp : undefined,
            paymentOption:
              data.paymentOption === 'down_payment_50' ||
              data.paymentOption === 'full_payment'
                ? (data.paymentOption as PaymentOption)
                : undefined,
            paymentMethod:
              data.paymentMethod === 'gcash' ||
              data.paymentMethod === 'maya' ||
              data.paymentMethod === 'bank_transfer' ||
              data.paymentMethod === 'cash'
                ? (data.paymentMethod as PaymentMethod)
                : undefined,
            downPaymentPhp:
              typeof data.downPaymentPhp === 'number' ? data.downPaymentPhp : undefined,
            remainingBalancePhp:
              typeof data.remainingBalancePhp === 'number'
                ? data.remainingBalancePhp
                : undefined,
            paymentReference:
              typeof data.paymentReference === 'string'
                ? data.paymentReference
                : undefined,
            status: (data.status as BookingStatus) ?? 'new',
            userId: typeof data.userId === 'string' ? data.userId : undefined,
            createdAt: data.createdAt ?? null,
            updatedAt: data.updatedAt ?? null,
          };
        });
        next.sort((a, b) => getCreatedMillis(b) - getCreatedMillis(a));
        setBookings(next);
        setLoading(false);
      },
      (error) => {
        setLoading(false);
        setLoadError('Could not load your bookings right now. Please refresh and try again.');
        try {
          handleFirestoreError(error, OperationType.LIST, 'bookings');
        } catch {
          // Structured error already logged
        }
      }
    );

    return unsubscribe;
  }, [authReady, user]);

  const handleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : 'Unable to sign in with Google. Please try again.'
      );
    }
  };

  const handleSignOut = async () => {
    setAuthError('');
    await signOut(auth);
    setBookings([]);
  };

  const handleCopyCustomerLink = async () => {
    try {
      await navigator.clipboard.writeText(customerUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  };

  const visibleBookings =
    filter === 'all' ? bookings : bookings.filter((b) => b.type === filter);

  const counts = {
    total: bookings.length,
    pending: bookings.filter((b) => b.status === 'new').length,
    confirmed: bookings.filter((b) => b.status === 'confirmed').length,
    completed: bookings.filter((b) => b.status === 'completed').length,
  };

  return (
    <div className="min-h-screen bg-[#F6F6F3] text-[#171B1A]">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[#DCDBD4] bg-white">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={() => onBackToSite()}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#525B58] hover:text-[#171B1A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Website</span>
            </button>
            <span aria-hidden="true" className="text-[#DCDBD4]">
              |
            </span>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#171B1A] truncate">
              Customer Portal
            </h1>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => void handleCopyCustomerLink()}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-sm border border-[#DCDBD4] px-3 py-2 text-xs font-medium text-[#171B1A] hover:border-[#1E4D3B] hover:text-[#1E4D3B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedLink ? (
                <Check className="h-3.5 w-3.5 text-[#1E4D3B]" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copiedLink ? 'Link Copied' : 'Copy Customer Link'}</span>
            </button>
            {user && (
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="inline-flex items-center gap-1.5 rounded-sm border border-[#DCDBD4] px-3 py-2 text-xs font-medium text-[#525B58] hover:border-[#171B1A] hover:text-[#171B1A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-5 py-10 sm:px-8 sm:py-12">
        {!authReady ? (
          <div className="flex items-center gap-2 py-20 text-sm text-[#525B58]">
            <RefreshCw className="h-4 w-4 animate-spin" />
            <span>Loading your account...</span>
          </div>
        ) : !user ? (
          /* Signed Out Screen */
          <div className="mx-auto max-w-md rounded-sm border border-[#DCDBD4] bg-white p-8">
            <UserCheck className="h-6 w-6 text-[#1E4D3B]" />
            <h2 className="font-display mt-4 text-3xl font-bold tracking-tight text-[#171B1A]">
              Customer Log In
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#525B58]">
              Sign in with Google to book a gym tour, reserve a class spot, place a coffee or protein shake pickup order, and see live confirmation updates from North Point.
            </p>
            {authError && (
              <p className="mt-4 text-xs text-[#9E2A2B]">{authError}</p>
            )}
            <button
              type="button"
              onClick={() => void handleSignIn()}
              className="mt-6 w-full rounded-sm bg-[#1E4D3B] px-5 py-3 text-sm font-semibold text-white hover:bg-[#163B2D] transition-colors cursor-pointer"
            >
              Continue with Google
            </button>
            <div className="mt-6 border-t border-[#E6E5DE] pt-4 text-center text-xs text-[#525B58]">
              North Point owner or approved staff?{' '}
              <button
                type="button"
                onClick={onOpenOwnerPortal}
                className="font-medium text-[#1E4D3B] underline cursor-pointer"
              >
                Open Owner Login
              </button>
            </div>
          </div>
        ) : (
          /* Signed In Customer Bookings View (Strictly Own Bookings Only) */
          <>
            {isOwner && (
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-sm border border-[#B9D3C7] bg-[#F1F7F4] px-4 py-3 text-xs text-[#171B1A]">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#1E4D3B]" />
                  <span>
                    You are viewing your personal customer bookings only. To view and confirm all customer bookings, open the Owner Portal.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onOpenOwnerPortal}
                  className="rounded-sm bg-[#1E4D3B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#163B2D] transition-colors whitespace-nowrap cursor-pointer"
                >
                  Open Owner Portal
                </button>
              </div>
            )}

            <div className="flex flex-col justify-between gap-4 border-b border-[#DCDBD4] pb-6 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#1E4D3B]">
                  My Bookings
                </p>
                <h2 className="font-display mt-1 text-4xl font-bold tracking-tight text-[#171B1A]">
                  Welcome, {user.displayName?.split(' ')[0] || 'Member'}
                </h2>
                <p className="mt-1 text-xs text-[#525B58]">
                  Signed in as {user.email} · Only your bookings appear on this page.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onBackToSite('visit')}
                  className="rounded-sm bg-[#1E4D3B] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#163B2D] transition-colors whitespace-nowrap cursor-pointer"
                >
                  Book a Tour
                </button>
                <button
                  type="button"
                  onClick={() => onBackToSite('schedule')}
                  className="rounded-sm border border-[#171B1A] px-3.5 py-2 text-xs font-semibold text-[#171B1A] hover:bg-[#171B1A] hover:text-white transition-colors whitespace-nowrap cursor-pointer"
                >
                  Reserve Class
                </button>
                <button
                  type="button"
                  onClick={() => onBackToSite('cafe')}
                  className="rounded-sm border border-[#DCDBD4] bg-white px-3.5 py-2 text-xs font-semibold text-[#171B1A] hover:border-[#1E4D3B] hover:text-[#1E4D3B] transition-colors whitespace-nowrap cursor-pointer"
                >
                  Order Cafe
                </button>
              </div>
            </div>

            {/* Summary Metrics */}
            <div className="grid grid-cols-2 gap-4 border-b border-[#DCDBD4] py-6 sm:grid-cols-4">
              <div>
                <p className="text-xs text-[#525B58]">Total Bookings</p>
                <p className="font-display mt-1 text-3xl font-bold tabular-nums text-[#171B1A]">
                  {counts.total}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#525B58]">Pending Confirmation</p>
                <p className="font-display mt-1 text-3xl font-bold tabular-nums text-[#8C6218]">
                  {counts.pending}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#525B58]">Confirmed</p>
                <p className="font-display mt-1 text-3xl font-bold tabular-nums text-[#1E4D3B]">
                  {counts.confirmed}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#525B58]">Completed</p>
                <p className="font-display mt-1 text-3xl font-bold tabular-nums text-[#171B1A]">
                  {counts.completed}
                </p>
              </div>
            </div>

            {/* Filter Tabs */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <div
                role="tablist"
                aria-label="Filter my bookings by type"
                className="flex flex-wrap items-center gap-1 rounded-sm bg-[#ECECE7] p-1"
              >
                {FILTER_TABS.map((tab) => {
                  const active = filter === tab.key;
                  return (
                    <button
                      key={tab.key}
                      role="tab"
                      aria-selected={active}
                      type="button"
                      onClick={() => setFilter(tab.key)}
                      className={`rounded-sm px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-white text-[#171B1A] shadow-xs'
                          : 'text-[#525B58] hover:text-[#171B1A]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {loadError && (
              <div className="mt-6 rounded-sm border border-[#D9A7A7] bg-[#FDF2F2] px-4 py-3 text-sm text-[#9E2A2B]">
                {loadError}
              </div>
            )}

            {/* Bookings List */}
            {loading ? (
              <div className="flex items-center gap-2 py-16 text-sm text-[#525B58]">
                <RefreshCw className="h-4 w-4 animate-spin" />
                <span>Loading your bookings...</span>
              </div>
            ) : visibleBookings.length === 0 ? (
              <div className="mt-8 rounded-sm border border-[#DCDBD4] bg-white px-6 py-14 text-center">
                <p className="text-sm font-medium text-[#171B1A]">
                  No bookings in this view yet.
                </p>
                <p className="mt-1.5 mx-auto max-w-md text-xs leading-relaxed text-[#525B58]">
                  Book a gym tour, hold a class spot, or order ahead from our coffee and protein shake bar—every booking will show up here with live confirmation updates.
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onBackToSite('visit')}
                    className="rounded-sm bg-[#1E4D3B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163B2D] transition-colors cursor-pointer"
                  >
                    Book a Tour
                  </button>
                  <button
                    type="button"
                    onClick={() => onBackToSite('cafe')}
                    className="rounded-sm border border-[#171B1A] px-4 py-2 text-xs font-semibold text-[#171B1A] hover:bg-[#171B1A] hover:text-white transition-colors cursor-pointer"
                  >
                    Browse Cafe Menu
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-6 divide-y divide-[#DCDBD4] rounded-sm border border-[#DCDBD4] bg-white">
                {visibleBookings.map((booking) => (
                  <article
                    key={booking.id}
                    className="grid grid-cols-1 gap-4 p-5 lg:grid-cols-12 lg:items-center lg:gap-6"
                  >
                    <div className="lg:col-span-3 min-w-0">
                      <p className="text-xs text-[#525B58]">
                        {TYPE_LABELS[booking.type]}
                      </p>
                      <p className="mt-1 text-xs font-medium text-[#171B1A] tabular-nums">
                        {formatDate(booking)}
                      </p>
                    </div>

                    <div className="lg:col-span-6 min-w-0">
                      <p className="text-sm font-medium text-[#171B1A]">
                        {booking.summary}
                        {typeof booking.totalPhp === 'number' && (
                          <span className="ml-2 font-semibold text-[#1E4D3B] tabular-nums">
                            · ₱{booking.totalPhp.toLocaleString('en-PH')}
                          </span>
                        )}
                      </p>
                      {booking.details && (
                        <p className="mt-1 text-xs leading-relaxed text-[#525B58]">
                          {booking.details}
                        </p>
                      )}
                      {booking.paymentOption && booking.paymentMethod && (
                        <p className="mt-1.5 text-xs font-medium text-[#171B1A] tabular-nums">
                          {PAYMENT_OPTION_LABELS[booking.paymentOption]} ·{' '}
                          {PAYMENT_METHOD_LABELS[booking.paymentMethod]}
                          {typeof booking.downPaymentPhp === 'number' &&
                            ` · Due now: ₱${booking.downPaymentPhp.toLocaleString('en-PH')}`}
                          {typeof booking.remainingBalancePhp === 'number' &&
                            booking.remainingBalancePhp > 0 &&
                            ` · Balance: ₱${booking.remainingBalancePhp.toLocaleString('en-PH')}`}
                          {booking.paymentReference &&
                            ` · Ref: ${booking.paymentReference}`}
                        </p>
                      )}
                      {booking.status === 'confirmed' && (
                        <p className="mt-1.5 text-xs font-medium text-[#1E4D3B]">
                          Your booking has been confirmed by North Point. See you soon!
                        </p>
                      )}
                      {booking.status === 'cancelled' && (
                        <p className="mt-1.5 text-xs text-[#9E2A2B]">
                          This booking was cancelled. Submit a new request if you need another time.
                        </p>
                      )}
                    </div>

                    <div className="lg:col-span-3 flex lg:justify-end">
                      <CustomerStatusBadge status={booking.status} />
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
