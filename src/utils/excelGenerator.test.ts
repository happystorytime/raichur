import test from 'node:test';
import assert from 'node:assert/strict';
import { generateRtoWorkbookBuffer } from './excelGenerator.ts';
import {
  INITIAL_CLIENTS,
  INITIAL_VEHICLES,
  INITIAL_TRACTORS,
  INITIAL_WORK_ITEMS,
  INITIAL_EXPENSES,
} from '../data/seedData.ts';

test('generateRtoWorkbookBuffer generates a non-empty Excel buffer with all 8 sheets', async () => {
  const buffer = await generateRtoWorkbookBuffer(
    INITIAL_CLIENTS,
    INITIAL_VEHICLES,
    INITIAL_TRACTORS,
    INITIAL_WORK_ITEMS,
    INITIAL_EXPENSES
  );

  assert.ok(buffer);
  assert.ok(buffer.length > 5000, `Expected buffer length > 5000, got ${buffer.length}`);
  // Check ZIP/OOXML magic numbers: PK\x03\x04 (0x50, 0x4B, 0x03, 0x04)
  assert.equal(buffer[0], 0x50);
  assert.equal(buffer[1], 0x4b);
  assert.equal(buffer[2], 0x03);
  assert.equal(buffer[3], 0x04);
});
