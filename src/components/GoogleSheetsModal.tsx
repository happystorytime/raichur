import React, { useState } from 'react';
import {
  X,
  Cloud,
  CheckCircle2,
  ExternalLink,
  AlertCircle,
  FileSpreadsheet,
  RefreshCw,
  LogOut,
  Copy,
  Check,
  ShieldAlert,
  KeyRound,
} from 'lucide-react';
import { User } from 'firebase/auth';
import {
  googleSignIn,
  logout,
  clearCachedAccessToken,
  FIREBASE_PROJECT_ID,
} from '../services/firebaseAuth.ts';
import { exportToGoogleSheets } from '../utils/googleSheets.ts';
import { parseAuthError, getFirebaseAuthSettingsUrl, AuthErrorDetails } from '../utils/authErrors.ts';
import {
  ClientRecord,
  VehicleRecord,
  TractorRecord,
  WorkTrackerItem,
  ExpenseItem,
} from '../types/index.ts';

interface GoogleSheetsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  accessToken: string | null;
  onAuthSuccess: (user: User, token: string) => void;
  onLogoutSuccess: () => void;
  clients: ClientRecord[];
  vehicles: VehicleRecord[];
  tractors: TractorRecord[];
  workItems: WorkTrackerItem[];
  expenses: ExpenseItem[];
}

export const GoogleSheetsModal: React.FC<GoogleSheetsModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  accessToken,
  onAuthSuccess,
  onLogoutSuccess,
  clients,
  vehicles,
  tractors,
  workItems,
  expenses,
}) => {
  const [isSyncing, setIsSyncing] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [authError, setAuthError] = useState<AuthErrorDetails | null>(null);
  const [copiedDomain, setCopiedDomain] = useState(false);
  const [createdUrl, setCreatedUrl] = useState<string | null>(null);

  if (!isOpen) return null;

  const currentHostname = typeof window !== 'undefined' ? window.location.hostname : '';
  const firebaseAuthSettingsUrl = getFirebaseAuthSettingsUrl(FIREBASE_PROJECT_ID);

  const handleCopyDomain = async () => {
    const domainToCopy = authError?.domain || currentHostname;
    if (!domainToCopy) return;
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(domainToCopy);
        copied = true;
      }
    } catch {
      // Clipboard API may be blocked in embedded iframes; fall back below.
    }
    if (!copied) {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = domainToCopy;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        copied = document.execCommand('copy');
        document.body.removeChild(textarea);
      } catch {
        copied = false;
      }
    }
    if (copied) {
      setCopiedDomain(true);
      setTimeout(() => setCopiedDomain(false), 2000);
    }
  };

  const handleSignIn = async (forceConsent = false) => {
    setIsSigningIn(true);
    setErrorMsg(null);
    setAuthError(null);
    try {
      const res = await googleSignIn({ forceConsent });
      if (res) {
        onAuthSuccess(res.user, res.accessToken);
        if (!res.hasSheetsScope) {
          setAuthError(parseAuthError({ code: 'auth/insufficient-scopes' }, currentHostname));
        }
      }
    } catch (err: any) {
      console.error('Google sign in failed:', err);
      const parsed = parseAuthError(err, currentHostname);
      setAuthError(parsed);
      if (!parsed.isUnauthorizedDomain && !parsed.isInsufficientScopes && !parsed.isAuthExpired) {
        setErrorMsg(parsed.message);
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await logout();
      onLogoutSuccess();
      setCreatedUrl(null);
      setAuthError(null);
      setErrorMsg(null);
    } catch (err: any) {
      setErrorMsg('Failed to sign out');
    }
  };

  const handleExport = async () => {
    if (!accessToken) {
      setAuthError(parseAuthError({ code: 'auth/insufficient-scopes' }, currentHostname));
      return;
    }

    setIsSyncing(true);
    setErrorMsg(null);
    setAuthError(null);
    try {
      const result = await exportToGoogleSheets(
        accessToken,
        clients,
        vehicles,
        tractors,
        workItems,
        expenses
      );
      setCreatedUrl(result.spreadsheetUrl);
    } catch (err: any) {
      console.error('Export error:', err);
      const parsed = parseAuthError(err, currentHostname);
      if (parsed.isInsufficientScopes || parsed.isAuthExpired) {
        clearCachedAccessToken();
        if (currentUser) {
          onAuthSuccess(currentUser, '');
        }
        setAuthError(parsed);
      } else {
        setErrorMsg(err.message || 'Failed to export to Google Sheets.');
      }
    } finally {
      setIsSyncing(false);
    }
  };

  const needsPermissionGrant = Boolean(authError?.isInsufficientScopes || authError?.isAuthExpired);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full border border-slate-200 overflow-hidden my-6">
        {/* Header */}
        <div className="bg-emerald-800 p-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-700 rounded-lg">
              <Cloud className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-extrabold text-base tracking-tight">
                GOOGLE SHEETS INTEGRATION
              </h3>
              <p className="text-xs text-emerald-200">
                Live Cloud Sync • Open on Mobile & Laptop
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Google Sheets modal"
            className="p-1 rounded-lg text-emerald-200 hover:text-white hover:bg-emerald-700 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {authError?.isUnauthorizedDomain && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-3 text-xs text-amber-950">
              <div className="flex items-start gap-2.5">
                <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm text-amber-950">{authError.title}</h4>
                  <p className="text-amber-800 mt-1 leading-relaxed">{authError.message}</p>
                </div>
              </div>

              {currentHostname && (
                <div className="flex items-center justify-between gap-2 bg-white border border-amber-200 rounded-lg px-3 py-2">
                  <code className="font-mono text-[11px] font-bold text-slate-800 truncate">
                    {currentHostname}
                  </code>
                  <button
                    type="button"
                    onClick={handleCopyDomain}
                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold rounded-md transition shrink-0 cursor-pointer"
                  >
                    {copiedDomain ? (
                      <>
                        <Check className="w-3 h-3" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy Domain</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              <ol className="list-decimal pl-5 space-y-1 text-amber-900 leading-relaxed">
                <li>Open Firebase Authentication Settings using the button below.</li>
                <li>
                  Scroll to <strong>Authorized domains</strong>, click <strong>Add domain</strong>, and paste{' '}
                  <code className="font-mono bg-amber-100 px-1 rounded">{currentHostname || 'your domain'}</code>.
                </li>
                <li>Return here and click <strong>Sign in with Google</strong> again.</li>
              </ol>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <a
                  href={firebaseAuthSettingsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold rounded-lg transition"
                >
                  <span>Open Firebase Authorized Domains</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <span className="text-[11px] text-amber-800">
                  Tip: <strong>Download .xlsx</strong> works offline anytime without sign-in.
                </span>
              </div>
            </div>
          )}

          {needsPermissionGrant && authError && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-3 text-xs text-amber-950">
              <div className="flex items-start gap-2.5">
                <KeyRound className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm text-amber-950">{authError.title}</h4>
                  <p className="text-amber-800 mt-1 leading-relaxed">{authError.message}</p>
                </div>
              </div>

              <ol className="list-decimal pl-5 space-y-1 text-amber-900 leading-relaxed">
                <li>
                  Click <strong>Grant Google Sheets Permission</strong> below.
                </li>
                <li>
                  On Google&apos;s permission screen, make sure the box for{' '}
                  <strong>Google Sheets spreadsheets</strong> is checked before clicking{' '}
                  <strong>Continue</strong>.
                </li>
                <li>
                  Return here and click <strong>Create &amp; Sync to Google Sheets</strong>.
                </li>
              </ol>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleSignIn(true)}
                  disabled={isSigningIn}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold rounded-lg transition cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isSigningIn ? 'animate-spin' : ''}`} />
                  <span>
                    {isSigningIn
                      ? 'Opening Google Prompt...'
                      : authError.isAuthExpired
                        ? 'Reconnect Google Account'
                        : 'Grant Google Sheets Permission'}
                  </span>
                </button>
                <span className="text-[11px] text-amber-800">
                  Tip: <strong>Download .xlsx</strong> works offline anytime.
                </span>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-lg flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* If Not Signed In */}
          {!currentUser ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                <FileSpreadsheet className="w-7 h-7" />
              </div>
              <div>
                <h4 className="text-base font-bold text-slate-900">
                  Connect Your Google Account
                </h4>
                <p className="text-xs text-slate-500 max-w-xs mx-auto mt-1 leading-relaxed">
                  Sign in to create and sync your Karnataka RTO agent records, tractor showroom data, and financial reports directly into your Google Sheets.
                </p>
              </div>

              {/* Standard Google Sign-In Button */}
              <div className="pt-2 flex justify-center">
                <button
                  type="button"
                  onClick={() => handleSignIn(false)}
                  disabled={isSigningIn}
                  className="inline-flex items-center gap-3 px-5 py-2.5 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl border border-slate-300 shadow-sm transition cursor-pointer disabled:opacity-50"
                >
                  <svg className="w-4 h-4" viewBox="0 0 48 48">
                    <path
                      fill="#EA4335"
                      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                    />
                    <path
                      fill="#4285F4"
                      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                    />
                    <path
                      fill="#34A853"
                      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                    />
                  </svg>
                  <span>{isSigningIn ? 'Connecting...' : 'Sign in with Google'}</span>
                </button>
              </div>
            </div>
          ) : (
            /* Signed In User State */
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                <div className="flex items-center gap-3">
                  {currentUser.photoURL ? (
                    <img
                      src={currentUser.photoURL}
                      alt="Avatar"
                      className="w-10 h-10 rounded-full border border-slate-300"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center text-sm">
                      {currentUser.displayName?.[0] || 'U'}
                    </div>
                  )}
                  <div>
                    <div className="font-bold text-xs text-slate-900">
                      {currentUser.displayName || 'Google Account'}
                    </div>
                    <div className="text-[11px] text-slate-500">{currentUser.email}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="p-1.5 text-slate-400 hover:text-red-600 transition cursor-pointer"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>

              {/* Ready to Sync Details */}
              <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-4 space-y-2 text-xs">
                <div className="font-bold text-emerald-950 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Ready to Create &amp; Sync Worksheets</span>
                </div>
                <ul className="text-emerald-800 list-disc pl-5 space-y-1 text-[11px]">
                  <li>DASHBOARD (with live formula counters)</li>
                  <li>CLIENT_REGISTRATION ({clients.length} records)</li>
                  <li>VEHICLE_MANAGEMENT ({vehicles.length} records)</li>
                  <li>TRACTOR_SHOWROOM ({tractors.length} records)</li>
                  <li>WORK_TRACKER ({workItems.length} records)</li>
                  <li>EXPENSE_MANAGEMENT ({expenses.length} records)</li>
                  <li>REPORTS_SUMMARY</li>
                </ul>
              </div>

              {/* Created URL Button if already generated */}
              {createdUrl && (
                <div className="p-4 bg-emerald-100 border border-emerald-300 rounded-xl text-center space-y-2">
                  <div className="text-xs font-bold text-emerald-900">
                    🎉 Spreadsheet Created Successfully in your Google Drive!
                  </div>
                  <a
                    href={createdUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-lg shadow-sm transition"
                  >
                    <span>Open in Google Sheets</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              )}

              {/* Export Button */}
              {!accessToken ? (
                <button
                  type="button"
                  onClick={() => handleSignIn(true)}
                  disabled={isSigningIn}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md transition cursor-pointer disabled:opacity-50"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>
                    {isSigningIn
                      ? 'Opening Google Permission Prompt...'
                      : 'Authorize Google Sheets & Sync'}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleExport}
                  disabled={isSyncing}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md transition cursor-pointer disabled:opacity-50"
                >
                  {isSyncing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Creating &amp; Syncing to Google Sheets...</span>
                    </>
                  ) : (
                    <>
                      <Cloud className="w-4 h-4" />
                      <span>Create &amp; Sync to Google Sheets</span>
                    </>
                  )}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
