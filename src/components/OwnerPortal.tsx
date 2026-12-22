import { useEffect, useState } from 'react';
import { signInWithPopup, signOut } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
} from 'firebase/firestore';
import {
  ArrowLeft,
  Bell,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserX,
} from 'lucide-react';
import {
  ADMIN_EMAIL,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import {
  deleteBooking,
  updateBookingStatus,
  type BookingRecord,
  type BookingStatus,
  type BookingType,
} from '../lib/bookings';
import {
  approveAccessRequest,
  declineAccessRequest,
  deleteAccessRequest,
  revokeStaffAdmin,
  submitAccessRequest,
  type AccessRequestRecord,
  type StaffAdminRecord,
} from '../lib/accessControl';
import {
  isOwnerPasswordEnabled,
  verifyOwnerPassword,
} from '../lib/ownerPassword';
import {
  PAYMENT_METHOD_LABELS,
  PAYMENT_OPTION_LABELS,
  type PaymentMethod,
  type PaymentOption,
} from '../lib/payments';
import { OwnerPasswordSettings } from './OwnerPasswordSettings';
import { useAuthUser } from '../lib/useAuthUser';

interface OwnerPortalProps {
  onBackToSite: () => void;
  onOpenCustomerPortal: () => void;
}

type PortalTab = 'bookings' | 'access';
type BookingFilter = 'pending' | 'all' | BookingType;

const BOOKING_FILTERS: { key: BookingFilter; label: string }[] = [
  { key: 'pending', label: 'Needs Confirmation' },
  { key: 'all', label: 'All' },
  { key: 'tour', label: 'Tours & Memberships' },
  { key: 'class', label: 'Class Spots' },
  { key: 'cafe_order', label: 'Cafe Orders' },
];

const TYPE_LABELS: Record<BookingType, string> = {
  tour: 'Tour / Membership',
  class: 'Class Spot',
  cafe_order: 'Cafe Order',
};

const STATUS_LABELS: Record<BookingStatus, string> = {
  new: 'Pending Confirmation',
  confirmed: 'Confirmed',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

function formatTime(ts: { toDate: () => Date } | null | undefined): string {
  if (!ts) return 'Just now';
  try {
    return ts.toDate().toLocaleString('en-PH', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return 'Recent';
  }
}

export function OwnerPortal({ onBackToSite, onOpenCustomerPortal }: OwnerPortalProps) {
  const { user, authReady } = useAuthUser();
  const [roleChecked, setRoleChecked] = useState(false);
  const [isPrimaryOwner, setIsPrimaryOwner] = useState(false);
  const [isApprovedStaff, setIsApprovedStaff] = useState(false);
  const [ownRequest, setOwnRequest] = useState<AccessRequestRecord | null>(null);

  const [requestNote, setRequestNote] = useState('');
  const [requestBusy, setRequestBusy] = useState(false);
  const [requestError, setRequestError] = useState('');
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<PortalTab>('bookings');
  const [bookingFilter, setBookingFilter] = useState<BookingFilter>('pending');
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [accessRequests, setAccessRequests] = useState<AccessRequestRecord[]>([]);
  const [staffAdmins, setStaffAdmins] = useState<StaffAdminRecord[]>([]);
  const [portalError, setPortalError] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  // Security password gate state (kept strictly in React memory)
  const [gateChecked, setGateChecked] = useState(false);
  const [gateEnabled, setGateEnabled] = useState(false);
  const [passwordUnlocked, setPasswordUnlocked] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [showGatePassword, setShowGatePassword] = useState(false);
  const [gateBusy, setGateBusy] = useState(false);
  const [gateError, setGateError] = useState('');
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState(0);
  const [lockoutRemaining, setLockoutRemaining] = useState(0);

  const ownerUrl = `${window.location.origin}/#owner`;
  const hasAccess = isPrimaryOwner || isApprovedStaff;
  const requiresPassword = gateChecked && gateEnabled && !passwordUnlocked;

  // Check whether the owner has enabled a security password
  useEffect(() => {
    let active = true;
    isOwnerPasswordEnabled()
      .then((enabled) => {
        if (!active) return;
        setGateEnabled(enabled);
      })
      .finally(() => {
        if (active) setGateChecked(true);
      });
    return () => {
      active = false;
    };
  }, []);

  // Countdown timer when temporarily locked after repeated wrong passwords
  useEffect(() => {
    if (lockoutUntil <= Date.now()) {
      setLockoutRemaining(0);
      return;
    }
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((lockoutUntil - Date.now()) / 1000));
      setLockoutRemaining(remaining);
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [lockoutUntil]);

  // Check primary owner vs approved staff vs requester
  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setIsPrimaryOwner(false);
      setIsApprovedStaff(false);
      setOwnRequest(null);
      setRoleChecked(true);
      return;
    }

    if (user.emailVerified && user.email === ADMIN_EMAIL) {
      setIsPrimaryOwner(true);
      setIsApprovedStaff(false);
      setOwnRequest(null);
      setRoleChecked(true);
      return;
    }

    let active = true;
    setRoleChecked(false);
    setIsPrimaryOwner(false);

    Promise.all([
      getDoc(doc(db, 'admins', user.uid)).catch(() => null),
      getDoc(doc(db, 'accessRequests', user.uid)).catch(() => null),
    ])
      .then(([adminSnap, reqSnap]) => {
        if (!active) return;
        setIsApprovedStaff(Boolean(adminSnap?.exists() && user.emailVerified));
        if (reqSnap?.exists()) {
          const data = reqSnap.data();
          setOwnRequest({
            id: reqSnap.id,
            userId: String(data.userId ?? user.uid),
            email: String(data.email ?? user.email ?? ''),
            displayName: String(data.displayName ?? user.displayName ?? ''),
            note: typeof data.note === 'string' ? data.note : undefined,
            status: (data.status as AccessRequestRecord['status']) ?? 'pending',
            createdAt: data.createdAt ?? null,
            updatedAt: data.updatedAt ?? null,
          });
        } else {
          setOwnRequest(null);
        }
      })
      .finally(() => {
        if (active) setRoleChecked(true);
      });

    return () => {
      active = false;
    };
  }, [authReady, user]);

  // Live listener for requester's own access request status while waiting for owner confirmation
  useEffect(() => {
    if (!authReady || !user || hasAccess) return;
    const reqDocRef = doc(db, 'accessRequests', user.uid);
    const unsub = onSnapshot(
      reqDocRef,
      (snap) => {
        if (!snap.exists()) {
          setOwnRequest(null);
          return;
        }
        const data = snap.data();
        const nextStatus = (data.status as AccessRequestRecord['status']) ?? 'pending';
        setOwnRequest({
          id: snap.id,
          userId: String(data.userId ?? user.uid),
          email: String(data.email ?? user.email ?? ''),
          displayName: String(data.displayName ?? user.displayName ?? ''),
          note: typeof data.note === 'string' ? data.note : undefined,
          status: nextStatus,
          createdAt: data.createdAt ?? null,
          updatedAt: data.updatedAt ?? null,
        });
        if (nextStatus === 'approved' && user.emailVerified) {
          setIsApprovedStaff(true);
        }
      },
      () => {
        // Ignore transient permission errors during sign-out transitions
      }
    );
    return unsub;
  }, [authReady, user, hasAccess]);

  // Live bookings listener for owner & approved staff (only after password gate is unlocked)
  useEffect(() => {
    if (!gateChecked || requiresPassword || !authReady || !user || !hasAccess) return;
    setBookingsLoading(true);
    setPortalError('');

    const q = query(
      collection(db, 'bookings'),
      orderBy('createdAt', 'desc'),
      limit(100)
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
        setBookings(next);
        setBookingsLoading(false);
      },
      (error) => {
        setBookingsLoading(false);
        setPortalError('Unable to load bookings right now.');
        try {
          handleFirestoreError(error, OperationType.LIST, 'bookings');
        } catch {
          // Logged with structured context
        }
      }
    );

    return unsubscribe;
  }, [gateChecked, requiresPassword, authReady, user, hasAccess]);

  // Live access requests & approved staff listeners (Primary Owner ONLY, after password gate is unlocked)
  useEffect(() => {
    if (!gateChecked || requiresPassword || !authReady || !user || !isPrimaryOwner) return;

    const reqQuery = query(collection(db, 'accessRequests'), limit(50));
    const unsubReqs = onSnapshot(
      reqQuery,
      (snapshot) => {
        const next: AccessRequestRecord[] = snapshot.docs.map((snap) => {
          const data = snap.data();
          return {
            id: snap.id,
            userId: String(data.userId ?? snap.id),
            email: String(data.email ?? ''),
            displayName: String(data.displayName ?? ''),
            note: typeof data.note === 'string' ? data.note : undefined,
            status: (data.status as AccessRequestRecord['status']) ?? 'pending',
            createdAt: data.createdAt ?? null,
            updatedAt: data.updatedAt ?? null,
          };
        });
        next.sort((a, b) => {
          const aTime = a.createdAt ? a.createdAt.toMillis() : 0;
          const bTime = b.createdAt ? b.createdAt.toMillis() : 0;
          return bTime - aTime;
        });
        setAccessRequests(next);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'accessRequests');
        } catch {
          // Logged with structured context
        }
      }
    );

    const adminsQuery = query(collection(db, 'admins'), limit(50));
    const unsubAdmins = onSnapshot(
      adminsQuery,
      (snapshot) => {
        const next: StaffAdminRecord[] = snapshot.docs.map((snap) => {
          const data = snap.data();
          return {
            id: snap.id,
            email: String(data.email ?? ''),
            displayName: typeof data.displayName === 'string' ? data.displayName : undefined,
            approvedBy: String(data.approvedBy ?? ''),
            approvedAt: data.approvedAt ?? null,
          };
        });
        setStaffAdmins(next);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'admins');
        } catch {
          // Logged with structured context
        }
      }
    );

    return () => {
      unsubReqs();
      unsubAdmins();
    };
  }, [gateChecked, requiresPassword, authReady, user, isPrimaryOwner]);

  const pendingBookingsCount = bookings.filter((b) => b.status === 'new').length;
  const pendingRequestsCount = accessRequests.filter((r) => r.status === 'pending').length;
  const totalAlerts = pendingBookingsCount + (isPrimaryOwner ? pendingRequestsCount : 0);

  // Update browser tab title so owner spots new bookings immediately
  useEffect(() => {
    const previousTitle = document.title;
    if (hasAccess && !requiresPassword && totalAlerts > 0) {
      document.title = `(${totalAlerts}) Owner Portal · North Point`;
    } else {
      document.title = 'Owner Portal · North Point Cafe and Fitness Gym';
    }
    return () => {
      document.title = previousTitle;
    };
  }, [hasAccess, requiresPassword, totalAlerts]);

  const handleCopyOwnerLink = async () => {
    try {
      await navigator.clipboard.writeText(ownerUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  };

  const handleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Unable to sign in with Google.'
      );
    }
  };

  const handleUnlockWithPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lockoutRemaining > 0) return;
    if (!passwordInput) {
      setGateError('Please enter the owner security password.');
      return;
    }

    setGateBusy(true);
    setGateError('');
    try {
      const ok = await verifyOwnerPassword(passwordInput);
      if (ok) {
        setPasswordUnlocked(true);
        setPasswordInput('');
        setFailedAttempts(0);
        setLockoutUntil(0);
      } else {
        const nextAttempts = failedAttempts + 1;
        setFailedAttempts(nextAttempts);
        setPasswordInput('');
        if (nextAttempts >= 5) {
          setLockoutUntil(Date.now() + 60_000);
          setFailedAttempts(0);
          setGateError('Too many incorrect attempts. Please wait 60 seconds and try again.');
        } else {
          setGateError(
            `Incorrect security password. ${5 - nextAttempts} attempt${5 - nextAttempts === 1 ? '' : 's'} remaining before cooldown.`
          );
        }
      }
    } catch {
      setGateError('Could not verify the security password right now. Please try again.');
    } finally {
      setGateBusy(false);
    }
  };

  const handleOwnerResetViaGoogle = async () => {
    setGateBusy(true);
    setGateError('');
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (cred.user.emailVerified && cred.user.email === ADMIN_EMAIL) {
        setPasswordUnlocked(true);
        setPasswordInput('');
        setFailedAttempts(0);
        setActiveTab('access');
      } else {
        await signOut(auth);
        setGateError(
          'Only the verified primary owner account can reset this security password.'
        );
      }
    } catch (err) {
      setGateError(
        err instanceof Error ? err.message : 'Unable to verify owner account with Google.'
      );
    } finally {
      setGateBusy(false);
    }
  };

  const handleLockPortal = () => {
    setBookings([]);
    setAccessRequests([]);
    setStaffAdmins([]);
    setPasswordUnlocked(false);
    setPasswordInput('');
    setGateError('');
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setBookings([]);
    setAccessRequests([]);
    setStaffAdmins([]);
    setPasswordUnlocked(false);
    setPasswordInput('');
  };

  const handleRequestAccess = async (e: React.FormEvent) => {
    e.preventDefault();
    setRequestError('');
    setRequestBusy(true);
    try {
      await submitAccessRequest(requestNote);
      setRequestNote('');
    } catch (err) {
      setRequestError(
        err instanceof Error ? err.message : 'Could not send access request.'
      );
    } finally {
      setRequestBusy(false);
    }
  };

  const handleResubmitRequest = async () => {
    if (!user) return;
    setRequestBusy(true);
    try {
      await deleteAccessRequest(user.uid);
    } finally {
      setRequestBusy(false);
    }
  };

  const handleStatusChange = async (id: string, status: BookingStatus) => {
    setBusyId(id);
    setPortalError('');
    try {
      await updateBookingStatus(id, status);
    } catch {
      setPortalError('Failed to update booking status.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteBooking = async (id: string) => {
    setBusyId(id);
    setPortalError('');
    try {
      await deleteBooking(id);
      setConfirmDeleteId(null);
    } catch {
      setPortalError('Failed to delete booking.');
    } finally {
      setBusyId(null);
    }
  };

  const handleApproveRequest = async (req: AccessRequestRecord) => {
    setBusyId(req.userId);
    setPortalError('');
    try {
      await approveAccessRequest(req);
    } catch {
      setPortalError('Failed to approve staff access.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeclineRequest = async (userId: string) => {
    setBusyId(userId);
    setPortalError('');
    try {
      await declineAccessRequest(userId);
    } catch {
      setPortalError('Failed to decline request.');
    } finally {
      setBusyId(null);
    }
  };

  const handleRevokeStaff = async (userId: string) => {
    setBusyId(userId);
    setPortalError('');
    try {
      await revokeStaffAdmin(userId);
    } catch {
      setPortalError('Failed to revoke staff access.');
    } finally {
      setBusyId(null);
    }
  };

  const filteredBookings = bookings.filter((b) => {
    if (bookingFilter === 'pending') return b.status === 'new';
    if (bookingFilter === 'all') return true;
    return b.type === bookingFilter;
  });

  return (
    <div className="min-h-screen bg-[#F6F6F3] text-[#171B1A]">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[#DCDBD4] bg-white">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#525B58] hover:text-[#171B1A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Website</span>
            </button>
            <span aria-hidden="true" className="text-[#DCDBD4]">|</span>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#171B1A] truncate">
              North Point Owner Portal
            </h1>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {gateEnabled && passwordUnlocked && (
              <button
                type="button"
                onClick={handleLockPortal}
                className="inline-flex items-center gap-1.5 rounded-sm border border-[#DCDBD4] px-3 py-2 text-xs font-medium text-[#525B58] hover:border-[#1E4D3B] hover:text-[#1E4D3B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Lock className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Lock</span>
              </button>
            )}
            {hasAccess && !requiresPassword && (
              <button
                type="button"
                onClick={() => void handleCopyOwnerLink()}
                className="inline-flex items-center gap-1.5 rounded-sm border border-[#DCDBD4] px-3 py-2 text-xs font-medium text-[#171B1A] hover:border-[#1E4D3B] hover:text-[#1E4D3B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedLink ? <Check className="h-3.5 w-3.5 text-[#1E4D3B]" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedLink ? 'Link Copied' : 'Copy Owner Link'}</span>
              </button>
            )}
            {user && !requiresPassword && (
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="inline-flex items-center gap-1.5 rounded-sm border border-[#DCDBD4] px-3 py-2 text-xs font-medium text-[#525B58] hover:border-[#171B1A] hover:text-[#171B1A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-5 py-10 sm:px-8 sm:py-12">
        {!gateChecked ? (
          <div className="flex items-center gap-2 py-20 text-sm text-[#525B58]">
            <RefreshCw className="h-4 w-4 animate-spin" />
            <span>Checking owner security lock...</span>
          </div>
        ) : requiresPassword ? (
          /* Security Password Gate Screen */
          <div className="mx-auto max-w-md rounded-sm border border-[#DCDBD4] bg-white p-8">
            <Lock className="h-6 w-6 text-[#1E4D3B]" />
            <h2 className="font-display mt-4 text-3xl font-bold tracking-tight text-[#171B1A]">
              Enter Security Password
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#525B58]">
              Owner Login is protected by a security password. Enter the password to continue to owner verification.
            </p>

            <form onSubmit={(e) => void handleUnlockWithPassword(e)} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="owner-gate-password"
                  className="block text-xs font-medium text-[#171B1A]"
                >
                  Security Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="owner-gate-password"
                    type={showGatePassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    autoFocus
                    disabled={lockoutRemaining > 0 || gateBusy}
                    value={passwordInput}
                    onChange={(e) => {
                      setPasswordInput(e.target.value);
                      if (gateError) setGateError('');
                    }}
                    placeholder="Enter owner security password"
                    className="w-full rounded-sm border border-[#CFCFC7] bg-[#F6F6F3] px-3.5 py-2.5 pr-10 text-sm text-[#171B1A] placeholder:text-[#7D8582] focus:border-[#1E4D3B] focus:bg-white focus:outline-none disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowGatePassword((prev) => !prev)}
                    aria-label={showGatePassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-[#525B58] hover:text-[#171B1A] cursor-pointer"
                  >
                    {showGatePassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {gateError && <p className="text-xs text-[#9E2A2B]">{gateError}</p>}

              <button
                type="submit"
                disabled={gateBusy || lockoutRemaining > 0}
                className="w-full rounded-sm bg-[#1E4D3B] px-5 py-3 text-sm font-semibold text-white hover:bg-[#163B2D] transition-colors cursor-pointer disabled:opacity-60"
              >
                {lockoutRemaining > 0
                  ? `Locked (${lockoutRemaining}s)`
                  : gateBusy
                  ? 'Verifying...'
                  : 'Unlock Owner Login'}
              </button>
            </form>

            <div className="mt-6 flex flex-col gap-2 border-t border-[#E6E5DE] pt-4 text-center text-xs text-[#525B58]">
              <button
                type="button"
                disabled={gateBusy}
                onClick={() => void handleOwnerResetViaGoogle()}
                className="font-medium text-[#1E4D3B] underline cursor-pointer disabled:opacity-50"
              >
                Forgot password? Reset as verified owner
              </button>
              <button
                type="button"
                onClick={onOpenCustomerPortal}
                className="hover:text-[#171B1A] cursor-pointer"
              >
                Customer looking for your booking? Go to Customer Login
              </button>
            </div>
          </div>
        ) : !authReady || !roleChecked ? (
          <div className="flex items-center gap-2 py-20 text-sm text-[#525B58]">
            <RefreshCw className="h-4 w-4 animate-spin" />
            <span>Verifying owner access...</span>
          </div>
        ) : !user ? (
          /* Signed Out Screen */
          <div className="mx-auto max-w-md rounded-sm border border-[#DCDBD4] bg-white p-8">
            <ShieldCheck className="h-6 w-6 text-[#1E4D3B]" />
            <h2 className="font-display mt-4 text-3xl font-bold tracking-tight text-[#171B1A]">
              Owner-Only Access
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#525B58]">
              This private link is for the owner of North Point Cafe and Fitness Gym. Sign in with Google to verify your identity—anyone else must request and receive owner approval before viewing customer bookings.
            </p>
            {authError && (
              <p className="mt-4 text-xs text-[#9E2A2B]">{authError}</p>
            )}
            <button
              type="button"
              onClick={() => void handleSignIn()}
              className="mt-6 w-full rounded-sm bg-[#1E4D3B] px-5 py-3 text-sm font-semibold text-white hover:bg-[#163B2D] transition-colors cursor-pointer"
            >
              Sign in with Google
            </button>
            <div className="mt-6 border-t border-[#E6E5DE] pt-4 text-center text-xs text-[#525B58]">
              Customer looking for your own booking?{' '}
              <button
                type="button"
                onClick={onOpenCustomerPortal}
                className="font-medium text-[#1E4D3B] underline cursor-pointer"
              >
                Go to Customer Login
              </button>
            </div>
          </div>
        ) : !hasAccess ? (
          /* Signed In Non-Owner: Owner Approval Required */
          <div className="mx-auto max-w-lg rounded-sm border border-[#DCDBD4] bg-white p-8">
            <ShieldCheck className="h-6 w-6 text-[#8C6218]" />
            <h2 className="font-display mt-4 text-3xl font-bold tracking-tight text-[#171B1A]">
              Owner Approval Required
            </h2>
            <p className="mt-2 text-sm text-[#525B58]">
              Signed in as <span className="font-medium text-[#171B1A]">{user.email}</span>.
            </p>

            {ownRequest?.status === 'pending' ? (
              <div className="mt-6 rounded-sm border border-[#E4D19E] bg-[#FDF9EC] p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#7A5410]">
                  <Clock className="h-4 w-4 shrink-0" />
                  <span>Waiting for Owner Confirmation</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#6E5320]">
                  Your request has been sent to the owner ({ADMIN_EMAIL}). Keep this page open—as soon as the owner approves it, you will automatically enter the portal.
                </p>
              </div>
            ) : ownRequest?.status === 'declined' ? (
              <div className="mt-6 rounded-sm border border-[#E0B0B0] bg-[#FDF2F2] p-5">
                <p className="text-sm font-semibold text-[#9E2A2B]">
                  Access Request Declined
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#7A2A2A]">
                  The owner did not approve this request. Contact the owner directly or submit a new request below.
                </p>
                <button
                  type="button"
                  disabled={requestBusy}
                  onClick={() => void handleResubmitRequest()}
                  className="mt-4 rounded-sm border border-[#9E2A2B] px-3.5 py-2 text-xs font-semibold text-[#9E2A2B] hover:bg-[#9E2A2B] hover:text-white transition-colors cursor-pointer disabled:opacity-50"
                >
                  Request Again
                </button>
              </div>
            ) : (
              <form onSubmit={(e) => void handleRequestAccess(e)} className="mt-6 space-y-4">
                <p className="text-sm leading-relaxed text-[#525B58]">
                  Only the website owner ({ADMIN_EMAIL}) and approved staff can view bookings here. Send a request for the owner to confirm your access.
                </p>
                <div>
                  <label htmlFor="access-note" className="block text-xs font-medium text-[#171B1A]">
                    Role or Reason (Optional)
                  </label>
                  <textarea
                    id="access-note"
                    rows={3}
                    maxLength={300}
                    value={requestNote}
                    onChange={(e) => setRequestNote(e.target.value)}
                    placeholder="e.g. Front desk staff covering afternoon shift"
                    className="mt-1.5 w-full rounded-sm border border-[#CFCFC7] bg-[#F6F6F3] px-3.5 py-2.5 text-sm text-[#171B1A] placeholder:text-[#7D8582] focus:border-[#1E4D3B] focus:bg-white focus:outline-none"
                  />
                </div>
                {requestError && (
                  <p className="text-xs text-[#9E2A2B]">{requestError}</p>
                )}
                <button
                  type="submit"
                  disabled={requestBusy}
                  className="w-full rounded-sm bg-[#1E4D3B] px-5 py-3 text-sm font-semibold text-white hover:bg-[#163B2D] transition-colors cursor-pointer disabled:opacity-60"
                >
                  {requestBusy ? 'Sending Request...' : 'Request Owner Approval'}
                </button>
              </form>
            )}
          </div>
        ) : (
          /* Owner & Approved Staff Dashboard */
          <div className="space-y-8">
            {/* Actionable Alert Banners */}
            {((isPrimaryOwner && !gateEnabled) ||
              pendingBookingsCount > 0 ||
              (isPrimaryOwner && pendingRequestsCount > 0)) && (
              <div className="space-y-3">
                {isPrimaryOwner && !gateEnabled && (
                  <div className="flex flex-col justify-between gap-3 rounded-sm border border-[#1E4D3B] bg-[#F1F7F4] px-5 py-4 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3 text-sm text-[#143729]">
                      <Lock className="h-4 w-4 shrink-0 text-[#1E4D3B]" />
                      <p>
                        <strong className="font-semibold">Security Password Not Set Yet:</strong>{' '}
                        Create a password so anyone clicking Owner Login must enter it first.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('access')}
                      className="self-start rounded-sm bg-[#1E4D3B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163B2D] transition-colors whitespace-nowrap shrink-0 cursor-pointer sm:self-auto"
                    >
                      Set Password
                    </button>
                  </div>
                )}

                {pendingBookingsCount > 0 && (
                  <div className="flex flex-col justify-between gap-3 rounded-sm border border-[#1E4D3B] bg-[#EAF2EE] px-5 py-4 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3 text-sm text-[#143729]">
                      <Bell className="h-4 w-4 shrink-0 text-[#1E4D3B]" />
                      <p>
                        <strong className="font-semibold tabular-nums">
                          {pendingBookingsCount} booking{pendingBookingsCount === 1 ? '' : 's'}
                        </strong>{' '}
                        waiting for your confirmation.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('bookings');
                        setBookingFilter('pending');
                      }}
                      className="self-start rounded-sm bg-[#1E4D3B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163B2D] transition-colors whitespace-nowrap shrink-0 cursor-pointer sm:self-auto"
                    >
                      Review Pending
                    </button>
                  </div>
                )}

                {isPrimaryOwner && pendingRequestsCount > 0 && (
                  <div className="flex flex-col justify-between gap-3 rounded-sm border border-[#D4B66A] bg-[#FDF9EC] px-5 py-4 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3 text-sm text-[#6E5011]">
                      <UserCheck className="h-4 w-4 shrink-0" />
                      <p>
                        <strong className="font-semibold tabular-nums">
                          {pendingRequestsCount} person{pendingRequestsCount === 1 ? '' : 's'}
                        </strong>{' '}
                        requested access to the Owner Portal.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('access')}
                      className="self-start rounded-sm bg-[#7A5410] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5E410C] transition-colors whitespace-nowrap shrink-0 cursor-pointer sm:self-auto"
                    >
                      Approve or Decline
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Primary Owner Navigation Tabs */}
            <div className="flex flex-col justify-between gap-4 border-b border-[#DCDBD4] pb-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-1 rounded-sm bg-[#ECECE7] p-1 self-start">
                <button
                  type="button"
                  onClick={() => setActiveTab('bookings')}
                  className={`rounded-sm px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    activeTab === 'bookings'
                      ? 'bg-white text-[#171B1A] shadow-xs'
                      : 'text-[#525B58] hover:text-[#171B1A]'
                  }`}
                >
                  Bookings ({pendingBookingsCount} pending)
                </button>
                {isPrimaryOwner && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('access')}
                    className={`rounded-sm px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      activeTab === 'access'
                        ? 'bg-white text-[#171B1A] shadow-xs'
                        : 'text-[#525B58] hover:text-[#171B1A]'
                    }`}
                  >
                    Access &amp; Security ({pendingRequestsCount})
                  </button>
                )}
              </div>

              <p className="text-xs text-[#525B58]">
                {isPrimaryOwner ? 'Primary Owner' : 'Approved Staff'} · {user.email}
              </p>
            </div>

            {portalError && (
              <div className="rounded-sm border border-[#D9A7A7] bg-[#FDF2F2] px-4 py-3 text-sm text-[#9E2A2B]">
                {portalError}
              </div>
            )}

            {activeTab === 'bookings' ? (
              <div>
                {/* Summary row */}
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <div>
                    <p className="text-xs text-[#525B58]">Needs Confirmation</p>
                    <p className="font-display mt-1 text-3xl font-bold tabular-nums text-[#8C6218]">
                      {pendingBookingsCount}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#525B58]">Confirmed</p>
                    <p className="font-display mt-1 text-3xl font-bold tabular-nums text-[#1E4D3B]">
                      {bookings.filter((b) => b.status === 'confirmed').length}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#525B58]">Completed</p>
                    <p className="font-display mt-1 text-3xl font-bold tabular-nums text-[#171B1A]">
                      {bookings.filter((b) => b.status === 'completed').length}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#525B58]">Total Records</p>
                    <p className="font-display mt-1 text-3xl font-bold tabular-nums text-[#171B1A]">
                      {bookings.length}
                    </p>
                  </div>
                </div>

                {/* Filter Tabs */}
                <div className="mt-8 flex flex-wrap items-center gap-1 rounded-sm bg-[#ECECE7] p-1 w-fit">
                  {BOOKING_FILTERS.map((f) => (
                    <button
                      key={f.key}
                      type="button"
                      onClick={() => setBookingFilter(f.key)}
                      className={`rounded-sm px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        bookingFilter === f.key
                          ? 'bg-white text-[#171B1A] shadow-xs'
                          : 'text-[#525B58] hover:text-[#171B1A]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                {bookingsLoading ? (
                  <div className="flex items-center gap-2 py-14 text-sm text-[#525B58]">
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span>Loading bookings...</span>
                  </div>
                ) : filteredBookings.length === 0 ? (
                  <div className="mt-6 rounded-sm border border-[#DCDBD4] bg-white px-6 py-14 text-center">
                    <p className="text-sm font-medium text-[#171B1A]">
                      {bookingFilter === 'pending'
                        ? 'All caught up — no bookings waiting for confirmation.'
                        : 'No bookings match this filter.'}
                    </p>
                  </div>
                ) : (
                  <div className="mt-6 divide-y divide-[#DCDBD4] rounded-sm border border-[#DCDBD4] bg-white">
                    {filteredBookings.map((booking) => (
                      <article
                        key={booking.id}
                        className="grid grid-cols-1 gap-4 p-5 lg:grid-cols-12 lg:items-center lg:gap-6"
                      >
                        <div className="lg:col-span-4 min-w-0">
                          <p className="text-xs text-[#525B58]">
                            {TYPE_LABELS[booking.type]} ·{' '}
                            <span className="tabular-nums">{formatTime(booking.createdAt)}</span>
                          </p>
                          <h3 className="mt-1 text-base font-semibold text-[#171B1A] truncate">
                            {booking.customerName}
                          </h3>
                          {(booking.email || booking.phone) && (
                            <p className="mt-0.5 text-xs text-[#525B58] truncate tabular-nums">
                              {[booking.email, booking.phone].filter(Boolean).join(' · ')}
                            </p>
                          )}
                        </div>

                        <div className="lg:col-span-4 min-w-0">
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
                            <p className="mt-1.5 text-xs font-medium text-[#1E4D3B] tabular-nums">
                              {PAYMENT_OPTION_LABELS[booking.paymentOption]} ·{' '}
                              {PAYMENT_METHOD_LABELS[booking.paymentMethod]}
                              {typeof booking.downPaymentPhp === 'number' &&
                                ` · Down: ₱${booking.downPaymentPhp.toLocaleString('en-PH')}`}
                              {typeof booking.remainingBalancePhp === 'number' &&
                                booking.remainingBalancePhp > 0 &&
                                ` · Bal: ₱${booking.remainingBalancePhp.toLocaleString('en-PH')}`}
                              {booking.paymentReference &&
                                ` · Ref: ${booking.paymentReference}`}
                            </p>
                          )}
                        </div>

                        <div className="lg:col-span-4 flex flex-wrap items-center justify-between lg:justify-end gap-2">
                          {booking.status === 'new' && (
                            <button
                              type="button"
                              disabled={busyId === booking.id}
                              onClick={() => void handleStatusChange(booking.id, 'confirmed')}
                              className="inline-flex items-center gap-1.5 rounded-sm bg-[#1E4D3B] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#163B2D] transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>Confirm</span>
                            </button>
                          )}

                          <select
                            aria-label={`Status for ${booking.customerName}`}
                            value={booking.status}
                            disabled={busyId === booking.id}
                            onChange={(e) =>
                              void handleStatusChange(
                                booking.id,
                                e.target.value as BookingStatus
                              )
                            }
                            className="rounded-sm border border-[#CFCFC7] bg-[#F6F6F3] px-3 py-2 text-xs font-medium text-[#171B1A] focus:border-[#1E4D3B] focus:bg-white focus:outline-none disabled:opacity-50"
                          >
                            {(Object.keys(STATUS_LABELS) as BookingStatus[]).map((statusKey) => (
                              <option key={statusKey} value={statusKey}>
                                {STATUS_LABELS[statusKey]}
                              </option>
                            ))}
                          </select>

                          {confirmDeleteId === booking.id ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={busyId === booking.id}
                                onClick={() => void handleDeleteBooking(booking.id)}
                                className="rounded-sm bg-[#9E2A2B] px-2.5 py-2 text-xs font-semibold text-white hover:bg-[#7F2122] cursor-pointer disabled:opacity-50"
                              >
                                Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="rounded-sm border border-[#DCDBD4] px-2.5 py-2 text-xs text-[#525B58] hover:text-[#171B1A] cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(booking.id)}
                              aria-label={`Delete booking from ${booking.customerName}`}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-[#DCDBD4] text-[#525B58] hover:border-[#9E2A2B] hover:text-[#9E2A2B] transition-colors cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              /* Owner Access & Security Tab */
              <div className="space-y-8">
                <OwnerPasswordSettings
                  enabled={gateEnabled}
                  onChanged={(nextEnabled) => {
                    setGateEnabled(nextEnabled);
                    if (nextEnabled) setPasswordUnlocked(true);
                  }}
                />

                {/* Private Owner Link Card */}
                <div className="rounded-sm border border-[#DCDBD4] bg-white p-6">
                  <h2 className="font-display text-2xl font-bold tracking-tight text-[#171B1A]">
                    Your Private Owner Link
                  </h2>
                  <p className="mt-1 text-sm text-[#525B58]">
                    Bookmark this link to check new bookings directly. If anyone else opens it, they must request your confirmation below before gaining access.
                  </p>
                  <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <code className="flex-1 overflow-x-auto rounded-sm border border-[#DCDBD4] bg-[#F6F6F3] px-3.5 py-2.5 text-xs text-[#171B1A]">
                      {ownerUrl}
                    </code>
                    <button
                      type="button"
                      onClick={() => void handleCopyOwnerLink()}
                      className="inline-flex items-center justify-center gap-1.5 rounded-sm bg-[#1E4D3B] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#163B2D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {copiedLink ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copiedLink ? 'Copied' : 'Copy Link'}</span>
                    </button>
                  </div>
                </div>

                {/* Access Requests List */}
                <div>
                  <h3 className="font-display text-2xl font-bold tracking-tight text-[#171B1A]">
                    Access Requests
                  </h3>
                  {accessRequests.length === 0 ? (
                    <p className="mt-3 text-sm text-[#525B58]">
                      No access requests submitted yet.
                    </p>
                  ) : (
                    <div className="mt-4 divide-y divide-[#DCDBD4] rounded-sm border border-[#DCDBD4] bg-white">
                      {accessRequests.map((req) => (
                        <div
                          key={req.id}
                          className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                        >
                          <div className="min-w-0">
                            <p className="text-xs text-[#525B58]">
                              {req.status === 'pending'
                                ? 'Waiting for Approval'
                                : req.status === 'approved'
                                ? 'Approved'
                                : 'Declined'}{' '}
                              · <span className="tabular-nums">{formatTime(req.createdAt)}</span>
                            </p>
                            <p className="mt-1 text-base font-semibold text-[#171B1A] truncate">
                              {req.displayName}
                            </p>
                            <p className="text-xs text-[#525B58] truncate">{req.email}</p>
                            {req.note && (
                              <p className="mt-1.5 text-xs text-[#171B1A]">
                                Note: {req.note}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {req.status === 'pending' && (
                              <>
                                <button
                                  type="button"
                                  disabled={busyId === req.userId}
                                  onClick={() => void handleApproveRequest(req)}
                                  className="inline-flex items-center gap-1.5 rounded-sm bg-[#1E4D3B] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#163B2D] cursor-pointer disabled:opacity-50"
                                >
                                  <UserCheck className="h-3.5 w-3.5" />
                                  <span>Approve</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={busyId === req.userId}
                                  onClick={() => void handleDeclineRequest(req.userId)}
                                  className="inline-flex items-center gap-1.5 rounded-sm border border-[#9E2A2B] px-3.5 py-2 text-xs font-semibold text-[#9E2A2B] hover:bg-[#9E2A2B] hover:text-white cursor-pointer disabled:opacity-50"
                                >
                                  <UserX className="h-3.5 w-3.5" />
                                  <span>Decline</span>
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Approved Staff List */}
                <div>
                  <h3 className="font-display text-2xl font-bold tracking-tight text-[#171B1A]">
                    Approved Staff Access
                  </h3>
                  <div className="mt-4 divide-y divide-[#DCDBD4] rounded-sm border border-[#DCDBD4] bg-white">
                    <div className="flex items-center justify-between gap-4 p-5">
                      <div>
                        <p className="text-sm font-semibold text-[#171B1A]">Primary Owner</p>
                        <p className="text-xs text-[#525B58]">{ADMIN_EMAIL}</p>
                      </div>
                      <span className="text-xs font-medium text-[#1E4D3B]">Permanent</span>
                    </div>
                    {staffAdmins.map((staff) => (
                      <div
                        key={staff.id}
                        className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center"
                      >
                        <div>
                          <p className="text-sm font-semibold text-[#171B1A]">
                            {staff.displayName || 'Approved Staff'}
                          </p>
                          <p className="text-xs text-[#525B58]">
                            {staff.email} · Approved <span className="tabular-nums">{formatTime(staff.approvedAt)}</span>
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={busyId === staff.id}
                          onClick={() => void handleRevokeStaff(staff.id)}
                          className="self-start rounded-sm border border-[#9E2A2B] px-3 py-1.5 text-xs font-semibold text-[#9E2A2B] hover:bg-[#9E2A2B] hover:text-white transition-colors cursor-pointer disabled:opacity-50 sm:self-auto"
                        >
                          Revoke Access
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
