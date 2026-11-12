export type VehicleType =
  | 'Tractor'
  | 'Commercial Trailer'
  | 'Two Wheeler'
  | 'Light Motor Vehicle (LMV)'
  | 'Heavy Goods Vehicle (HGV)'
  | 'Harvester / Agri Implements'
  | 'Auto Rickshaw';

export type WorkStatus =
  | 'New'
  | 'In Progress'
  | 'Documents Pending'
  | 'RTO Inspection Done'
  | 'Completed'
  | 'Delivered';

export type WorkType =
  | 'New Registration'
  | 'RC Transfer'
  | 'Hypothecation Add / HP Endorsement'
  | 'Hypothecation Removal (HP Cancel)'
  | 'Fitness Certificate (FC)'
  | 'Re-Registration'
  | 'Driving License'
  | 'NOC (No Objection Certificate)'
  | 'Address Change'
  | 'Duplicate RC'
  | 'Green Tax & Permit Renewal';

export type DeliveryStatus =
  | 'Booked'
  | 'PDI Completed'
  | 'In Showroom Yard'
  | 'Delivered'
  | 'Key Handover Complete';

export type ExpenseCategory =
  | 'RTO Govt Challan / Treasury'
  | 'Inspection & Fitness Fee'
  | 'Showroom Rent & Maintenance'
  | 'Office Utilities & Electricity'
  | 'Staff Salary & Incentives'
  | 'Fuel / Yard Transport'
  | 'Printing & Stamp Papers'
  | 'Agent Liaison / Miscellaneous';

export type PaymentMode = 'Cash' | 'UPI / GPay / PhonePe' | 'NEFT / RTGS' | 'Cheque';

export interface ClientRecord {
  id: string; // e.g. KA-CL-001
  clientName: string;
  mobileNumber: string;
  address: string;
  district: string;
  aadhaarNumber: string;
  vehicleNumber: string;
  vehicleType: VehicleType;
  chassisNumber: string;
  rcDetails: string; // e.g. Valid, Hypothecated
  insuranceDetails: string; // e.g. Active, Expired
  workDescription: WorkType;
  registrationDate: string; // YYYY-MM-DD
  workStatus: WorkStatus;
  notes?: string;
  createdAt: string;
}

export interface VehicleRecord {
  id: string;
  vehicleNumber: string;
  ownerName: string;
  model: string;
  manufacturingYear: number;
  chassisNumber: string;
  engineNumber: string;
  vehicleType: VehicleType;
  rcValidity: string; // YYYY-MM-DD
  insuranceExpiry: string; // YYYY-MM-DD
  documentStatus: 'Verified' | 'Missing PUC' | 'Missing Insurance' | 'Original Submitted' | 'Cleared';
}

export interface TractorRecord {
  id: string;
  tractorNumber: string; // TR-2024-001 or KA Reg
  model: string;
  manufacturingYear: number;
  chassisNumber: string;
  ownerName: string;
  ownerPhone: string;
  village: string;
  district: string;
  exchangeDetails: {
    hasExchange: boolean;
    exchangeModel?: string;
    exchangeRegNo?: string;
    exchangeValuation?: number;
  };
  newTractorDetails: {
    horsePower: string;
    implementsAttached: string;
    salePrice: number;
  };
  loanDetails: {
    financer: string; // e.g. SBI Agri, Canara Bank, HDFC Kisan, Kotak
    loanAccountNumber: string;
    sanctionedAmount: number;
    marginMoney: number;
    subsidyApplied: boolean;
    subsidyAmount?: number;
  };
  deliveryStatus: DeliveryStatus;
  deliveryDate?: string;
}

export interface WorkTrackerItem {
  id: string;
  clientId?: string;
  clientName: string;
  vehicleNumber: string;
  workType: WorkType;
  applicationDate: string;
  submissionDate: string;
  completionDate?: string;
  fees: number;
  paidAmount: number;
  pendingAmount: number; // fees - paidAmount
  workStatus: WorkStatus;
  rtoOffice?: string; // e.g. KA-01 (Koramangala), KA-04 (Yeshwantpur), KA-09 (Mysuru), KA-22 (Belagavi)
}

export interface ExpenseItem {
  id: string;
  date: string;
  category: ExpenseCategory;
  description: string;
  amount: number;
  paymentMode: PaymentMode;
}

export interface DashboardMetrics {
  totalClients: number;
  totalVehicles: number;
  totalTractors: number;
  pendingDocuments: number;
  completedWork: number;
  pendingWork: number;
  todayEntries: number;
  totalFeesBilled: number;
  totalFeesCollected: number;
  totalPendingFees: number;
  totalExpenses: number;
  netRevenue: number;
}
