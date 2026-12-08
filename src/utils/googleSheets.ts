import {
  ClientRecord,
  VehicleRecord,
  TractorRecord,
  WorkTrackerItem,
  ExpenseItem,
} from '../types/index.ts';

export interface GoogleSheetsExportResult {
  spreadsheetId: string;
  spreadsheetUrl: string;
}

export class GoogleSheetsApiError extends Error {
  status: number;
  reason?: string;
  isInsufficientScopes: boolean;
  isUnauthorized: boolean;

  constructor(message: string, status: number, reason?: string) {
    super(message);
    this.name = 'GoogleSheetsApiError';
    this.status = status;
    this.reason = reason;
    this.isInsufficientScopes =
      (status === 403 &&
        (reason === 'ACCESS_TOKEN_SCOPE_INSUFFICIENT' ||
          /insufficient authentication scopes|insufficient.*scope/i.test(message))) ||
      /insufficient authentication scopes/i.test(message);
    this.isUnauthorized = status === 401;
  }
}

async function parseGoogleSheetsError(res: Response, fallbackMessage: string): Promise<GoogleSheetsApiError> {
  const errorData = await res.json().catch(() => ({}));
  const message = errorData?.error?.message || `${fallbackMessage}: ${res.statusText || res.status}`;
  const reason = errorData?.error?.details?.[0]?.reason || errorData?.error?.status;
  return new GoogleSheetsApiError(message, res.status, reason);
}

export async function exportToGoogleSheets(
  accessToken: string,
  clients: ClientRecord[],
  vehicles: VehicleRecord[],
  tractors: TractorRecord[],
  workItems: WorkTrackerItem[],
  expenses: ExpenseItem[],
  fetchFn: typeof fetch = fetch
): Promise<GoogleSheetsExportResult> {
  const timestamp = new Date().toISOString().slice(0, 10);
  const title = `Karnataka RTO & Tractor Showroom ERP - ${timestamp}`;

  // 1. Create spreadsheet with all sheets
  const createRes = await fetchFn('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: { title },
      sheets: [
        { properties: { title: 'DASHBOARD' } },
        { properties: { title: 'CLIENT_REGISTRATION' } },
        { properties: { title: 'VEHICLE_MANAGEMENT' } },
        { properties: { title: 'TRACTOR_SHOWROOM' } },
        { properties: { title: 'WORK_TRACKER' } },
        { properties: { title: 'EXPENSE_MANAGEMENT' } },
        { properties: { title: 'REPORTS_SUMMARY' } },
      ],
    }),
  });

  if (!createRes.ok) {
    throw await parseGoogleSheetsError(createRes, 'Failed to create Google Sheet');
  }

  const sheetData = await createRes.json();
  const spreadsheetId = sheetData.spreadsheetId;
  const spreadsheetUrl = `https://docs.google.com/spreadsheets/d/${spreadsheetId}`;

  // 2. Prepare value batches
  // DASHBOARD Values
  const dashboardValues = [
    ['KARNATAKA RTO AGENT & TRACTOR SHOWROOM ERP', '', '', '', ''],
    ['Executive Management Dashboard & Live KPI Center', '', '', '', ''],
    ['', '', '', '', ''],
    ['📊 OPERATIONAL RECORDS SUMMARY', '', '', '💰 FINANCIAL SUMMARY', ''],
    ['Total Registered Clients', `=COUNTA(CLIENT_REGISTRATION!A4:A${Math.max(10, clients.length + 10)})`, '', 'Total RTO Fees Billed', `=SUM(WORK_TRACKER!G4:G${Math.max(10, workItems.length + 10)})`],
    ['Total Vehicles Managed', `=COUNTA(VEHICLE_MANAGEMENT!A4:A${Math.max(10, vehicles.length + 10)})`, '', 'Total Fees Collected', `=SUM(WORK_TRACKER!H4:H${Math.max(10, workItems.length + 10)})`],
    ['Tractor Showroom Records', `=COUNTA(TRACTOR_SHOWROOM!A4:A${Math.max(10, tractors.length + 10)})`, '', 'Total Client Pending Amount', `=SUM(WORK_TRACKER!I4:I${Math.max(10, workItems.length + 10)})`],
    ['Pending Documents', `=COUNTIF(CLIENT_REGISTRATION!M4:M${Math.max(10, clients.length + 10)}, "*Documents Pending*")`, '', 'Total Expenses', `=SUM(EXPENSE_MANAGEMENT!D4:D${Math.max(10, expenses.length + 10)})`],
    ['Completed Work Orders', `=COUNTIF(WORK_TRACKER!J4:J${Math.max(10, workItems.length + 10)}, "*Completed*")`, '', 'Net Operating Surplus', '=E6-E8'],
    ['Pending / In Progress Work', `=COUNTIF(WORK_TRACKER!J4:J${Math.max(10, workItems.length + 10)}, "<>Completed")-COUNTBLANK(WORK_TRACKER!J4:J${Math.max(10, workItems.length + 10)})`, '', 'Date Exported', timestamp],
  ];

  // CLIENT_REGISTRATION Values
  const clientHeader = [
    'Client ID',
    'Client Name',
    'Mobile Number',
    'Address',
    'District',
    'Aadhaar Number',
    'Vehicle Number',
    'Vehicle Type',
    'Chassis Number',
    'RC Details',
    'Insurance Details',
    'Work Description',
    'Registration Date',
    'Work Status',
    'Notes',
  ];
  const clientRows = clients.map((c) => [
    c.id,
    c.clientName,
    c.mobileNumber,
    c.address,
    c.district,
    c.aadhaarNumber,
    c.vehicleNumber,
    c.vehicleType,
    c.chassisNumber,
    c.rcDetails,
    c.insuranceDetails,
    c.workDescription,
    c.registrationDate,
    c.workStatus,
    c.notes || '',
  ]);

  // VEHICLE_MANAGEMENT Values
  const vehHeader = [
    'Vehicle Number',
    'Owner Name',
    'Vehicle Model',
    'Mfg Year',
    'Chassis Number',
    'Engine Number',
    'Vehicle Type',
    'RC Validity Date',
    'Insurance Expiry Date',
    'Document Status',
  ];
  const vehRows = vehicles.map((v) => [
    v.vehicleNumber,
    v.ownerName,
    v.model,
    v.manufacturingYear,
    v.chassisNumber,
    v.engineNumber,
    v.vehicleType,
    v.rcValidity,
    v.insuranceExpiry,
    v.documentStatus,
  ]);

  // TRACTOR_SHOWROOM Values
  const tractorHeader = [
    'Tractor / Stock No',
    'Tractor Model',
    'Mfg Year',
    'Chassis No',
    'Customer Name',
    'Phone',
    'Village',
    'District',
    'Exchange Model',
    'Exchange Reg No',
    'Exchange Valuation (₹)',
    'Horse Power (HP)',
    'Implements Attached',
    'Sale Price (₹)',
    'Financer / Bank',
    'Loan Sanctioned (₹)',
    'Margin Money (₹)',
    'Subsidy Applied?',
    'Delivery Status',
  ];
  const tractorRows = tractors.map((t) => [
    t.tractorNumber,
    t.model,
    t.manufacturingYear,
    t.chassisNumber,
    t.ownerName,
    t.ownerPhone,
    t.village,
    t.district,
    t.exchangeDetails.hasExchange ? t.exchangeDetails.exchangeModel : 'None',
    t.exchangeDetails.hasExchange ? t.exchangeDetails.exchangeRegNo : '-',
    t.exchangeDetails.hasExchange ? t.exchangeDetails.exchangeValuation : 0,
    t.newTractorDetails.horsePower,
    t.newTractorDetails.implementsAttached,
    t.newTractorDetails.salePrice,
    t.loanDetails.financer,
    t.loanDetails.sanctionedAmount,
    t.loanDetails.marginMoney,
    t.loanDetails.subsidyApplied ? 'Yes' : 'No',
    t.deliveryStatus,
  ]);

  // WORK_TRACKER Values
  const workHeader = [
    'Work ID',
    'Client Name',
    'Vehicle Number',
    'Work Type',
    'Application Date',
    'Submission Date',
    'Fees (₹)',
    'Paid Amount (₹)',
    'Pending Amount (₹)',
    'Work Status',
    'RTO Office',
  ];
  const workRows = workItems.map((w, idx) => {
    const rowNum = 4 + idx;
    return [
      w.id,
      w.clientName,
      w.vehicleNumber,
      w.workType,
      w.applicationDate,
      w.submissionDate,
      w.fees,
      w.paidAmount,
      `=G${rowNum}-H${rowNum}`, // Excel / Sheets Formula
      w.workStatus,
      w.rtoOffice || 'Karnataka RTO',
    ];
  });

  // EXPENSE_MANAGEMENT Values
  const expHeader = [
    'Expense ID',
    'Date',
    'Expense Category',
    'Description',
    'Amount (₹)',
    'Payment Mode',
  ];
  const expRows = expenses.map((e) => [
    e.id,
    e.date,
    e.category,
    e.description,
    e.amount,
    e.paymentMode,
  ]);

  // 3. Batch Update Values
  const batchData = [
    {
      range: 'DASHBOARD!A1:E10',
      values: dashboardValues,
    },
    {
      range: 'CLIENT_REGISTRATION!A3:O' + (3 + clientRows.length),
      values: [clientHeader, ...clientRows],
    },
    {
      range: 'VEHICLE_MANAGEMENT!A3:J' + (3 + vehRows.length),
      values: [vehHeader, ...vehRows],
    },
    {
      range: 'TRACTOR_SHOWROOM!A3:S' + (3 + tractorRows.length),
      values: [tractorHeader, ...tractorRows],
    },
    {
      range: 'WORK_TRACKER!A3:K' + (3 + workRows.length),
      values: [workHeader, ...workRows],
    },
    {
      range: 'EXPENSE_MANAGEMENT!A3:F' + (3 + expRows.length),
      values: [expHeader, ...expRows],
    },
  ];

  const updateRes = await fetchFn(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values:batchUpdate`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        valueInputOption: 'USER_ENTERED',
        data: batchData,
      }),
    }
  );

  if (!updateRes.ok) {
    throw await parseGoogleSheetsError(updateRes, 'Failed to populate Google Sheet values');
  }

  return { spreadsheetId, spreadsheetUrl };
}
