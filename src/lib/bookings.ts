import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  type Timestamp,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import type { PaymentMethod, PaymentOption } from './payments';

export type BookingType = 'tour' | 'class' | 'cafe_order';
export type BookingStatus = 'new' | 'confirmed' | 'completed' | 'cancelled';

export interface BookingRecord {
  id: string;
  type: BookingType;
  customerName: string;
  email?: string;
  phone?: string;
  summary: string;
  details?: string;
  totalPhp?: number;
  paymentOption?: PaymentOption;
  paymentMethod?: PaymentMethod;
  downPaymentPhp?: number;
  remainingBalancePhp?: number;
  paymentReference?: string;
  status: BookingStatus;
  userId?: string;
  createdAt: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface CreateBookingInput {
  type: BookingType;
  customerName: string;
  email?: string;
  phone?: string;
  summary: string;
  details?: string;
  totalPhp?: number;
  paymentOption?: PaymentOption;
  paymentMethod?: PaymentMethod;
  downPaymentPhp?: number;
  remainingBalancePhp?: number;
  paymentReference?: string;
}

const MAX_NAME = 100;
const MAX_EMAIL = 120;
const MAX_PHONE = 40;
const MAX_SUMMARY = 200;
const MAX_DETAILS = 1000;
const BOOKINGS_PATH = 'bookings';

function sanitizeString(value: string | undefined, maxLen: number): string {
  return (value ?? '').trim().slice(0, maxLen);
}

export async function createBooking(input: CreateBookingInput): Promise<string> {
  const customerName = sanitizeString(input.customerName, MAX_NAME);
  const summary = sanitizeString(input.summary, MAX_SUMMARY);

  if (!customerName || !summary) {
    throw new Error('Customer name and booking summary are required.');
  }

  const currentUid = auth.currentUser?.uid;
  if (!currentUid) {
    throw new Error('Please log in with Google before submitting a booking.');
  }

  const payload: Record<string, unknown> = {
    type: input.type,
    customerName,
    summary,
    status: 'new',
    createdAt: serverTimestamp(),
    userId: currentUid,
  };

  const email = sanitizeString(input.email, MAX_EMAIL);
  if (email) payload.email = email;

  const phone = sanitizeString(input.phone, MAX_PHONE);
  if (phone) payload.phone = phone;

  const details = sanitizeString(input.details, MAX_DETAILS);
  if (details) payload.details = details;

  if (typeof input.totalPhp === 'number' && Number.isFinite(input.totalPhp) && input.totalPhp >= 0 && input.totalPhp <= 1000000) {
    payload.totalPhp = Math.round(input.totalPhp);
  }

  if (input.paymentOption === 'down_payment_50' || input.paymentOption === 'full_payment') {
    payload.paymentOption = input.paymentOption;
  }

  if (
    input.paymentMethod === 'gcash' ||
    input.paymentMethod === 'maya' ||
    input.paymentMethod === 'bank_transfer' ||
    input.paymentMethod === 'cash'
  ) {
    payload.paymentMethod = input.paymentMethod;
  }

  if (
    typeof input.downPaymentPhp === 'number' &&
    Number.isFinite(input.downPaymentPhp) &&
    input.downPaymentPhp >= 0 &&
    input.downPaymentPhp <= 1000000
  ) {
    payload.downPaymentPhp = Math.round(input.downPaymentPhp);
  }

  if (
    typeof input.remainingBalancePhp === 'number' &&
    Number.isFinite(input.remainingBalancePhp) &&
    input.remainingBalancePhp >= 0 &&
    input.remainingBalancePhp <= 1000000
  ) {
    payload.remainingBalancePhp = Math.round(input.remainingBalancePhp);
  }

  const paymentReference = sanitizeString(input.paymentReference, 80);
  if (paymentReference) payload.paymentReference = paymentReference;

  try {
    const ref = await addDoc(collection(db, BOOKINGS_PATH), payload);
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, BOOKINGS_PATH);
  }
}

export async function fetchAllBookings(): Promise<BookingRecord[]> {
  try {
    const q = query(
      collection(db, BOOKINGS_PATH),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((snap) => {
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
        status: (data.status as BookingStatus) ?? 'new',
        createdAt: (data.createdAt as Timestamp) ?? null,
        updatedAt: (data.updatedAt as Timestamp) ?? null,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, BOOKINGS_PATH);
  }
}

export async function updateBookingStatus(
  bookingId: string,
  status: BookingStatus
): Promise<void> {
  const path = `${BOOKINGS_PATH}/${bookingId}`;
  try {
    await updateDoc(doc(db, BOOKINGS_PATH, bookingId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteBooking(bookingId: string): Promise<void> {
  const path = `${BOOKINGS_PATH}/${bookingId}`;
  try {
    await deleteDoc(doc(db, BOOKINGS_PATH, bookingId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
