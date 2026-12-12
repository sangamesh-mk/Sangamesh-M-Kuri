import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import type { PortfolioConfig } from './types/portfolio';
import { OWNER_EMAIL, isVerifiedOwnerUser, stripUndefinedDeep } from './utils/ownerAuth';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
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
    if (
      error instanceof Error &&
      error.message.includes('the client is offline')
    ) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

const PORTFOLIO_DOC_PATH = 'portfolio/main';
const MAX_FIRESTORE_SAFE_BYTES = 950_000;

export async function fetchPublishedPortfolio(): Promise<Partial<PortfolioConfig> | null> {
  try {
    const snap = await getDoc(doc(db, 'portfolio', 'main'));
    if (!snap.exists()) {
      return null;
    }
    const raw = snap.data() as Record<string, unknown>;
    return {
      profile: raw.profile as PortfolioConfig['profile'] | undefined,
      skillCategories: raw.skillCategories as
        | PortfolioConfig['skillCategories']
        | undefined,
      plannedSkills: raw.plannedSkills as
        | PortfolioConfig['plannedSkills']
        | undefined,
      projects: raw.projects as PortfolioConfig['projects'] | undefined,
      timeline: raw.timeline as PortfolioConfig['timeline'] | undefined,
      education: raw.education as PortfolioConfig['education'] | undefined,
      socialLinks: raw.socialLinks as
        | PortfolioConfig['socialLinks']
        | undefined,
      blogPosts: raw.blogPosts as PortfolioConfig['blogPosts'] | undefined,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.toLowerCase().includes('permission')) {
      handleFirestoreError(error, OperationType.GET, PORTFOLIO_DOC_PATH);
    }
    return null;
  }
}

export async function savePublishedPortfolio(
  config: PortfolioConfig
): Promise<void> {
  const user = auth.currentUser;
  if (!isVerifiedOwnerUser(user) || !user) {
    throw new Error(
      `Only the verified portfolio owner (${OWNER_EMAIL}) can save changes.`
    );
  }

  const sanitized = stripUndefinedDeep({
    profile: config.profile,
    skillCategories: config.skillCategories,
    plannedSkills: config.plannedSkills,
    projects: config.projects,
    timeline: config.timeline,
    education: config.education,
    socialLinks: config.socialLinks,
    blogPosts: config.blogPosts,
  });

  const approxBytes = new TextEncoder().encode(JSON.stringify(sanitized)).length;
  if (approxBytes > MAX_FIRESTORE_SAFE_BYTES) {
    throw new Error(
      'Portfolio data exceeds the 1 MB cloud storage limit (usually caused by a large uploaded certificate file). Use a smaller file or a verification link instead.'
    );
  }

  const ref = doc(db, 'portfolio', 'main');
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        ownerUid: user.uid,
        ...sanitized,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        ...sanitized,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, PORTFOLIO_DOC_PATH);
  }
}

export async function signInPortfolioOwner(): Promise<
  { ok: true } | { ok: false; error: string }
> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    if (!isVerifiedOwnerUser(result.user)) {
      await signOut(auth);
      return {
        ok: false,
        error: `Editing access is restricted to ${OWNER_EMAIL}. Signed out other account.`,
      };
    }
    return { ok: true };
  } catch (error) {
    const code =
      typeof error === 'object' && error !== null && 'code' in error
        ? String((error as { code?: unknown }).code)
        : '';
    if (code === 'auth/popup-closed-by-user') {
      return { ok: false, error: 'Google sign-in was cancelled.' };
    }
    if (code === 'auth/popup-blocked') {
      return {
        ok: false,
        error: 'Sign-in popup was blocked by your browser. Please allow popups and try again.',
      };
    }
    return {
      ok: false,
      error:
        error instanceof Error && error.message
          ? error.message
          : 'Could not complete Google sign-in.',
    };
  }
}

export async function signOutPortfolioOwner(): Promise<void> {
  await signOut(auth);
}

const VISITOR_STATS_PATH = 'analytics/profile_visits';

export async function fetchVisitorStatsFromFirestore(): Promise<{
  totalVisits: number;
  uniqueVisitors: number;
} | null> {
  try {
    const snap = await getDoc(doc(db, 'analytics', 'profile_visits'));
    if (!snap.exists()) {
      return null;
    }
    const data = snap.data() as Record<string, unknown>;
    const totalVisits =
      typeof data.totalVisits === 'number' && Number.isFinite(data.totalVisits)
        ? Math.max(0, Math.floor(data.totalVisits))
        : 0;
    const uniqueVisitors =
      typeof data.uniqueVisitors === 'number' &&
      Number.isFinite(data.uniqueVisitors)
        ? Math.max(0, Math.floor(data.uniqueVisitors))
        : 0;
    return { totalVisits, uniqueVisitors };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.toLowerCase().includes('permission')) {
      handleFirestoreError(error, OperationType.GET, VISITOR_STATS_PATH);
    }
    return null;
  }
}

export async function recordProfileVisitInFirestore(
  visitorId: string
): Promise<{
  totalVisits: number;
  uniqueVisitors: number;
  isNewUnique: boolean;
}> {
  const statsRef = doc(db, 'analytics', 'profile_visits');
  const visitorRef = doc(db, 'analytics_visitors', visitorId);

  try {
    return await runTransaction(db, async (tx) => {
      const [statsSnap, visitorSnap] = await Promise.all([
        tx.get(statsRef),
        tx.get(visitorRef),
      ]);

      let isNewUnique = false;
      if (!visitorSnap.exists()) {
        isNewUnique = true;
        tx.set(visitorRef, {
          visitorId,
          visitCount: 1,
          createdAt: serverTimestamp(),
          lastSeenAt: serverTimestamp(),
        });
      } else {
        const existingVisits =
          typeof visitorSnap.data()?.visitCount === 'number'
            ? Math.max(1, Math.floor(visitorSnap.data().visitCount))
            : 1;
        tx.update(visitorRef, {
          visitCount: existingVisits + 1,
          lastSeenAt: serverTimestamp(),
        });
      }

      if (!statsSnap.exists()) {
        tx.set(statsRef, {
          totalVisits: 1,
          uniqueVisitors: 1,
          lastVisitorId: visitorId,
          updatedAt: serverTimestamp(),
        });
        return {
          totalVisits: 1,
          uniqueVisitors: 1,
          isNewUnique: true,
        };
      }

      const prevTotal =
        typeof statsSnap.data()?.totalVisits === 'number'
          ? Math.max(0, Math.floor(statsSnap.data().totalVisits))
          : 0;
      const prevUnique =
        typeof statsSnap.data()?.uniqueVisitors === 'number'
          ? Math.max(0, Math.floor(statsSnap.data().uniqueVisitors))
          : 0;

      const nextTotal = prevTotal + 1;
      const nextUnique = prevUnique + (isNewUnique ? 1 : 0);

      tx.update(statsRef, {
        totalVisits: nextTotal,
        uniqueVisitors: nextUnique,
        lastVisitorId: visitorId,
        updatedAt: serverTimestamp(),
      });

      return {
        totalVisits: nextTotal,
        uniqueVisitors: nextUnique,
        isNewUnique,
      };
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.toLowerCase().includes('permission')) {
      handleFirestoreError(error, OperationType.WRITE, VISITOR_STATS_PATH);
    }
    throw error;
  }
}
