import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateClientId,
  calculatePendingAmount,
  checkDuplicateClient,
  calculateDashboardStats,
  cleanVehicleNumber,
  filterRecordsByPeriod,
} from './calculations.ts';
import { ClientRecord, VehicleRecord, TractorRecord, WorkTrackerItem, ExpenseItem } from '../types/index.ts';

test('generateClientId returns KA-CL-001 for empty client list', () => {
  const result = generateClientId([]);
  assert.equal(result, 'KA-CL-001');
});

test('generateClientId increments to next sequential ID correctly', () => {
  const mockClients: Partial<ClientRecord>[] = [
    { id: 'KA-CL-001' },
    { id: 'KA-CL-002' },
    { id: 'KA-CL-005' },
  ];
  const result = generateClientId(mockClients as ClientRecord[]);
  assert.equal(result, 'KA-CL-006');
});

test('calculatePendingAmount correctly calculates fees minus paid', () => {
  assert.equal(calculatePendingAmount(3500, 2000), 1500);
  assert.equal(calculatePendingAmount(5000, 5000), 0);
  assert.equal(calculatePendingAmount(2000, 3000), 0); // paid more than fees
  assert.equal(calculatePendingAmount(0, 0), 0);
});

test('cleanVehicleNumber trims and formats vehicle string', () => {
  assert.equal(cleanVehicleNumber('ka 01 ab 1234'), 'KA-01-AB-1234');
  assert.equal(cleanVehicleNumber('  KA-22-M-5678  '), 'KA-22-M-5678');
});

test('checkDuplicateClient identifies duplicate mobile and Aadhaar', () => {
  const existing: Partial<ClientRecord>[] = [
    {
      id: 'KA-CL-001',
      clientName: 'Basavaraj Patil',
      mobileNumber: '9845012345',
      aadhaarNumber: '123456789012',
      vehicleNumber: 'KA-01-AB-1234',
    },
  ];

  const dupMobile = checkDuplicateClient(existing as ClientRecord[], {
    mobileNumber: '98450 12345',
  });
  assert.match(dupMobile || '', /Mobile Number/i);

  const dupAadhaar = checkDuplicateClient(existing as ClientRecord[], {
    mobileNumber: '9900011122',
    aadhaarNumber: '1234-5678-9012',
  });
  assert.match(dupAadhaar || '', /Aadhaar Number/i);

  const dupVehicle = checkDuplicateClient(existing as ClientRecord[], {
    mobileNumber: '9900011122',
    vehicleNumber: 'KA 01 AB 1234',
  });
  assert.match(dupVehicle || '', /Vehicle KA-01-AB-1234 is already/i);

  const clean = checkDuplicateClient(existing as ClientRecord[], {
    mobileNumber: '9123456789',
    aadhaarNumber: '987654321098',
    vehicleNumber: 'KA-09-XY-9999',
  });
  assert.equal(clean, null);
});

test('calculateDashboardStats aggregates metrics accurately', () => {
  const clients: Partial<ClientRecord>[] = [
    { id: 'KA-CL-001', registrationDate: new Date().toISOString() },
  ];
  const vehicles: Partial<VehicleRecord>[] = [{ id: 'V-1' }];
  const tractors: Partial<TractorRecord>[] = [{ id: 'T-1' }, { id: 'T-2' }];
  const workItems: Partial<WorkTrackerItem>[] = [
    {
      id: 'W-1',
      fees: 4000,
      paidAmount: 2500,
      pendingAmount: 1500,
      workStatus: 'Completed',
    },
    {
      id: 'W-2',
      fees: 2000,
      paidAmount: 1000,
      pendingAmount: 1000,
      workStatus: 'Documents Pending',
    },
  ];
  const expenses: Partial<ExpenseItem>[] = [
    { id: 'E-1', amount: 800 },
    { id: 'E-2', amount: 200 },
  ];

  const stats = calculateDashboardStats(
    clients as ClientRecord[],
    vehicles as VehicleRecord[],
    tractors as TractorRecord[],
    workItems as WorkTrackerItem[],
    expenses as ExpenseItem[]
  );

  assert.equal(stats.totalClients, 1);
  assert.equal(stats.totalVehicles, 1);
  assert.equal(stats.totalTractors, 2);
  assert.equal(stats.completedWork, 1);
  assert.equal(stats.pendingDocuments, 1);
  assert.equal(stats.totalFeesBilled, 6000);
  assert.equal(stats.totalFeesCollected, 3500);
  assert.equal(stats.totalPendingFees, 2500);
  assert.equal(stats.totalExpenses, 1000);
  assert.equal(stats.netRevenue, 2500); // 3500 - 1000
});
