import {
  ClientRecord,
  VehicleRecord,
  TractorRecord,
  WorkTrackerItem,
  ExpenseItem,
  VehicleType,
  WorkStatus,
  DeliveryStatus,
  PaymentMode,
} from '../types/index.ts';

export const FIRESTORE_LIMITS = {
  ID_MAX: 128,
  NAME_MAX: 120,
  MOBILE_MAX: 20,
  ADDRESS_MAX: 300,
  DISTRICT_MAX: 80,
  AADHAAR_MAX: 24,
  VEHICLE_NO_MAX: 30,
  CHASSIS_MAX: 50,
  ENGINE_MAX: 50,
  DETAILS_MAX: 160,
  WORK_TYPE_MAX: 100,
  DATE_MAX: 30,
  CREATED_AT_MAX: 40,
  NOTES_MAX: 500,
  DESCRIPTION_MAX: 300,
  MODEL_MAX: 120,
  TRACTOR_NO_MAX: 40,
  VILLAGE_MAX: 100,
  HP_MAX: 40,
  FINANCER_MAX: 120,
  LOAN_ACC_MAX: 60,
  RTO_OFFICE_MAX: 100,
  CATEGORY_MAX: 80,
  YEAR_MIN: 1950,
  YEAR_MAX: 2100,
  AMOUNT_MAX: 10000000,
  TRACTOR_AMOUNT_MAX: 50000000,
} as const;

const VALID_VEHICLE_TYPES: readonly VehicleType[] = [
  'Tractor',
  'Commercial Trailer',
  'Two Wheeler',
  'Light Motor Vehicle (LMV)',
  'Heavy Goods Vehicle (HGV)',
  'Harvester / Agri Implements',
  'Auto Rickshaw',
];

const VALID_WORK_STATUSES: readonly WorkStatus[] = [
  'New',
  'In Progress',
  'Documents Pending',
  'RTO Inspection Done',
  'Completed',
  'Delivered',
];

const VALID_DOC_STATUSES: readonly VehicleRecord['documentStatus'][] = [
  'Verified',
  'Missing PUC',
  'Missing Insurance',
  'Original Submitted',
  'Cleared',
];

const VALID_DELIVERY_STATUSES: readonly DeliveryStatus[] = [
  'Booked',
  'PDI Completed',
  'In Showroom Yard',
  'Delivered',
  'Key Handover Complete',
];

const VALID_PAYMENT_MODES: readonly PaymentMode[] = [
  'Cash',
  'UPI / GPay / PhonePe',
  'NEFT / RTGS',
  'Cheque',
];

export function sanitizeDocId(rawId: string, prefix = 'REC'): string {
  const cleaned = String(rawId || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, FIRESTORE_LIMITS.ID_MAX);
  return cleaned.length > 0 ? cleaned : `${prefix}-${Date.now()}`;
}

export function clampString(val: unknown, maxLen: number, fallback = ''): string {
  const str = typeof val === 'string' ? val.trim() : val == null ? '' : String(val).trim();
  const value = str.length > 0 ? str : fallback;
  return value.slice(0, maxLen);
}

export function clampNumber(val: unknown, min: number, max: number, fallback = 0): number {
  const num = typeof val === 'number' ? val : Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

function pickEnum<T extends string>(val: unknown, allowed: readonly T[], fallback: T): T {
  return typeof val === 'string' && (allowed as readonly string[]).includes(val)
    ? (val as T)
    : fallback;
}

export function prepareClientPayload<TTime>(
  client: ClientRecord,
  ownerId: string,
  serverUpdatedAt: TTime
) {
  const id = sanitizeDocId(client.id, 'KA-CL');
  return {
    id,
    ownerId: clampString(ownerId, FIRESTORE_LIMITS.ID_MAX),
    clientName: clampString(client.clientName, FIRESTORE_LIMITS.NAME_MAX, 'Client'),
    mobileNumber: clampString(client.mobileNumber, FIRESTORE_LIMITS.MOBILE_MAX, '0000000000'),
    address: clampString(client.address, FIRESTORE_LIMITS.ADDRESS_MAX),
    district: clampString(client.district, FIRESTORE_LIMITS.DISTRICT_MAX, 'Belagavi'),
    aadhaarNumber: clampString(client.aadhaarNumber, FIRESTORE_LIMITS.AADHAAR_MAX),
    vehicleNumber: clampString(client.vehicleNumber, FIRESTORE_LIMITS.VEHICLE_NO_MAX, 'KA-PENDING'),
    vehicleType: pickEnum(client.vehicleType, VALID_VEHICLE_TYPES, 'Tractor'),
    chassisNumber: clampString(client.chassisNumber, FIRESTORE_LIMITS.CHASSIS_MAX),
    rcDetails: clampString(client.rcDetails, FIRESTORE_LIMITS.DETAILS_MAX),
    insuranceDetails: clampString(client.insuranceDetails, FIRESTORE_LIMITS.DETAILS_MAX),
    workDescription: clampString(
      client.workDescription,
      FIRESTORE_LIMITS.WORK_TYPE_MAX,
      'New Registration'
    ),
    registrationDate: clampString(
      client.registrationDate,
      FIRESTORE_LIMITS.DATE_MAX,
      new Date().toISOString().slice(0, 10)
    ),
    workStatus: pickEnum(client.workStatus, VALID_WORK_STATUSES, 'New'),
    notes: clampString(client.notes, FIRESTORE_LIMITS.NOTES_MAX),
    createdAt: clampString(
      client.createdAt,
      FIRESTORE_LIMITS.CREATED_AT_MAX,
      new Date().toISOString()
    ),
    serverUpdatedAt,
  };
}

export function prepareVehiclePayload<TTime>(
  vehicle: VehicleRecord,
  ownerId: string,
  serverUpdatedAt: TTime
) {
  const id = sanitizeDocId(vehicle.id, 'VEH');
  return {
    id,
    ownerId: clampString(ownerId, FIRESTORE_LIMITS.ID_MAX),
    vehicleNumber: clampString(vehicle.vehicleNumber, FIRESTORE_LIMITS.VEHICLE_NO_MAX, 'KA-PENDING'),
    ownerName: clampString(vehicle.ownerName, FIRESTORE_LIMITS.NAME_MAX, 'Owner'),
    model: clampString(vehicle.model, FIRESTORE_LIMITS.MODEL_MAX, 'Vehicle'),
    manufacturingYear: Math.round(
      clampNumber(vehicle.manufacturingYear, FIRESTORE_LIMITS.YEAR_MIN, FIRESTORE_LIMITS.YEAR_MAX, 2024)
    ),
    chassisNumber: clampString(vehicle.chassisNumber, FIRESTORE_LIMITS.CHASSIS_MAX),
    engineNumber: clampString(vehicle.engineNumber, FIRESTORE_LIMITS.ENGINE_MAX),
    vehicleType: pickEnum(vehicle.vehicleType, VALID_VEHICLE_TYPES, 'Tractor'),
    rcValidity: clampString(vehicle.rcValidity, FIRESTORE_LIMITS.DATE_MAX),
    insuranceExpiry: clampString(vehicle.insuranceExpiry, FIRESTORE_LIMITS.DATE_MAX),
    documentStatus: pickEnum(vehicle.documentStatus, VALID_DOC_STATUSES, 'Verified'),
    serverUpdatedAt,
  };
}

export function prepareTractorPayload<TTime>(
  tractor: TractorRecord,
  ownerId: string,
  serverUpdatedAt: TTime
) {
  const id = sanitizeDocId(tractor.id, 'TR');
  return {
    id,
    ownerId: clampString(ownerId, FIRESTORE_LIMITS.ID_MAX),
    tractorNumber: clampString(tractor.tractorNumber, FIRESTORE_LIMITS.TRACTOR_NO_MAX, id),
    model: clampString(tractor.model, FIRESTORE_LIMITS.MODEL_MAX, 'Tractor'),
    manufacturingYear: Math.round(
      clampNumber(tractor.manufacturingYear, FIRESTORE_LIMITS.YEAR_MIN, FIRESTORE_LIMITS.YEAR_MAX, 2026)
    ),
    chassisNumber: clampString(tractor.chassisNumber, FIRESTORE_LIMITS.CHASSIS_MAX),
    ownerName: clampString(tractor.ownerName, FIRESTORE_LIMITS.NAME_MAX, 'Customer'),
    ownerPhone: clampString(tractor.ownerPhone, FIRESTORE_LIMITS.MOBILE_MAX),
    village: clampString(tractor.village, FIRESTORE_LIMITS.VILLAGE_MAX),
    district: clampString(tractor.district, FIRESTORE_LIMITS.DISTRICT_MAX),
    exchangeDetails: {
      hasExchange: Boolean(tractor.exchangeDetails?.hasExchange),
      exchangeModel: clampString(tractor.exchangeDetails?.exchangeModel, FIRESTORE_LIMITS.MODEL_MAX),
      exchangeRegNo: clampString(
        tractor.exchangeDetails?.exchangeRegNo,
        FIRESTORE_LIMITS.VEHICLE_NO_MAX
      ),
      exchangeValuation: clampNumber(
        tractor.exchangeDetails?.exchangeValuation,
        0,
        FIRESTORE_LIMITS.TRACTOR_AMOUNT_MAX,
        0
      ),
    },
    newTractorDetails: {
      horsePower: clampString(tractor.newTractorDetails?.horsePower, FIRESTORE_LIMITS.HP_MAX),
      implementsAttached: clampString(
        tractor.newTractorDetails?.implementsAttached,
        FIRESTORE_LIMITS.DETAILS_MAX
      ),
      salePrice: clampNumber(
        tractor.newTractorDetails?.salePrice,
        0,
        FIRESTORE_LIMITS.TRACTOR_AMOUNT_MAX,
        0
      ),
    },
    loanDetails: {
      financer: clampString(tractor.loanDetails?.financer, FIRESTORE_LIMITS.FINANCER_MAX),
      loanAccountNumber: clampString(
        tractor.loanDetails?.loanAccountNumber,
        FIRESTORE_LIMITS.LOAN_ACC_MAX
      ),
      sanctionedAmount: clampNumber(
        tractor.loanDetails?.sanctionedAmount,
        0,
        FIRESTORE_LIMITS.TRACTOR_AMOUNT_MAX,
        0
      ),
      marginMoney: clampNumber(
        tractor.loanDetails?.marginMoney,
        0,
        FIRESTORE_LIMITS.TRACTOR_AMOUNT_MAX,
        0
      ),
      subsidyApplied: Boolean(tractor.loanDetails?.subsidyApplied),
      subsidyAmount: clampNumber(
        tractor.loanDetails?.subsidyAmount,
        0,
        FIRESTORE_LIMITS.TRACTOR_AMOUNT_MAX,
        0
      ),
    },
    deliveryStatus: pickEnum(tractor.deliveryStatus, VALID_DELIVERY_STATUSES, 'Booked'),
    deliveryDate: clampString(tractor.deliveryDate, FIRESTORE_LIMITS.DATE_MAX),
    serverUpdatedAt,
  };
}

export function prepareWorkItemPayload<TTime>(
  item: WorkTrackerItem,
  ownerId: string,
  serverUpdatedAt: TTime
) {
  const id = sanitizeDocId(item.id, 'WRK');
  const fees = clampNumber(item.fees, 0, FIRESTORE_LIMITS.AMOUNT_MAX, 0);
  const paidAmount = clampNumber(item.paidAmount, 0, FIRESTORE_LIMITS.AMOUNT_MAX, 0);
  const pendingAmount = clampNumber(
    item.pendingAmount ?? Math.max(0, fees - paidAmount),
    0,
    FIRESTORE_LIMITS.AMOUNT_MAX,
    0
  );
  return {
    id,
    ownerId: clampString(ownerId, FIRESTORE_LIMITS.ID_MAX),
    clientId: clampString(item.clientId, FIRESTORE_LIMITS.ID_MAX),
    clientName: clampString(item.clientName, FIRESTORE_LIMITS.NAME_MAX, 'Client'),
    vehicleNumber: clampString(item.vehicleNumber, FIRESTORE_LIMITS.VEHICLE_NO_MAX, 'KA-PENDING'),
    workType: clampString(item.workType, FIRESTORE_LIMITS.WORK_TYPE_MAX, 'New Registration'),
    applicationDate: clampString(
      item.applicationDate,
      FIRESTORE_LIMITS.DATE_MAX,
      new Date().toISOString().slice(0, 10)
    ),
    submissionDate: clampString(item.submissionDate, FIRESTORE_LIMITS.DATE_MAX),
    completionDate: clampString(item.completionDate, FIRESTORE_LIMITS.DATE_MAX),
    fees,
    paidAmount,
    pendingAmount,
    workStatus: pickEnum(item.workStatus, VALID_WORK_STATUSES, 'New'),
    rtoOffice: clampString(item.rtoOffice, FIRESTORE_LIMITS.RTO_OFFICE_MAX),
    serverUpdatedAt,
  };
}

export function prepareExpensePayload<TTime>(
  expense: ExpenseItem,
  ownerId: string,
  serverUpdatedAt: TTime
) {
  const id = sanitizeDocId(expense.id, 'EXP');
  return {
    id,
    ownerId: clampString(ownerId, FIRESTORE_LIMITS.ID_MAX),
    date: clampString(
      expense.date,
      FIRESTORE_LIMITS.DATE_MAX,
      new Date().toISOString().slice(0, 10)
    ),
    category: clampString(
      expense.category,
      FIRESTORE_LIMITS.CATEGORY_MAX,
      'RTO Govt Challan / Treasury'
    ),
    description: clampString(expense.description, FIRESTORE_LIMITS.DESCRIPTION_MAX, 'Expense'),
    amount: clampNumber(expense.amount, 0, FIRESTORE_LIMITS.AMOUNT_MAX, 0),
    paymentMode: pickEnum(expense.paymentMode, VALID_PAYMENT_MODES, 'Cash'),
    serverUpdatedAt,
  };
}
