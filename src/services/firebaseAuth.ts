import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  User,
  signOut,
} from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { hasRequiredSheetsScope } from '../utils/authErrors.ts';

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const FIREBASE_PROJECT_ID = firebaseConfig.projectId;
export const REQUIRED_SHEETS_SCOPE = 'https://www.googleapis.com/auth/spreadsheets';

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

function createGoogleProvider(options?: {
  includeSheetsScope?: boolean;
  forceConsent?: boolean;
  loginHint?: string | null;
}) {
  const provider = new GoogleAuthProvider();
  if (options?.includeSheetsScope) {
    provider.addScope(REQUIRED_SHEETS_SCOPE);
    const customParams: Record<string, string> = {
      prompt: options?.forceConsent ? 'consent' : 'select_account consent',
      include_granted_scopes: 'true',
    };
    if (options?.loginHint) {
      customParams.login_hint = options.loginHint;
    }
    provider.setCustomParameters(customParams);
  } else {
    provider.setCustomParameters({
      prompt: 'select_account',
    });
  }
  return provider;
}

// Cache the Google Sheets OAuth access token in memory only.
let cachedAccessToken: string | null = null;

export interface GoogleSignInResult {
  user: User;
  accessToken: string;
  hasSheetsScope: boolean;
}

export async function verifyTokenHasSheetsScope(accessToken: string): Promise<boolean | null> {
  try {
    const res = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(accessToken)}`
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { scope?: string };
    if (typeof data?.scope !== 'string') return null;
    return hasRequiredSheetsScope(data.scope);
  } catch {
    return null;
  }
}

export interface AuthStateSnapshot {
  user: User | null;
  accessToken: string | null;
  authReady: boolean;
}

// Initialize auth state listener. Preserves Firebase Auth user across reloads for Firestore sync,
// while keeping the Google Sheets OAuth access token strictly in memory.
export const initAuth = (onAuthChange: (state: AuthStateSnapshot) => void) => {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user) {
      onAuthChange({
        user,
        accessToken: cachedAccessToken,
        authReady: true,
      });
    } else {
      cachedAccessToken = null;
      onAuthChange({
        user: null,
        accessToken: null,
        authReady: true,
      });
    }
  });
};

// Sign in with Google for cross-device Firestore cloud sync (works across phones & laptops)
export const signInForCloudSync = async (): Promise<User> => {
  const provider = createGoogleProvider({ includeSheetsScope: false });
  const result = await signInWithPopup(auth, provider);
  return result.user;
};

// Sign in with Google requesting Google Sheets scope (also signs into Firebase Auth for Cloud Sync)
export const googleSignIn = async (
  options?: { forceConsent?: boolean }
): Promise<GoogleSignInResult | null> => {
  try {
    const provider = createGoogleProvider({
      includeSheetsScope: true,
      forceConsent: options?.forceConsent,
      loginHint: options?.forceConsent ? auth.currentUser?.email : undefined,
    });
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Failed to obtain Google access token');
    }

    const tokenCheck = await verifyTokenHasSheetsScope(credential.accessToken);
    const hasSheetsScope = tokenCheck !== false;

    cachedAccessToken = hasSheetsScope ? credential.accessToken : null;
    return {
      user: result.user,
      accessToken: hasSheetsScope ? credential.accessToken : '',
      hasSheetsScope,
    };
  } catch (error: any) {
    console.error('Sign in error:', error);
    throw error;
  }
};

export const getAccessToken = async (): Promise<string | null> => {
  return cachedAccessToken;
};

export const clearCachedAccessToken = () => {
  cachedAccessToken = null;
};

export const logout = async () => {
  await signOut(auth);
  cachedAccessToken = null;
};
