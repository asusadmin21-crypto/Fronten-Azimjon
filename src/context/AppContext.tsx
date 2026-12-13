import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
  collection,
  getDocs,
  query,
  where,
  limit,
} from 'firebase/firestore';
import {
  auth,
  db,
  emailToGrantId,
  handleFirestoreError,
  OperationType,
  PRIMARY_ADMIN_EMAIL,
  signInWithGoogle,
  signOutUser,
  testFirestoreConnection,
} from '../services/firebase';
import { TRANSLATIONS, type Translations } from '../i18n/translations';
import type { Language, ThemeMode, UserProfile, UserRole } from '../types/app';

export type ActiveSection = 'academy' | 'tutor' | 'workspace' | 'parent' | 'admin';

interface AppContextValue {
  lang: Language;
  setLang: (l: Language) => void;
  t: Translations;
  theme: ThemeMode;
  toggleTheme: () => void;
  activeSection: ActiveSection;
  setActiveSection: (s: ActiveSection) => void;
  firebaseUser: User | null;
  authReady: boolean;
  profile: UserProfile | null;
  effectiveRole: UserRole;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  markLessonCompleted: (lessonId: string) => Promise<void>;
  recordQuizAttempt: (questionId: string, trackId: string, selectedIndex: number, isCorrect: boolean) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(() => {
    const saved = localStorage.getItem('fc_lang');
    return saved === 'ru' || saved === 'en' ? saved : 'uz';
  });
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('fc_theme');
    return saved === 'dark' ? 'dark' : 'light';
  });
  const [activeSection, setActiveSection] = useState<ActiveSection>('academy');
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [effectiveRole, setEffectiveRole] = useState<UserRole>('student');

  useEffect(() => {
    testFirestoreConnection();
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('fc_theme', theme);
  }, [theme]);

  const setLang = useCallback((nextLang: Language) => {
    setLangState(nextLang);
    localStorage.setItem('fc_lang', nextLang);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const syncUserProfile = useCallback(async (user: User) => {
    const email = (user.email || '').toLowerCase();
    const userRef = doc(db, 'users', user.uid);

    // Determine authoritative role from Admin record / TeacherGrant / ParentLink
    let detectedRole: UserRole = 'student';
    if (email === PRIMARY_ADMIN_EMAIL && user.emailVerified) {
      detectedRole = 'admin';
    } else {
      try {
        const adminSnap = await getDoc(doc(db, 'admins', user.uid));
        if (adminSnap.exists()) {
          detectedRole = 'admin';
        }
      } catch {
        // Non-admin
      }
    }

    if (detectedRole !== 'admin' && email) {
      try {
        const grantSnap = await getDoc(doc(db, 'teacherGrants', emailToGrantId(email)));
        if (grantSnap.exists() && grantSnap.data().status === 'active') {
          detectedRole = 'teacher';
        }
      } catch {
        // Not a teacher
      }
    }

    if (detectedRole === 'student' && email) {
      try {
        const parentLinksSnap = await getDocs(
          query(collection(db, 'parentLinks'), where('parentUid', '==', user.uid), limit(1))
        );
        if (!parentLinksSnap.empty) {
          detectedRole = 'parent';
        } else {
          const rosterAsParent = await getDocs(
            query(collection(db, 'studentsRoster'), where('parentEmail', '==', email), limit(1))
          );
          const rosterAsStudent = await getDocs(
            query(collection(db, 'studentsRoster'), where('studentEmail', '==', email), limit(1))
          );
          if (!rosterAsParent.empty && rosterAsStudent.empty) {
            detectedRole = 'parent';
          }
        }
      } catch {
        // Ignore if not linked
      }
    }

    try {
      const snap = await getDoc(userRef);
      if (!snap.exists()) {
        const newProfile: UserProfile = {
          uid: user.uid,
          email,
          displayName: (user.displayName || email.split('@')[0] || 'Learner').slice(0, 120),
          photoURL: user.photoURL || '',
          role: detectedRole,
          studySeconds: 0,
          completedLessons: [],
          solvedLabs: [],
          attemptedCount: 0,
          correctCount: 0,
          dailyPoints: 0,
          lastActiveAt: serverTimestamp(),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        await setDoc(userRef, newProfile);
        setProfile(newProfile);
        setEffectiveRole(detectedRole);
      } else {
        const existingData = snap.data() as UserProfile;
        const resolvedRole =
          detectedRole === 'admin' || detectedRole === 'teacher'
            ? detectedRole
            : existingData.role === 'parent'
            ? 'parent'
            : detectedRole;

        if (resolvedRole !== existingData.role) {
          await updateDoc(userRef, {
            role: resolvedRole,
            lastActiveAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        setProfile({ ...existingData, role: resolvedRole });
        setEffectiveRole(resolvedRole);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        await syncUserProfile(user);
      } else {
        setProfile(null);
        setEffectiveRole('student');
      }
      setAuthReady(true);
    });
    return unsub;
  }, [syncUserProfile]);

  const refreshProfile = useCallback(async () => {
    if (firebaseUser) {
      await syncUserProfile(firebaseUser);
    }
  }, [firebaseUser, syncUserProfile]);

  const loginWithGoogle = useCallback(async () => {
    await signInWithGoogle();
  }, []);

  const logout = useCallback(async () => {
    await signOutUser();
    setActiveSection('academy');
  }, []);

  const markLessonCompleted = useCallback(
    async (lessonId: string) => {
      if (!firebaseUser || !profile) return;
      if (profile.completedLessons.includes(lessonId)) return;
      const nextLessons = [...profile.completedLessons, lessonId].slice(0, 100);
      const nextPoints = (profile.dailyPoints || 0) + 10;
      try {
        await updateDoc(doc(db, 'users', firebaseUser.uid), {
          completedLessons: nextLessons,
          dailyPoints: nextPoints,
          lastActiveAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setProfile({ ...profile, completedLessons: nextLessons, dailyPoints: nextPoints });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${firebaseUser.uid}`);
      }
    },
    [firebaseUser, profile]
  );

  const recordQuizAttempt = useCallback(
    async (questionId: string, trackId: string, selectedIndex: number, isCorrect: boolean) => {
      if (!firebaseUser || !profile) return;
      const attemptRef = doc(db, 'users', firebaseUser.uid, 'testAttempts', questionId);
      try {
        const existingAttempt = await getDoc(attemptRef);
        if (!existingAttempt.exists()) {
          await setDoc(attemptRef, {
            uid: firebaseUser.uid,
            questionId,
            trackId,
            selectedIndex,
            isCorrect,
            answeredAt: serverTimestamp(),
          });
          const nextAttempted = (profile.attemptedCount || 0) + 1;
          const nextCorrect = (profile.correctCount || 0) + (isCorrect ? 1 : 0);
          const nextPoints = (profile.dailyPoints || 0) + (isCorrect ? 15 : 3);
          await updateDoc(doc(db, 'users', firebaseUser.uid), {
            attemptedCount: nextAttempted,
            correctCount: nextCorrect,
            dailyPoints: nextPoints,
            lastActiveAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setProfile({
            ...profile,
            attemptedCount: nextAttempted,
            correctCount: nextCorrect,
            dailyPoints: nextPoints,
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${firebaseUser.uid}/testAttempts/${questionId}`);
      }
    },
    [firebaseUser, profile]
  );

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        t: TRANSLATIONS[lang],
        theme,
        toggleTheme,
        activeSection,
        setActiveSection,
        firebaseUser,
        authReady,
        profile,
        effectiveRole,
        loginWithGoogle,
        logout,
        refreshProfile,
        markLessonCompleted,
        recordQuizAttempt,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
