import {
  doc,
  getDoc,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';

const GATE_SETTINGS_PATH = 'settings/ownerGate';
const GATE_ADMIN_PATH = 'ownerGateAdmin/config';
const PASSCODES_COLLECTION = 'ownerPasscodes';

// Deterministic domain-separated salt for non-listable Firestore lookup IDs.
// Combined with 100,000 PBKDF2-SHA256 iterations to resist offline guessing.
const PBKDF2_SALT = 'north-point-cafe-gym-owner-gate-v1';
const PBKDF2_ITERATIONS = 100_000;

export async function deriveOwnerPasswordHash(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );

  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: encoder.encode(PBKDF2_SALT),
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );

  return Array.from(new Uint8Array(bits))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function isOwnerPasswordEnabled(): Promise<boolean> {
  try {
    const snap = await getDoc(doc(db, 'settings', 'ownerGate'));
    if (!snap.exists()) return false;
    return snap.data().enabled === true;
  } catch {
    return false;
  }
}

export async function verifyOwnerPassword(password: string): Promise<boolean> {
  if (!password) return false;
  const hashHex = await deriveOwnerPasswordHash(password);
  try {
    const snap = await getDoc(doc(db, PASSCODES_COLLECTION, hashHex));
    return snap.exists() && snap.data().enabled === true;
  } catch {
    return false;
  }
}

export async function setOwnerSecurityPassword(newPassword: string): Promise<void> {
  if (newPassword.length < 6) {
    throw new Error('Security password must be at least 6 characters long.');
  }
  if (newPassword.length > 128) {
    throw new Error('Security password must be 128 characters or fewer.');
  }

  const newHash = await deriveOwnerPasswordHash(newPassword);

  try {
    let oldHash: string | null = null;
    try {
      const adminSnap = await getDoc(doc(db, 'ownerGateAdmin', 'config'));
      if (adminSnap.exists() && typeof adminSnap.data().activeHash === 'string') {
        oldHash = adminSnap.data().activeHash;
      }
    } catch {
      // No existing password configured yet
    }

    const batch = writeBatch(db);

    if (oldHash && oldHash !== newHash) {
      batch.delete(doc(db, PASSCODES_COLLECTION, oldHash));
    }

    if (oldHash !== newHash) {
      batch.set(doc(db, PASSCODES_COLLECTION, newHash), {
        enabled: true,
        createdAt: serverTimestamp(),
      });
    }

    batch.set(doc(db, 'ownerGateAdmin', 'config'), {
      activeHash: newHash,
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'settings', 'ownerGate'), {
      enabled: true,
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, GATE_SETTINGS_PATH);
  }
}

export async function removeOwnerSecurityPassword(): Promise<void> {
  try {
    let oldHash: string | null = null;
    const adminSnap = await getDoc(doc(db, 'ownerGateAdmin', 'config'));
    if (adminSnap.exists() && typeof adminSnap.data().activeHash === 'string') {
      oldHash = adminSnap.data().activeHash;
    }

    const batch = writeBatch(db);
    if (oldHash) {
      batch.delete(doc(db, PASSCODES_COLLECTION, oldHash));
    }
    batch.delete(doc(db, 'ownerGateAdmin', 'config'));
    batch.set(doc(db, 'settings', 'ownerGate'), {
      enabled: false,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, GATE_ADMIN_PATH);
  }
}
