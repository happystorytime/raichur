export const REQUIRED_SHEETS_SCOPES = [
  'https://www.googleapis.com/auth/spreadsheets',
  'https://www.googleapis.com/auth/drive.file',
  'https://www.googleapis.com/auth/drive',
] as const;

export interface AuthErrorDetails {
  code: string;
  title: string;
  message: string;
  isUnauthorizedDomain: boolean;
  isInsufficientScopes?: boolean;
  isAuthExpired?: boolean;
  domain?: string;
}

export function getFirebaseAuthSettingsUrl(projectId: string): string {
  return `https://console.firebase.google.com/project/${encodeURIComponent(projectId)}/authentication/settings`;
}

export function hasRequiredSheetsScope(scopeString?: string | null): boolean {
  if (!scopeString) return false;
  const granted = scopeString
    .split(/\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return REQUIRED_SHEETS_SCOPES.some((required) => granted.includes(required));
}

export function parseAuthError(err: unknown, currentHostname?: string): AuthErrorDetails {
  const errorObj = err as {
    code?: string;
    message?: string;
    status?: number;
    isInsufficientScopes?: boolean;
    isUnauthorized?: boolean;
  } | null | undefined;
  const code = errorObj?.code || '';
  const rawMessage = errorObj?.message || 'Failed to sign in with Google.';

  if (code === 'auth/unauthorized-domain' || rawMessage.includes('auth/unauthorized-domain')) {
    const domain = currentHostname || 'this domain';
    return {
      code: 'auth/unauthorized-domain',
      title: 'Domain Not Authorized for Google Sign-In',
      message: `The current site address (${domain}) is not yet listed in your Firebase Authentication Authorized Domains.`,
      isUnauthorizedDomain: true,
      isInsufficientScopes: false,
      isAuthExpired: false,
      domain: currentHostname,
    };
  }

  if (
    errorObj?.isInsufficientScopes ||
    code === 'auth/insufficient-scopes' ||
    /insufficient authentication scopes|ACCESS_TOKEN_SCOPE_INSUFFICIENT/i.test(rawMessage)
  ) {
    return {
      code: 'auth/insufficient-scopes',
      title: 'Google Sheets Permission Required',
      message:
        'Your Google account is signed in, but permission to create and edit Google Sheets was not granted. Click "Grant Google Sheets Permission" below and check the Google Sheets access box on the Google prompt.',
      isUnauthorizedDomain: false,
      isInsufficientScopes: true,
      isAuthExpired: false,
    };
  }

  if (
    errorObj?.isUnauthorized ||
    errorObj?.status === 401 ||
    code === 'auth/token-expired' ||
    /invalid credentials|unauthenticated|request had invalid authentication credentials/i.test(rawMessage)
  ) {
    return {
      code: 'auth/token-expired',
      title: 'Google Sign-In Session Expired',
      message:
        'Your temporary Google Sheets access token has expired. Click "Reconnect Google Account" below to refresh access.',
      isUnauthorizedDomain: false,
      isInsufficientScopes: false,
      isAuthExpired: true,
    };
  }

  if (code === 'auth/popup-blocked' || rawMessage.includes('auth/popup-blocked')) {
    return {
      code: 'auth/popup-blocked',
      title: 'Sign-In Popup Blocked',
      message: 'Your browser blocked the Google Sign-In popup. Please allow popups for this site and try again.',
      isUnauthorizedDomain: false,
      isInsufficientScopes: false,
      isAuthExpired: false,
    };
  }

  if (
    code === 'auth/popup-closed-by-user' ||
    code === 'auth/cancelled-popup-request' ||
    rawMessage.includes('auth/popup-closed-by-user')
  ) {
    return {
      code: 'auth/popup-closed-by-user',
      title: 'Sign-In Cancelled',
      message: 'The Google Sign-In window was closed before completing login. Click "Sign in with Google" to try again.',
      isUnauthorizedDomain: false,
      isInsufficientScopes: false,
      isAuthExpired: false,
    };
  }

  return {
    code: code || 'auth/unknown',
    title: 'Google Sign-In Failed',
    message: rawMessage,
    isUnauthorizedDomain: false,
    isInsufficientScopes: false,
    isAuthExpired: false,
  };
}
