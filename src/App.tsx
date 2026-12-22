/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { collection, limit, onSnapshot, query, where } from 'firebase/firestore';
import { CafeSection } from './components/CafeSection';
import { CoachesAndFaq } from './components/CoachesAndFaq';
import { CustomerPortal } from './components/CustomerPortal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { HeroAndSpaces } from './components/HeroAndSpaces';
import { MembershipAndProof } from './components/MembershipAndProof';
import { OwnerPortal } from './components/OwnerPortal';
import { ScheduleSection } from './components/ScheduleSection';
import { VisitAndFooter } from './components/VisitAndFooter';
import { ADMIN_EMAIL, db } from './lib/firebase';
import { useAuthUser } from './lib/useAuthUser';

type ActiveRoute = 'site' | 'customer' | 'owner';

function resolveRoute(): ActiveRoute {
  const hash = window.location.hash.toLowerCase();
  const path = window.location.pathname.toLowerCase();
  if (hash === '#owner' || path === '/owner') return 'owner';
  if (
    hash === '#login' ||
    hash === '#bookings' ||
    hash === '#customer' ||
    path === '/login' ||
    path === '/bookings'
  ) {
    return 'customer';
  }
  return 'site';
}

export default function App() {
  const { user, authReady } = useAuthUser();
  const [selectedPlan, setSelectedPlan] = useState('All-Access Club');
  const [selectedBilling, setSelectedBilling] = useState('');
  const [route, setRoute] = useState<ActiveRoute>(resolveRoute);
  const [pendingAlerts, setPendingAlerts] = useState(0);

  useEffect(() => {
    const syncRoute = () => setRoute(resolveRoute());
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  // Live alert count for the signed-in primary owner when browsing the main website
  useEffect(() => {
    const isPrimaryOwner =
      authReady && user && user.emailVerified && user.email === ADMIN_EMAIL;
    if (!isPrimaryOwner || route === 'owner') {
      setPendingAlerts(0);
      return;
    }

    const q = query(
      collection(db, 'bookings'),
      where('status', '==', 'new'),
      limit(50)
    );
    const unsub = onSnapshot(
      q,
      (snap) => setPendingAlerts(snap.size),
      () => setPendingAlerts(0)
    );
    return unsub;
  }, [authReady, user, route]);

  const openCustomerPortal = () => {
    window.location.hash = '#login';
    setRoute('customer');
    window.scrollTo({ top: 0 });
  };

  const openOwnerPortal = () => {
    window.location.hash = '#owner';
    setRoute('owner');
    window.scrollTo({ top: 0 });
  };

  const backToWebsite = (sectionId?: string) => {
    const path = window.location.pathname.toLowerCase();
    if (path === '/owner' || path === '/login' || path === '/bookings') {
      window.history.pushState({}, '', sectionId ? `/#${sectionId}` : '/');
    } else {
      window.location.hash = sectionId ? `#${sectionId}` : '';
    }
    setRoute('site');
    if (sectionId) {
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0 });
    }
  };

  const scrollToVisit = () => {
    const el = document.getElementById('visit');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectPlan = (planName: string, billingLabel: string) => {
    setSelectedPlan(planName);
    setSelectedBilling(billingLabel);
    scrollToVisit();
  };

  if (route === 'owner') {
    return (
      <ErrorBoundary>
        <OwnerPortal
          onBackToSite={() => backToWebsite()}
          onOpenCustomerPortal={openCustomerPortal}
        />
      </ErrorBoundary>
    );
  }

  if (route === 'customer') {
    return (
      <ErrorBoundary>
        <CustomerPortal
          onBackToSite={backToWebsite}
          onOpenOwnerPortal={openOwnerPortal}
        />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[#F6F6F3] text-[#171B1A]">
        <Header
          onBookTour={scrollToVisit}
          onOpenBookings={openCustomerPortal}
        />
        <main>
          {pendingAlerts > 0 && (
            <div className="fixed bottom-4 right-4 z-40 max-w-xs rounded-sm border border-[#1E4D3B] bg-[#141918] px-4 py-3 text-white shadow-lg">
              <p className="text-xs font-medium tabular-nums">
                {pendingAlerts} new booking{pendingAlerts === 1 ? '' : 's'} need confirmation.
              </p>
              <button
                type="button"
                onClick={openOwnerPortal}
                className="mt-2 inline-flex rounded-sm bg-[#1E4D3B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#27634C] transition-colors cursor-pointer"
              >
                Open Owner Portal
              </button>
            </div>
          )}
          <HeroAndSpaces onJoinClick={scrollToVisit} />
          <CafeSection onOpenBookings={openCustomerPortal} />
          <ScheduleSection onOpenBookings={openCustomerPortal} />
          <MembershipAndProof onSelectPlan={handleSelectPlan} />
          <CoachesAndFaq />
          <VisitAndFooter
            selectedPlan={selectedPlan}
            selectedBilling={selectedBilling}
            onOpenBookings={openCustomerPortal}
            onOpenOwnerPortal={openOwnerPortal}
          />
        </main>
      </div>
    </ErrorBoundary>
  );
}
