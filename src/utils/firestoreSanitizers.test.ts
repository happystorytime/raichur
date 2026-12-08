import test from 'node:test';
import assert from 'node:assert/strict';
import {
  sanitizeDocId,
  prepareClientPayload,
  prepareVehiclePayload,
  prepareTractorPayload,
  prepareWorkItemPayload,
  prepareExpensePayload,
  FIRESTORE_LIMITS,
} from './firestoreSanitizers.ts';
import {
  INITIAL_CLIENTS,
  INITIAL_VEHICLES,
  INITIAL_TRACTORS,
  INITIAL_WORK_ITEMS,
  INITIAL_EXPENSES,
} from '../data/seedData.ts';

test('sanitizeDocId strips invalid characters and caps length at 128', () => {
  assert.equal(sanitizeDocId('KA-CL/001?foo'), 'KA-CL_001_foo');
  assert.equal(sanitizeDocId('a'.repeat(200)).length, FIRESTORE_LIMITS.ID_MAX);
  assert.match(sanitizeDocId('   ', 'DOC'), /^DOC-/);
});

test('prepareClientPayload produces exact required keys and clamps long strings', () => {
  const client = {
    ...INITIAL_CLIENTS[0],
    notes: 'x'.repeat(800),
  };
  const payload = prepareClientPayload(client, 'uid-123', 'MOCK_TIME');
  assert.equal(payload.ownerId, 'uid-123');
  assert.equal(payload.notes.length, FIRESTORE_LIMITS.NOTES_MAX);
  assert.equal(payload.serverUpdatedAt, 'MOCK_TIME');
  assert.equal(Object.keys(payload).length, 18);
});

test('prepareVehiclePayload validates year range and keys', () => {
  const payload = prepareVehiclePayload(
    { ...INITIAL_VEHICLES[0], manufacturingYear: 1800 },
    'uid-123',
    'MOCK_TIME'
  );
  assert.equal(payload.manufacturingYear, FIRESTORE_LIMITS.YEAR_MIN);
  assert.equal(Object.keys(payload).length, 13);
});

test('prepareTractorPayload normalizes optional nested fields without undefined values', () => {
  const payload = prepareTractorPayload(INITIAL_TRACTORS[1], 'uid-123', 'MOCK_TIME');
  assert.equal(payload.exchangeDetails.hasExchange, false);
  assert.equal(payload.exchangeDetails.exchangeModel, '');
  assert.equal(payload.exchangeDetails.exchangeValuation, 0);
  assert.equal(payload.deliveryDate, '2026-11-09');
  assert.equal(Object.keys(payload).length, 16);
});

test('prepareWorkItemPayload clamps negative amounts to zero', () => {
  const payload = prepareWorkItemPayload(
    { ...INITIAL_WORK_ITEMS[0], fees: -100, paidAmount: -50, pendingAmount: -50 },
    'uid-123',
    'MOCK_TIME'
  );
  assert.equal(payload.fees, 0);
  assert.equal(payload.paidAmount, 0);
  assert.equal(payload.pendingAmount, 0);
  assert.equal(Object.keys(payload).length, 15);
});

test('prepareExpensePayload caps description length and negative amounts', () => {
  const payload = prepareExpensePayload(
    { ...INITIAL_EXPENSES[0], amount: -500, description: 'd'.repeat(500) },
    'uid-123',
    'MOCK_TIME'
  );
  assert.equal(payload.amount, 0);
  assert.equal(payload.description.length, FIRESTORE_LIMITS.DESCRIPTION_MAX);
  assert.equal(Object.keys(payload).length, 8);
});
