import { useEffect, useState } from 'react';
import { signInWithPopup } from 'firebase/auth';
import { Check, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { IMAGES, MENU_ITEMS, type MenuCategory } from '../data/northPointData';
import { ResilientImage } from './ResilientImage';
import { createBooking } from '../lib/bookings';
import { auth, googleProvider } from '../lib/firebase';
import {
  calculatePaymentAmounts,
  PAYMENT_METHOD_LABELS,
  type PaymentMethod,
  type PaymentOption,
} from '../lib/payments';
import { PaymentSelector } from './PaymentSelector';
import { useAuthUser } from '../lib/useAuthUser';

interface CafeSectionProps {
  onOpenBookings: () => void;
}

const CATEGORIES: MenuCategory[] = [
  'All',
  'Coffee',
  'Protein Shakes',
];

export function CafeSection({ onOpenBookings }: CafeSectionProps) {
  const { user } = useAuthUser();
  const [activeCategory, setActiveCategory] = useState<MenuCategory>('All');
  const [cart, setCart] = useState<Record<string, number>>({});
  const [orderOpen, setOrderOpen] = useState(false);
  const [pickupName, setPickupName] = useState('');
  const [pickupWindow, setPickupWindow] = useState('In 15 minutes');
  const [orderError, setOrderError] = useState('');
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState<string | null>(null);
  const [paymentOption, setPaymentOption] = useState<PaymentOption>('down_payment_50');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('gcash');
  const [paymentReference, setPaymentReference] = useState('');

  useEffect(() => {
    if (user && !pickupName && user.displayName) {
      setPickupName(user.displayName);
    }
  }, [user]);

  const visibleItems =
    activeCategory === 'All'
      ? MENU_ITEMS
      : MENU_ITEMS.filter((item) => item.category === activeCategory);

  const totalCount = Object.values(cart).reduce((sum, qty) => sum + qty, 0);
  const subtotal = Object.entries(cart).reduce((sum, [id, qty]) => {
    const found = MENU_ITEMS.find((item) => item.id === id);
    return sum + (found ? found.price * qty : 0);
  }, 0);

  const updateQty = (id: string, delta: number) => {
    setOrderPlaced(null);
    setCart((prev) => {
      const next = (prev[id] ?? 0) + delta;
      if (next <= 0) {
        const { [id]: _removed, ...rest } = prev;
        return rest;
      }
      return { ...prev, [id]: next };
    });
  };

  const handleSignInToOrder = async () => {
    setOrderError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setOrderError(
        err instanceof Error
          ? err.message
          : 'Unable to sign in with Google. Please try again.'
      );
    }
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setOrderError('Please log in with Google before placing a pickup order.');
      return;
    }
    if (!pickupName.trim()) {
      setOrderError('Enter a name for counter pickup.');
      return;
    }
    setOrderError('');
    setSubmittingOrder(true);

    const itemizedSummary = Object.entries(cart)
      .map(([id, qty]) => {
        const found = MENU_ITEMS.find((item) => item.id === id);
        return found ? `${qty}× ${found.name}` : null;
      })
      .filter(Boolean)
      .join(', ');

    const amounts = calculatePaymentAmounts(subtotal, paymentOption);

    try {
      await createBooking({
        type: 'cafe_order',
        customerName: pickupName.trim(),
        summary: itemizedSummary || `${totalCount} cafe item(s)`,
        details: `Pickup ready time: ${pickupWindow}. ${PAYMENT_METHOD_LABELS[paymentMethod]}.`,
        totalPhp: amounts.totalPhp,
        paymentOption,
        paymentMethod,
        downPaymentPhp: amounts.amountDueNowPhp,
        remainingBalancePhp: amounts.remainingBalancePhp,
        paymentReference: paymentMethod !== 'cash' ? paymentReference : undefined,
      });
      setOrderPlaced(
        paymentOption === 'down_payment_50'
          ? `Order saved for ${pickupName.trim()} (${pickupWindow}). 50% down payment: ₱${amounts.amountDueNowPhp.toLocaleString('en-PH')} via ${PAYMENT_METHOD_LABELS[paymentMethod]} · Remaining balance: ₱${amounts.remainingBalancePhp.toLocaleString('en-PH')} on pickup.`
          : `Order saved for ${pickupName.trim()} (${pickupWindow}). Full payment: ₱${amounts.totalPhp.toLocaleString('en-PH')} via ${PAYMENT_METHOD_LABELS[paymentMethod]}.`
      );
      setCart({});
      setPickupName('');
      setPaymentReference('');
    } catch {
      setOrderError('Could not save your order right now. Please try again.');
    } finally {
      setSubmittingOrder(false);
    }
  };

  return (
    <section id="cafe" className="border-b border-[#1A263A] bg-[#070C16] text-white">
      <div className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 sm:py-24">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-[0.06em] uppercase text-[#3B93FF]">
              Coffee &amp; Protein Shake Bar
            </p>
            <h2
              className="font-display mt-2 text-4xl sm:text-5xl font-bold leading-[1.02] tracking-tight text-white"
              style={{ textWrap: 'balance' }}
            >
              Freshly Brewed Coffee &amp; Protein Shakes
            </h2>
            <p className="mt-4 max-w-xl text-sm sm:text-base leading-relaxed text-[#A8B6C8]">
              Open to everyone—no membership required. Order ahead before your last set and we will have your coffee or protein shake waiting at the counter.
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="aspect-[4/3] w-full overflow-hidden rounded-sm border border-[#1A263A] bg-[#030508]">
              <ResilientImage
                src={IMAGES.foodSpread}
                alt="Freshly brewed coffee and protein shakes on a stone table at North Point Cafe"
                className="h-full w-full object-cover"
                fallbackIcon="cafe"
                fallbackLabel="Coffee & Protein Shakes"
              />
            </div>
          </div>
        </div>

        {/* Filter Bar + Order Bag Trigger */}
        <div className="mt-12 flex flex-col justify-between gap-4 border-b border-[#1A263A] pb-5 md:flex-row md:items-center">
          <div
            role="tablist"
            aria-label="Cafe menu categories"
            className="flex flex-wrap items-center gap-1 rounded-sm border border-[#1A263A] bg-[#0B121F] p-1"
          >
            {CATEGORIES.map((category) => {
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`rounded-sm px-3.5 py-2 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#1D6FE2] text-white shadow-xs'
                      : 'text-[#A8B6C8] hover:text-white'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setOrderOpen((open) => !open)}
            className="inline-flex items-center justify-center gap-2 rounded-sm border border-[#3B93FF] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1D6FE2] hover:border-[#1D6FE2] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="tabular-nums">
              Pickup Bag ({totalCount}){subtotal > 0 ? ` · ₱${subtotal.toLocaleString('en-PH')}` : ''}
            </span>
          </button>
        </div>

        {/* Inline Pickup Order Drawer Panel */}
        {orderOpen && (
          <div className="mt-6 rounded-sm border border-[#1A263A] bg-[#0B121F] p-6">
            <div className="flex items-center justify-between border-b border-[#1A263A] pb-4">
              <h3 className="font-display text-2xl font-bold tracking-tight text-white">
                Counter Pickup Summary
              </h3>
              <button
                type="button"
                onClick={() => setOrderOpen(false)}
                aria-label="Close pickup summary"
                className="inline-flex h-9 w-9 items-center justify-center rounded-sm text-[#A8B6C8] hover:bg-[#132033] hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {orderPlaced ? (
              <div className="mt-5 flex items-start gap-3 text-sm text-[#6FA8FF]">
                <Check className="mt-0.5 h-4 w-4 shrink-0" />
                <p>{orderPlaced}</p>
              </div>
            ) : totalCount === 0 ? (
              <p className="mt-5 text-sm text-[#A8B6C8]">
                Your pickup bag is empty. Select items from the menu below to reserve them for counter pickup.
              </p>
            ) : (
              <form onSubmit={handleCheckout} className="mt-5 grid grid-cols-1 gap-8 lg:grid-cols-12">
                <div className="lg:col-span-7 divide-y divide-[#1A263A]">
                  {Object.entries(cart).map(([id, qty]) => {
                    const item = MENU_ITEMS.find((entry) => entry.id === id);
                    if (!item) return null;
                    return (
                      <div key={id} className="flex items-center justify-between gap-4 py-3">
                        <div>
                          <p className="text-sm font-medium text-white">{item.name}</p>
                          <p className="text-xs text-[#A8B6C8] tabular-nums">
                            ₱{item.price.toLocaleString('en-PH')} each
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="inline-flex items-center border border-[#1A263A] bg-[#070C16] rounded-sm text-white">
                            <button
                              type="button"
                              onClick={() => updateQty(id, -1)}
                              aria-label={`Remove one ${item.name}`}
                              className="inline-flex h-8 w-8 items-center justify-center text-white hover:bg-[#132033] cursor-pointer"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-7 text-center text-xs font-semibold tabular-nums">
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQty(id, 1)}
                              aria-label={`Add one ${item.name}`}
                              className="inline-flex h-8 w-8 items-center justify-center text-white hover:bg-[#132033] cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <span className="w-20 text-right text-sm font-semibold text-white tabular-nums">
                            ₱{(item.price * qty).toLocaleString('en-PH')}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                  <div className="flex items-center justify-between pt-4 text-sm font-semibold text-white">
                    <span>Estimated Total (Pay at Counter)</span>
                    <span className="tabular-nums">₱{subtotal.toLocaleString('en-PH')}</span>
                  </div>
                </div>

                <div className="lg:col-span-5 flex flex-col justify-between gap-4">
                  <div className="space-y-4">
                    <div>
                      <label htmlFor="pickup-name" className="block text-xs font-medium text-white">
                        Name for Cup / Bag
                      </label>
                      <input
                        id="pickup-name"
                        type="text"
                        value={pickupName}
                        onChange={(e) => {
                          setPickupName(e.target.value);
                          if (orderError) setOrderError('');
                        }}
                        placeholder="e.g. Jordan"
                        className="mt-1.5 w-full rounded-sm border border-[#1A263A] bg-[#070C16] px-3 py-2.5 text-sm text-white placeholder:text-[#6E819A] focus:border-[#3B93FF] focus:outline-none"
                      />
                      {orderError && (
                        <p className="mt-1.5 text-xs text-[#F87171]">{orderError}</p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="pickup-window" className="block text-xs font-medium text-white">
                        Ready Time
                      </label>
                      <select
                        id="pickup-window"
                        value={pickupWindow}
                        onChange={(e) => setPickupWindow(e.target.value)}
                        className="mt-1.5 w-full rounded-sm border border-[#1A263A] bg-[#070C16] px-3 py-2.5 text-sm text-white focus:border-[#3B93FF] focus:outline-none"
                      >
                        <option>In 15 minutes</option>
                        <option>In 30 minutes</option>
                        <option>In 60 minutes (after class)</option>
                      </select>
                    </div>
                    <PaymentSelector
                      totalPhp={subtotal}
                      paymentOption={paymentOption}
                      onPaymentOptionChange={setPaymentOption}
                      paymentMethod={paymentMethod}
                      onPaymentMethodChange={setPaymentMethod}
                      paymentReference={paymentReference}
                      onPaymentReferenceChange={setPaymentReference}
                      idPrefix="cafe"
                      balanceNote="Pay at counter on pickup"
                      variant="dark"
                    />
                  </div>
                  <p className="text-xs text-[#A8B6C8]">
                    {user ? (
                      <>
                        Saved to your account for live status in{' '}
                        <button
                          type="button"
                          onClick={onOpenBookings}
                          className="font-medium text-[#6FA8FF] underline cursor-pointer"
                        >
                          My Bookings
                        </button>
                        .
                      </>
                    ) : (
                      <>
                        Customer login is required to place an order.{' '}
                        <button
                          type="button"
                          onClick={onOpenBookings}
                          className="font-medium text-[#6FA8FF] underline cursor-pointer"
                        >
                          Open Customer Login
                        </button>
                      </>
                    )}
                  </p>
                  {user ? (
                    <button
                      type="submit"
                      disabled={submittingOrder}
                      className="w-full rounded-sm bg-[#1D6FE2] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#175AB8] cursor-pointer disabled:opacity-60"
                    >
                      {submittingOrder ? 'Saving Order...' : 'Place Pickup Order'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void handleSignInToOrder()}
                      className="w-full rounded-sm bg-[#1D6FE2] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#175AB8] cursor-pointer"
                    >
                      Log In with Google to Order
                    </button>
                  )}
                </div>
              </form>
            )}
          </div>
        )}

        {/* Menu Grid */}
        <div className="mt-8 grid grid-cols-1 gap-x-10 gap-y-0 md:grid-cols-2">
          {visibleItems.map((item) => {
            const qty = cart[item.id] ?? 0;
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-3 border-b border-[#1A263A] py-6"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold text-white">{item.name}</h3>
                    <p className="mt-1 text-xs text-[#6FA8FF]">{item.meta}</p>
                  </div>
                  <span className="shrink-0 text-base font-semibold text-white tabular-nums">
                    ₱{item.price.toLocaleString('en-PH')}
                  </span>
                </div>
                <div className="flex items-end justify-between gap-6">
                  <p className="max-w-md text-sm leading-relaxed text-[#A8B6C8]">
                    {item.description}
                  </p>
                  {qty === 0 ? (
                    <button
                      type="button"
                      onClick={() => updateQty(item.id, 1)}
                      className="shrink-0 rounded-sm border border-[#2C3E5B] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:border-[#3B93FF] hover:bg-[#1D6FE2] whitespace-nowrap cursor-pointer"
                    >
                      Add
                    </button>
                  ) : (
                    <div className="inline-flex shrink-0 items-center rounded-sm border border-[#1D6FE2] bg-[#1D6FE2] text-white">
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, -1)}
                        aria-label={`Decrease quantity of ${item.name}`}
                        className="inline-flex h-7 w-7 items-center justify-center hover:bg-[#175AB8] cursor-pointer"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-6 text-center text-xs font-semibold tabular-nums">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, 1)}
                        aria-label={`Increase quantity of ${item.name}`}
                        className="inline-flex h-7 w-7 items-center justify-center hover:bg-[#175AB8] cursor-pointer"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
