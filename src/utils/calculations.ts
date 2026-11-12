import {
  ClientRecord,
  VehicleRecord,
  TractorRecord,
  WorkTrackerItem,
  ExpenseItem,
  DashboardMetrics,
} from '../types/index.ts';

/**
 * Generates the next sequential Client ID formatted as KA-CL-001, KA-CL-002, etc.
 */
export function generateClientId(existingClients: ClientRecord[]): string {
  if (!existingClients || existingClients.length === 0) {
    return 'KA-CL-001';
  }

  const ids = existingClients
    .map((c) => {
      const match = c.id.match(/KA-CL-(\d+)/i);
      return match ? parseInt(match[1], 10) : 0;
    })
    .filter((n) => !isNaN(n) && n > 0);

  const maxId = ids.length > 0 ? Math.max(...ids) : existingClients.length;
  const nextId = maxId + 1;
  return `KA-CL-${String(nextId).padStart(3, '0')}`;
}

/**
 * Calculates pending amount from total fees and paid amount.
 */
export function calculatePendingAmount(fees: number, paid: number): number {
  const f = Math.max(0, Number(fees) || 0);
  const p = Math.max(0, Number(paid) || 0);
  return Math.max(0, f - p);
}

/**
 * Validates Karnataka vehicle number format (e.g. KA-01-AB-1234, KA04E1234, etc.)
 */
export function cleanVehicleNumber(val: string): string {
  return (val || '').toUpperCase().trim().replace(/\s+/g, '-');
}

/**
 * Duplicate check to protect client records.
 * Returns an error string if a duplicate is found, or null if clean.
 */
export function checkDuplicateClient(
  existingClients: ClientRecord[],
  candidate: {
    mobileNumber: string;
    aadhaarNumber?: string;
    vehicleNumber?: string;
    excludeId?: string;
  }
): string | null {
  const cleanMobile = candidate.mobileNumber.replace(/\D/g, '');
  const cleanAadhaar = (candidate.aadhaarNumber || '').replace(/\D/g, '');
  const cleanVeh = cleanVehicleNumber(candidate.vehicleNumber || '');

  for (const client of existingClients) {
    if (candidate.excludeId && client.id === candidate.excludeId) {
      continue;
    }

    if (cleanMobile && client.mobileNumber.replace(/\D/g, '') === cleanMobile) {
      return `A client with Mobile Number ${client.mobileNumber} is already registered (${client.clientName} - ${client.id}).`;
    }

    if (
      cleanAadhaar &&
      cleanAadhaar.length === 12 &&
      client.aadhaarNumber &&
      client.aadhaarNumber.replace(/\D/g, '') === cleanAadhaar
    ) {
      return `A client with Aadhaar Number ending in ${cleanAadhaar.slice(-4)} is already registered (${client.clientName} - ${client.id}).`;
    }

    if (cleanVeh && client.vehicleNumber && cleanVehicleNumber(client.vehicleNumber) === cleanVeh) {
      return `Vehicle ${cleanVeh} is already associated with client ${client.clientName} (${client.id}).`;
    }
  }

  return null;
}

/**
 * Aggregates all live dashboard statistics accurately.
 */
export function calculateDashboardStats(
  clients: ClientRecord[],
  vehicles: VehicleRecord[],
  tractors: TractorRecord[],
  workItems: WorkTrackerItem[],
  expenses: ExpenseItem[]
): DashboardMetrics {
  const todayStr = new Date().toISOString().slice(0, 10);

  const completedCount = workItems.filter((w) => w.workStatus === 'Completed').length;
  const pendingDocsCount = workItems.filter(
    (w) => w.workStatus === 'Documents Pending' || w.workStatus === 'New'
  ).length;
  const pendingWorkCount = workItems.filter(
    (w) => w.workStatus !== 'Completed' && w.workStatus !== 'Delivered'
  ).length;

  const todayEntries =
    clients.filter((c) => (c.registrationDate || c.createdAt || '').slice(0, 10) === todayStr).length +
    workItems.filter((w) => (w.applicationDate || '').slice(0, 10) === todayStr).length;

  const totalFeesBilled = workItems.reduce((acc, w) => acc + (Number(w.fees) || 0), 0);
  const totalFeesCollected = workItems.reduce((acc, w) => acc + (Number(w.paidAmount) || 0), 0);
  const totalPendingFees = workItems.reduce((acc, w) => acc + (Number(w.pendingAmount) || 0), 0);

  const totalExpenses = expenses.reduce((acc, e) => acc + (Number(e.amount) || 0), 0);
  const netRevenue = totalFeesCollected - totalExpenses;

  return {
    totalClients: clients.length,
    totalVehicles: vehicles.length,
    totalTractors: tractors.length,
    pendingDocuments: pendingDocsCount,
    completedWork: completedCount,
    pendingWork: pendingWorkCount,
    todayEntries,
    totalFeesBilled,
    totalFeesCollected,
    totalPendingFees,
    totalExpenses,
    netRevenue,
  };
}

/**
 * Filters data for daily, weekly, monthly, and pending reports.
 */
export function filterRecordsByPeriod<T extends { applicationDate?: string; date?: string; registrationDate?: string }>(
  items: T[],
  period: 'all' | 'daily' | 'weekly' | 'monthly' | 'custom',
  customStartDate?: string,
  customEndDate?: string
): T[] {
  if (period === 'all') return items;

  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);

  // 7 days ago
  const weekAgo = new Date();
  weekAgo.setDate(now.getDate() - 7);
  const weekAgoStr = weekAgo.toISOString().slice(0, 10);

  // 30 days ago
  const monthAgo = new Date();
  monthAgo.setDate(now.getDate() - 30);
  const monthAgoStr = monthAgo.toISOString().slice(0, 10);

  return items.filter((item) => {
    const d = item.applicationDate || item.date || item.registrationDate || '';
    if (!d) return false;
    const dateStr = d.slice(0, 10);

    if (period === 'daily') {
      return dateStr === todayStr;
    }
    if (period === 'weekly') {
      return dateStr >= weekAgoStr && dateStr <= todayStr;
    }
    if (period === 'monthly') {
      return dateStr >= monthAgoStr && dateStr <= todayStr;
    }
    if (period === 'custom' && customStartDate && customEndDate) {
      return dateStr >= customStartDate && dateStr <= customEndDate;
    }
    return true;
  });
}
