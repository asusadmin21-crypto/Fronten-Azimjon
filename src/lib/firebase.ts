import {
  browserLocalPersistence,
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  setPersistence,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type { TrackId } from '../types/learning';

export const ADMIN_EMAIL = 'asusadmin21@gmail.com';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
void setPersistence(auth, browserLocalPersistence).catch(() => {});
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export interface UserProfileDoc {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: 'student' | 'admin';
  status?: 'active' | 'invited';
  invitedBy?: string;
  studySeconds: number;
  completedLessons: string[];
  solvedLabs: string[];
  attemptedCount: number;
  correctCount: number;
  lastActiveAt?: Timestamp;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface TestAttemptDoc {
  uid: string;
  questionId: string;
  trackId: TrackId;
  selectedIndex: number;
  isCorrect: boolean;
  answeredAt?: Timestamp;
}

export interface CurriculumUpdateDoc {
  id: string;
  trackId: TrackId;
  title: string;
  summary: string;
  codeExample: string;
  authorUid: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

function makeInvitedDocId(email: string): string {
  return `invited_${email.trim().toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
}

function isInAppBrowser(): boolean {
  const ua = navigator.userAgent || '';
  return /Telegram|Instagram|FBAN|FBAV|WhatsApp|TikTok|BytedanceWebview|Musical_ly|Line|MicroMessenger|wv\)/i.test(
    ua
  );
}

function isAndroidDevice(): boolean {
  return /Android/i.test(navigator.userAgent || '');
}

function isIosDevice(): boolean {
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent || '') ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
}

function tryOpenInAndroidChrome(): void {
  try {
    const cleanUrl = window.location.href.replace(/^https?:\/\//i, '');
    window.location.href = `intent://${cleanUrl}#Intent;scheme=https;package=com.android.chrome;end`;
  } catch {
    // Ignore intent errors
  }
}

export async function signInWithGmail(): Promise<User | null> {
  if (isInAppBrowser()) {
    if (isAndroidDevice()) {
      tryOpenInAndroidChrome();
      throw new Error(
        "Telegram yoki Instagram ichida Gmail bilan kirib bo'lmaydi. Yuqori o'ng burchakdagi 3 nuqtani bosib 'Open in Chrome' orqali oching."
      );
    }
    throw new Error(
      "Telegram yoki Instagram ichida Gmail bilan kirib bo'lmaydi. Pastki o'ng burchakdagi Safari (kompas) belgisini bosib oching."
    );
  }

  try {
    const credential = await signInWithPopup(auth, googleProvider);
    return credential.user;
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code || '';
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      return null;
    }
    if (
      isIosDevice() ||
      isAndroidDevice() ||
      code === 'auth/popup-blocked' ||
      code === 'auth/operation-not-supported-in-this-environment' ||
      code === 'auth/internal-error'
    ) {
      await signInWithRedirect(auth, googleProvider);
      return null;
    }
    throw err;
  }
}

export async function completeRedirectSignIn(): Promise<User | null> {
  const result = await getRedirectResult(auth);
  return result?.user ?? null;
}
export async function signOutAccount(): Promise<void> {
  await signOut(auth);
}

export function isUserAdmin(user: User | null, profile: UserProfileDoc | null): boolean {
  if (!user || !user.emailVerified) return false;
  return user.email === ADMIN_EMAIL || profile?.role === 'admin';
}

export async function ensureUserProfile(user: User): Promise<UserProfileDoc> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const existing = snap.data() as UserProfileDoc;
      if (existing.status === 'invited') {
        await updateDoc(ref, {
          status: 'active',
          photoURL: user.photoURL ? user.photoURL.slice(0, 500) : existing.photoURL,
          lastActiveAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }).catch(() => {});
      }
      return existing;
    }

    const normalizedEmail = (user.email ?? 'user@gmail.com').trim().toLowerCase();
    const invitedId = makeInvitedDocId(normalizedEmail);
    const invitedRef = doc(db, 'users', invitedId);
    let invitedData: Partial<UserProfileDoc> | null = null;

    try {
      const invitedSnap = await getDoc(invitedRef);
      if (invitedSnap.exists()) {
        invitedData = invitedSnap.data() as UserProfileDoc;
      }
    } catch {
      // Ignore if invited lookup fails
    }

    const role: 'student' | 'admin' =
      user.email === ADMIN_EMAIL && user.emailVerified
        ? 'admin'
        : invitedData?.role === 'admin'
        ? 'admin'
        : 'student';

    const resolvedName =
      user.displayName?.trim() ||
      invitedData?.displayName?.trim() ||
      normalizedEmail.split('@')[0] ||
      'Learner';

    const payload: Record<string, unknown> = {
      uid: user.uid,
      email: normalizedEmail.slice(0, 200),
      displayName: resolvedName.slice(0, 120),
      role,
      status: 'active',
      studySeconds: 0,
      completedLessons: [],
      solvedLabs: [],
      attemptedCount: 0,
      correctCount: 0,
      lastActiveAt: serverTimestamp(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (user.photoURL) {
      payload.photoURL = user.photoURL.slice(0, 500);
    }

    await setDoc(ref, payload);
    if (invitedData) {
      await deleteDoc(invitedRef).catch(() => {});
    }

    const createdSnap = await getDoc(ref);
    return createdSnap.data() as UserProfileDoc;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function syncUserProgress(
  uid: string,
  patch: Partial<
    Pick<
      UserProfileDoc,
      'studySeconds' | 'completedLessons' | 'solvedLabs' | 'attemptedCount' | 'correctCount'
    >
  >
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      ...patch,
      lastActiveAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function loadUserTestAttempts(
  uid: string
): Promise<Record<string, TestAttemptDoc>> {
  const path = `users/${uid}/testAttempts`;
  try {
    const q = query(collection(db, 'users', uid, 'testAttempts'), limit(250));
    const snap = await getDocs(q);
    const map: Record<string, TestAttemptDoc> = {};
    snap.forEach((docSnap) => {
      const data = docSnap.data() as TestAttemptDoc;
      map[data.questionId] = data;
    });
    return map;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function recordLockedTestAttempt(
  uid: string,
  attempt: Omit<TestAttemptDoc, 'uid' | 'answeredAt'>,
  newTotals: { attemptedCount: number; correctCount: number }
): Promise<void> {
  const path = `users/${uid}/testAttempts/${attempt.questionId}`;
  try {
    const batch = writeBatch(db);
    const attemptRef = doc(db, 'users', uid, 'testAttempts', attempt.questionId);
    const userRef = doc(db, 'users', uid);

    batch.set(attemptRef, {
      uid,
      questionId: attempt.questionId,
      trackId: attempt.trackId,
      selectedIndex: attempt.selectedIndex,
      isCorrect: attempt.isCorrect,
      answeredAt: serverTimestamp(),
    });
    batch.update(userRef, {
      attemptedCount: newTotals.attemptedCount,
      correctCount: newTotals.correctCount,
      lastActiveAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchAllLearnersForAdmin(): Promise<UserProfileDoc[]> {
  const path = 'users';
  try {
    const q = query(collection(db, 'users'), orderBy('lastActiveAt', 'desc'), limit(150));
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => d.data() as UserProfileDoc);
    // Filter out stale invited docs if the real active user with same email already exists
    const activeEmails = new Set(
      list
        .filter((u) => !u.uid.startsWith('invited_'))
        .map((u) => u.email.trim().toLowerCase())
    );
    return list.filter(
      (u) => !u.uid.startsWith('invited_') || !activeEmails.has(u.email.trim().toLowerCase())
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminInviteLearnerByGmail(
  adminUid: string,
  input: { email: string; displayName: string; role: 'student' | 'admin' }
): Promise<UserProfileDoc> {
  const cleanEmail = input.email.trim().toLowerCase();
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error('To‘g‘ri Gmail manzilini kiriting (masalan: talaba@gmail.com).');
  }

  const existingLearners = await fetchAllLearnersForAdmin();
  if (existingLearners.some((l) => l.email.trim().toLowerCase() === cleanEmail)) {
    throw new Error('Ushbu Gmail manzili ro‘yxatda allaqachon mavjud.');
  }

  const invitedId = makeInvitedDocId(cleanEmail);
  const path = `users/${invitedId}`;
  const cleanName =
    input.displayName.trim().slice(0, 120) || cleanEmail.split('@')[0] || 'O‘quvchi';

  try {
    await setDoc(doc(db, 'users', invitedId), {
      uid: invitedId,
      email: cleanEmail.slice(0, 200),
      displayName: cleanName,
      role: input.role,
      status: 'invited',
      invitedBy: adminUid,
      studySeconds: 0,
      completedLessons: [],
      solvedLabs: [],
      attemptedCount: 0,
      correctCount: 0,
      lastActiveAt: serverTimestamp(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    const createdSnap = await getDoc(doc(db, 'users', invitedId));
    return createdSnap.data() as UserProfileDoc;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function adminDeleteLearnerProfile(
  targetUid: string,
  targetEmail: string
): Promise<void> {
  if (targetEmail.trim().toLowerCase() === ADMIN_EMAIL) {
    throw new Error('Asosiy admin hisobini o‘chirib bo‘lmaydi.');
  }
  const path = `users/${targetUid}`;
  try {
    await deleteDoc(doc(db, 'users', targetUid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function adminUpdateUserRole(
  targetUid: string,
  targetEmail: string,
  newRole: 'student' | 'admin'
): Promise<void> {
  if (targetEmail.toLowerCase() === ADMIN_EMAIL && newRole !== 'admin') {
    throw new Error('Asosiy admin hisobini oddiy foydalanuvchiga tushirib bo‘lmaydi.');
  }
  const path = `users/${targetUid}`;
  try {
    await updateDoc(doc(db, 'users', targetUid), {
      role: newRole,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminResetStudentAttempts(studentUid: string): Promise<void> {
  const path = `users/${studentUid}/testAttempts`;
  try {
    const snap = await getDocs(query(collection(db, 'users', studentUid, 'testAttempts'), limit(250)));
    const batch = writeBatch(db);
    snap.docs.forEach((d) => batch.delete(d.ref));
    batch.update(doc(db, 'users', studentUid), {
      attemptedCount: 0,
      correctCount: 0,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function adminResetFullStudentProgress(studentUid: string): Promise<void> {
  const path = `users/${studentUid}`;
  try {
    const snap = await getDocs(query(collection(db, 'users', studentUid, 'testAttempts'), limit(250)));
    const batch = writeBatch(db);
    snap.docs.forEach((d) => batch.delete(d.ref));
    batch.update(doc(db, 'users', studentUid), {
      studySeconds: 0,
      completedLessons: [],
      solvedLabs: [],
      attemptedCount: 0,
      correctCount: 0,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchCurriculumUpdates(): Promise<CurriculumUpdateDoc[]> {
  const path = 'curriculumUpdates';
  try {
    const q = query(collection(db, 'curriculumUpdates'), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as CurriculumUpdateDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminPublishCurriculumUpdate(
  authorUid: string,
  input: { trackId: TrackId; title: string; summary: string; codeExample: string }
): Promise<CurriculumUpdateDoc> {
  const id = `upd-${Date.now()}`;
  const path = `curriculumUpdates/${id}`;
  try {
    await setDoc(doc(db, 'curriculumUpdates', id), {
      id,
      trackId: input.trackId,
      title: input.title.trim().slice(0, 160),
      summary: input.summary.trim().slice(0, 2000),
      codeExample: input.codeExample.slice(0, 4000),
      authorUid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    const created = await getDoc(doc(db, 'curriculumUpdates', id));
    return created.data() as CurriculumUpdateDoc;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function adminEditCurriculumUpdate(
  updateId: string,
  input: { trackId: TrackId; title: string; summary: string; codeExample: string }
): Promise<void> {
  const path = `curriculumUpdates/${updateId}`;
  try {
    await updateDoc(doc(db, 'curriculumUpdates', updateId), {
      trackId: input.trackId,
      title: input.title.trim().slice(0, 160),
      summary: input.summary.trim().slice(0, 2000),
      codeExample: input.codeExample.slice(0, 4000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminDeleteCurriculumUpdate(updateId: string): Promise<void> {
  const path = `curriculumUpdates/${updateId}`;
  try {
    await deleteDoc(doc(db, 'curriculumUpdates', updateId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}