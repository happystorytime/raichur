import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseAuthError,
  getFirebaseAuthSettingsUrl,
  hasRequiredSheetsScope,
} from './authErrors.ts';
import { GoogleSheetsApiError } from './googleSheets.ts';

test('parseAuthError handles auth/unauthorized-domain with hostname', () => {
  const result = parseAuthError(
    { code: 'auth/unauthorized-domain', message: 'Firebase: Error (auth/unauthorized-domain).' },
    'ais-shared-example.run.app'
  );
  assert.equal(result.isUnauthorizedDomain, true);
  assert.equal(result.code, 'auth/unauthorized-domain');
  assert.equal(result.domain, 'ais-shared-example.run.app');
  assert.match(result.message, /ais-shared-example\.run\.app/);
});

test('parseAuthError handles auth/popup-blocked', () => {
  const result = parseAuthError({ code: 'auth/popup-blocked' });
  assert.equal(result.isUnauthorizedDomain, false);
  assert.equal(result.code, 'auth/popup-blocked');
  assert.match(result.message, /blocked the Google Sign-In popup/i);
});

test('parseAuthError handles auth/popup-closed-by-user', () => {
  const result = parseAuthError({ code: 'auth/popup-closed-by-user' });
  assert.equal(result.isUnauthorizedDomain, false);
  assert.equal(result.code, 'auth/popup-closed-by-user');
});

test('parseAuthError handles insufficient authentication scopes error', () => {
  const apiErr = new GoogleSheetsApiError(
    'Request had insufficient authentication scopes.',
    403,
    'ACCESS_TOKEN_SCOPE_INSUFFICIENT'
  );
  const result = parseAuthError(apiErr);
  assert.equal(result.isInsufficientScopes, true);
  assert.equal(result.isUnauthorizedDomain, false);
  assert.equal(result.code, 'auth/insufficient-scopes');
  assert.match(result.title, /Google Sheets Permission Required/i);
});

test('parseAuthError handles plain insufficient scopes error message', () => {
  const result = parseAuthError(new Error('Request had insufficient authentication scopes.'));
  assert.equal(result.isInsufficientScopes, true);
  assert.equal(result.code, 'auth/insufficient-scopes');
});

test('parseAuthError handles 401 token expiry', () => {
  const apiErr = new GoogleSheetsApiError('Request had invalid authentication credentials.', 401, 'UNAUTHENTICATED');
  const result = parseAuthError(apiErr);
  assert.equal(result.isAuthExpired, true);
  assert.equal(result.isInsufficientScopes, false);
  assert.equal(result.code, 'auth/token-expired');
});

test('hasRequiredSheetsScope validates spreadsheets and drive scopes', () => {
  assert.equal(
    hasRequiredSheetsScope('openid email profile https://www.googleapis.com/auth/spreadsheets'),
    true
  );
  assert.equal(
    hasRequiredSheetsScope('openid https://www.googleapis.com/auth/drive.file'),
    true
  );
  assert.equal(hasRequiredSheetsScope('openid email profile'), false);
  assert.equal(hasRequiredSheetsScope(''), false);
  assert.equal(hasRequiredSheetsScope(null), false);
});

test('getFirebaseAuthSettingsUrl constructs Firebase Console link', () => {
  assert.equal(
    getFirebaseAuthSettingsUrl('project-12bb4559-2c62-4429-bd9'),
    'https://console.firebase.google.com/project/project-12bb4559-2c62-4429-bd9/authentication/settings'
  );
});
