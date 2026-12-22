import {
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';

export type AccessRequestStatus = 'pending' | 'approved' | 'declined';

export interface AccessRequestRecord {
  id: string;
  userId: string;
  email: string;
  displayName: string;
  note?: string;
  status: AccessRequestStatus;
  createdAt: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface StaffAdminRecord {
  id: string;
  email: string;
  displayName?: string;
  approvedBy: string;
  approvedAt: Timestamp | null;
}

export async function submitAccessRequest(note?: string): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.email) {
    throw new Error('Please sign in with Google first.');
  }

  const path = `accessRequests/${user.uid}`;
  const displayName = (user.displayName || user.email.split('@')[0] || 'Staff').trim().slice(0, 100);
  const trimmedNote = (note ?? '').trim().slice(0, 300);

  const payload: Record<string, unknown> = {
    userId: user.uid,
    email: user.email.slice(0, 120),
    displayName,
    status: 'pending',
    createdAt: serverTimestamp(),
  };

  if (trimmedNote) {
    payload.note = trimmedNote;
  }

  try {
    await setDoc(doc(db, 'accessRequests', user.uid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteAccessRequest(userId: string): Promise<void> {
  const path = `accessRequests/${userId}`;
  try {
    await deleteDoc(doc(db, 'accessRequests', userId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function approveAccessRequest(request: AccessRequestRecord): Promise<void> {
  const owner = auth.currentUser;
  if (!owner) {
    throw new Error('Owner authentication required.');
  }

  const path = `admins/${request.userId}`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'admins', request.userId), {
      email: request.email.slice(0, 120),
      displayName: request.displayName.slice(0, 100),
      approvedBy: owner.uid,
      approvedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'accessRequests', request.userId), {
      status: 'approved',
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function declineAccessRequest(userId: string): Promise<void> {
  const path = `accessRequests/${userId}`;
  try {
    await updateDoc(doc(db, 'accessRequests', userId), {
      status: 'declined',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function revokeStaffAdmin(userId: string): Promise<void> {
  const path = `admins/${userId}`;
  try {
    await deleteDoc(doc(db, 'admins', userId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
