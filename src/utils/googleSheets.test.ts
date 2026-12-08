import test from 'node:test';
import assert from 'node:assert/strict';
import { exportToGoogleSheets, GoogleSheetsApiError } from './googleSheets.ts';
import {
  INITIAL_CLIENTS,
  INITIAL_VEHICLES,
  INITIAL_TRACTORS,
  INITIAL_WORK_ITEMS,
  INITIAL_EXPENSES,
} from '../data/seedData.ts';

test('exportToGoogleSheets throws GoogleSheetsApiError with isInsufficientScopes on 403', async () => {
  const mockFetch = async () =>
    new Response(
      JSON.stringify({
        error: {
          code: 403,
          message: 'Request had insufficient authentication scopes.',
          status: 'PERMISSION_DENIED',
          details: [{ reason: 'ACCESS_TOKEN_SCOPE_INSUFFICIENT' }],
        },
      }),
      { status: 403, headers: { 'Content-Type': 'application/json' } }
    );

  await assert.rejects(
    () =>
      exportToGoogleSheets(
        'bad-token',
        INITIAL_CLIENTS,
        INITIAL_VEHICLES,
        INITIAL_TRACTORS,
        INITIAL_WORK_ITEMS,
        INITIAL_EXPENSES,
        mockFetch as typeof fetch
      ),
    (err: unknown) => {
      assert.ok(err instanceof GoogleSheetsApiError);
      assert.equal(err.status, 403);
      assert.equal(err.isInsufficientScopes, true);
      assert.equal(err.isUnauthorized, false);
      assert.match(err.message, /insufficient authentication scopes/i);
      return true;
    }
  );
});

test('exportToGoogleSheets creates and populates spreadsheet when API calls succeed', async () => {
  const calls: string[] = [];
  const mockFetch = async (input: RequestInfo | URL) => {
    const url = String(input);
    calls.push(url);
    if (url === 'https://sheets.googleapis.com/v4/spreadsheets') {
      return new Response(JSON.stringify({ spreadsheetId: 'sheet-123' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    return new Response(JSON.stringify({ totalUpdatedCells: 50 }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  };

  const res = await exportToGoogleSheets(
    'good-token',
    INITIAL_CLIENTS,
    INITIAL_VEHICLES,
    INITIAL_TRACTORS,
    INITIAL_WORK_ITEMS,
    INITIAL_EXPENSES,
    mockFetch as typeof fetch
  );

  assert.equal(res.spreadsheetId, 'sheet-123');
  assert.equal(res.spreadsheetUrl, 'https://docs.google.com/spreadsheets/d/sheet-123');
  assert.equal(calls.length, 2);
  assert.match(calls[1], /sheet-123\/values:batchUpdate$/);
});
