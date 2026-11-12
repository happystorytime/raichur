import ExcelJS from 'exceljs';
import {
  ClientRecord,
  VehicleRecord,
  TractorRecord,
  WorkTrackerItem,
  ExpenseItem,
} from '../types/index.ts';

export async function generateRtoWorkbookBuffer(
  clients: ClientRecord[],
  vehicles: VehicleRecord[],
  tractors: TractorRecord[],
  workItems: WorkTrackerItem[],
  expenses: ExpenseItem[]
): Promise<Uint8Array> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Karnataka RTO & Tractor Showroom ERP';
  workbook.lastModifiedBy = 'Business Automation System';
  workbook.created = new Date();
  workbook.modified = new Date();

  const brandNavy = 'FF1E3A8A';
  const brandGold = 'FFF59E0B';
  const headerGreen = 'FF065F46';
  const borderThin: Partial<ExcelJS.Borders> = {
    top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
  };

  // ==========================================
  // SHEET 1: DASHBOARD
  // ==========================================
  const dashSheet = workbook.addWorksheet('DASHBOARD', {
    views: [{ showGridLines: true }],
  });

  dashSheet.columns = [
    { width: 5 },  // A
    { width: 30 }, // B
    { width: 22 }, // C
    { width: 6 },  // D
    { width: 30 }, // E
    { width: 22 }, // F
    { width: 5 },  // G
  ];

  // Title Banner
  dashSheet.mergeCells('B2:F2');
  const titleCell = dashSheet.getCell('B2');
  titleCell.value = 'KARNATAKA RTO AGENT & TRACTOR SHOWROOM ERP';
  titleCell.font = { name: 'Calibri', size: 16, bold: true, color: { argb: 'FFFFFFFF' } };
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: brandNavy } };
  titleCell.alignment = { horizontal: 'center', vertical: 'middle' };
  dashSheet.getRow(2).height = 36;

  dashSheet.mergeCells('B3:F3');
  const subTitleCell = dashSheet.getCell('B3');
  subTitleCell.value = 'Executive Management Dashboard & Live Formula KPI Center (Karnataka State)';
  subTitleCell.font = { name: 'Calibri', size: 11, italic: true, color: { argb: 'FFFFFFFF' } };
  subTitleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2563EB' } };
  subTitleCell.alignment = { horizontal: 'center', vertical: 'middle' };
  dashSheet.getRow(3).height = 24;

  // Section 1: Core Operations Metrics
  dashSheet.mergeCells('B5:C5');
  const sec1 = dashSheet.getCell('B5');
  sec1.value = '📊 OPERATIONAL RECORDS SUMMARY';
  sec1.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 12 };
  sec1.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: headerGreen } };

  dashSheet.mergeCells('E5:F5');
  const sec2 = dashSheet.getCell('E5');
  sec2.value = '💰 FINANCIAL COLLECTIONS & PROFIT';
  sec2.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 12 };
  sec2.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: brandGold } };

  // Metric Rows
  const kpiRows = [
    {
      labelLeft: 'Total Registered Clients',
      formulaLeft: `=COUNTA(CLIENT_REGISTRATION!A4:A${Math.max(10, clients.length + 10)})`,
      labelRight: 'Total RTO Fees Billed',
      formulaRight: `=SUM(WORK_TRACKER!G4:G${Math.max(10, workItems.length + 10)})`,
      isCurrencyRight: true,
    },
    {
      labelLeft: 'Total Vehicles Managed',
      formulaLeft: `=COUNTA(VEHICLE_MANAGEMENT!A4:A${Math.max(10, vehicles.length + 10)})`,
      labelRight: 'Total Fees Collected (Cash/Bank)',
      formulaRight: `=SUM(WORK_TRACKER!H4:H${Math.max(10, workItems.length + 10)})`,
      isCurrencyRight: true,
    },
    {
      labelLeft: 'Tractor Showroom Records',
      formulaLeft: `=COUNTA(TRACTOR_SHOWROOM!A4:A${Math.max(10, tractors.length + 10)})`,
      labelRight: 'Total Client Pending Amount',
      formulaRight: `=SUM(WORK_TRACKER!I4:I${Math.max(10, workItems.length + 10)})`,
      isCurrencyRight: true,
      alertRight: true,
    },
    {
      labelLeft: 'Pending Documents / Verification',
      formulaLeft: `=COUNTIF(CLIENT_REGISTRATION!M4:M${Math.max(10, clients.length + 10)}, "*Documents Pending*")`,
      labelRight: 'Total Business Expenses',
      formulaRight: `=SUM(EXPENSE_MANAGEMENT!D4:D${Math.max(10, expenses.length + 10)})`,
      isCurrencyRight: true,
    },
    {
      labelLeft: 'Completed RTO Work Orders',
      formulaLeft: `=COUNTIF(WORK_TRACKER!J4:J${Math.max(10, workItems.length + 10)}, "*Completed*")`,
      labelRight: 'Net Business Surplus / Profit',
      formulaRight: '=F7-F9', // Collected - Expenses
      isCurrencyRight: true,
      highlightRight: true,
    },
    {
      labelLeft: 'Active Work In Progress',
      formulaLeft: `=COUNTIF(WORK_TRACKER!J4:J${Math.max(10, workItems.length + 10)}, "*In Progress*") + COUNTIF(WORK_TRACKER!J4:J${Math.max(10, workItems.length + 10)}, "*New*")`,
      labelRight: 'Today\'s RTO & Client Entries',
      formulaRight: `=COUNTIF(CLIENT_REGISTRATION!L4:L${Math.max(10, clients.length + 10)}, TODAY())`,
    },
  ];

  kpiRows.forEach((row, idx) => {
    const rowNum = 6 + idx;
    const r = dashSheet.getRow(rowNum);
    r.height = 24;

    const b = dashSheet.getCell(`B${rowNum}`);
    b.value = row.labelLeft;
    b.font = { bold: true, color: { argb: 'FF334155' } };
    b.border = borderThin;

    const c = dashSheet.getCell(`C${rowNum}`);
    c.value = { formula: row.formulaLeft.replace(/^=/, '') };
    c.font = { bold: true, size: 12, color: { argb: 'FF0F172A' } };
    c.alignment = { horizontal: 'center' };
    c.border = borderThin;
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } };

    const e = dashSheet.getCell(`E${rowNum}`);
    e.value = row.labelRight;
    e.font = { bold: true, color: { argb: 'FF334155' } };
    e.border = borderThin;

    const f = dashSheet.getCell(`F${rowNum}`);
    f.value = { formula: row.formulaRight.replace(/^=/, '') };
    f.font = { bold: true, size: 12, color: row.alertRight ? { argb: 'FFDC2626' } : { argb: 'FF0F172A' } };
    f.alignment = { horizontal: 'right' };
    f.border = borderThin;
    if (row.isCurrencyRight) {
      f.numFmt = '"₹"#,##0.00';
    }
    f.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: row.highlightRight ? 'FFDCFCE7' : row.alertRight ? 'FFFEE2E2' : 'FFF1F5F9' },
    };
  });

  // Navigation Links Note
  dashSheet.mergeCells('B13:F14');
  const navNote = dashSheet.getCell('B13');
  navNote.value = '💡 QUICK TIP: Use the bottom tabs to navigate: CLIENT_REGISTRATION, VEHICLE_MANAGEMENT, TRACTOR_SHOWROOM, WORK_TRACKER, EXPENSE_MANAGEMENT, and VBA_MACRO_SETUP. All formulas dynamically recalculate as you add rows.';
  navNote.font = { italic: true, size: 10, color: { argb: 'FF1E40AF' } };
  navNote.alignment = { wrapText: true, vertical: 'middle' };
  navNote.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEFF6FF' } };
  navNote.border = borderThin;

  // ==========================================
  // SHEET 2: CLIENT_REGISTRATION
  // ==========================================
  const clientSheet = workbook.addWorksheet('CLIENT_REGISTRATION', {
    views: [{ state: 'frozen', ySplit: 3 }],
  });

  const clientHeaders = [
    { header: 'Client ID', key: 'id', width: 14 },
    { header: 'Client Name', key: 'clientName', width: 22 },
    { header: 'Mobile Number', key: 'mobileNumber', width: 16 },
    { header: 'Address', key: 'address', width: 30 },
    { header: 'District', key: 'district', width: 18 },
    { header: 'Aadhaar Number', key: 'aadhaarNumber', width: 18 },
    { header: 'Vehicle Number', key: 'vehicleNumber', width: 16 },
    { header: 'Vehicle Type', key: 'vehicleType', width: 22 },
    { header: 'Chassis Number', key: 'chassisNumber', width: 22 },
    { header: 'RC Details', key: 'rcDetails', width: 24 },
    { header: 'Insurance Details', key: 'insuranceDetails', width: 24 },
    { header: 'Work Description', key: 'workDescription', width: 26 },
    { header: 'Registration Date', key: 'registrationDate', width: 18 },
    { header: 'Work Status', key: 'workStatus', width: 20 },
    { header: 'Notes / Remarks', key: 'notes', width: 32 },
  ];

  clientSheet.columns = clientHeaders;

  // Banner Row 1 & 2
  clientSheet.spliceRows(1, 0, [], []);
  clientSheet.mergeCells('A1:O1');
  const cTitle = clientSheet.getCell('A1');
  cTitle.value = 'CLIENT REGISTRATION & RTO SERVICE REGISTER';
  cTitle.font = { bold: true, size: 14, color: { argb: 'FFFFFFFF' } };
  cTitle.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: brandNavy } };
  cTitle.alignment = { horizontal: 'center' };
  clientSheet.getRow(1).height = 30;

  // Row 3: Column Headers
  const clientHeaderRow = clientSheet.getRow(3);
  clientHeaderRow.values = clientHeaders.map((h) => h.header);
  clientHeaderRow.height = 28;
  clientHeaderRow.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: headerGreen } };
    cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
    cell.border = borderThin;
  });

  // Populate Client Rows
  clients.forEach((c) => {
    const row = clientSheet.addRow({
      id: c.id,
      clientName: c.clientName,
      mobileNumber: c.mobileNumber,
      address: c.address,
      district: c.district,
      aadhaarNumber: c.aadhaarNumber,
      vehicleNumber: c.vehicleNumber,
      vehicleType: c.vehicleType,
      chassisNumber: c.chassisNumber,
      rcDetails: c.rcDetails,
      insuranceDetails: c.insuranceDetails,
      workDescription: c.workDescription,
      registrationDate: c.registrationDate,
      workStatus: c.workStatus,
      notes: c.notes || '',
    });
    row.eachCell((cell) => {
      cell.border = borderThin;
      cell.font = { size: 10 };
    });
  });
  clientSheet.autoFilter = 'A3:O3';

  // ==========================================
  // SHEET 3: VEHICLE_MANAGEMENT
  // ==========================================
  const vehSheet = workbook.addWorksheet('VEHICLE_MANAGEMENT', {
    views: [{ state: 'frozen', ySplit: 3 }],
  });

  const vehHeaders = [
    { header: 'Vehicle Number', key: 'vehicleNumber', width: 18 },
    { header: 'Owner Name', key: 'ownerName', width: 22 },
    { header: 'Vehicle Model', key: 'model', width: 26 },
    { header: 'Mfg Year', key: 'manufacturingYear', width: 12 },
    { header: 'Chassis Number', key: 'chassisNumber', width: 22 },
    { header: 'Engine Number', key: 'engineNumber', width: 20 },
    { header: 'Vehicle Type', key: 'vehicleType', width: 22 },
    { header: 'RC Validity Date', key: 'rcValidity', width: 16 },
    { header: 'Insurance Expiry Date', key: 'insuranceExpiry', width: 18 },
    { header: 'Document Status', key: 'documentStatus', width: 20 },
  ];

  vehSheet.columns = vehHeaders;
  vehSheet.spliceRows(1, 0, [], []);
  vehSheet.mergeCells('A1:J1');
  const vTitle = vehSheet.getCell('A1');
  vTitle.value = 'VEHICLE RECORD MANAGEMENT & COMPLIANCE';
  vTitle.font = { bold: true, size: 14, color: { argb: 'FFFFFFFF' } };
  vTitle.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: brandNavy } };
  vTitle.alignment = { horizontal: 'center' };
  vehSheet.getRow(1).height = 30;

  const vHeaderRow = vehSheet.getRow(3);
  vHeaderRow.values = vehHeaders.map((h) => h.header);
  vHeaderRow.height = 28;
  vHeaderRow.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E40AF' } };
    cell.alignment = { horizontal: 'center', vertical: 'middle' };
    cell.border = borderThin;
  });

  vehicles.forEach((v) => {
    const row = vehSheet.addRow(v);
    row.eachCell((cell) => {
      cell.border = borderThin;
      cell.font = { size: 10 };
    });
  });
  vehSheet.autoFilter = 'A3:J3';

  // ==========================================
  // SHEET 4: TRACTOR_SHOWROOM
  // ==========================================
  const tractorSheet = workbook.addWorksheet('TRACTOR_SHOWROOM', {
    views: [{ state: 'frozen', ySplit: 3 }],
  });

  const tractorHeaders = [
    { header: 'Tractor / Stock No', key: 'tractorNumber', width: 18 },
    { header: 'Tractor Model', key: 'model', width: 28 },
    { header: 'Mfg Year', key: 'manufacturingYear', width: 12 },
    { header: 'Chassis No', key: 'chassisNumber', width: 22 },
    { header: 'Customer Name', key: 'ownerName', width: 22 },
    { header: 'Phone Number', key: 'ownerPhone', width: 16 },
    { header: 'Village / Taluk', key: 'village', width: 18 },
    { header: 'District', key: 'district', width: 16 },
    { header: 'Old Exchange Tractor', key: 'exchangeModel', width: 24 },
    { header: 'Exchange Reg No', key: 'exchangeRegNo', width: 16 },
    { header: 'Exchange Valuation (₹)', key: 'exchangeValuation', width: 20 },
    { header: 'Horse Power (HP)', key: 'horsePower', width: 16 },
    { header: 'Implements Attached', key: 'implementsAttached', width: 28 },
    { header: 'Sale Price (₹)', key: 'salePrice', width: 18 },
    { header: 'Financer / Bank', key: 'financer', width: 24 },
    { header: 'Loan Sanctioned (₹)', key: 'sanctionedAmount', width: 20 },
    { header: 'Margin Money (₹)', key: 'marginMoney', width: 18 },
    { header: 'Subsidy Applied?', key: 'subsidyApplied', width: 16 },
    { header: 'Delivery Status', key: 'deliveryStatus', width: 20 },
  ];

  tractorSheet.columns = tractorHeaders;
  tractorSheet.spliceRows(1, 0, [], []);
  tractorSheet.mergeCells('A1:S1');
  const tTitle = tractorSheet.getCell('A1');
  tTitle.value = 'TRACTOR SHOWROOM INVENTORY, SALES, EXCHANGE & LOAN REGISTER';
  tTitle.font = { bold: true, size: 14, color: { argb: 'FFFFFFFF' } };
  tTitle.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: brandNavy } };
  tTitle.alignment = { horizontal: 'center' };
  tractorSheet.getRow(1).height = 30;

  const tHeaderRow = tractorSheet.getRow(3);
  tHeaderRow.values = tractorHeaders.map((h) => h.header);
  tHeaderRow.height = 28;
  tHeaderRow.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD97706' } };
    cell.alignment = { horizontal: 'center', vertical: 'middle' };
    cell.border = borderThin;
  });

  tractors.forEach((t) => {
    const row = tractorSheet.addRow({
      tractorNumber: t.tractorNumber,
      model: t.model,
      manufacturingYear: t.manufacturingYear,
      chassisNumber: t.chassisNumber,
      ownerName: t.ownerName,
      ownerPhone: t.ownerPhone,
      village: t.village,
      district: t.district,
      exchangeModel: t.exchangeDetails.hasExchange ? t.exchangeDetails.exchangeModel : 'None',
      exchangeRegNo: t.exchangeDetails.hasExchange ? t.exchangeDetails.exchangeRegNo : '-',
      exchangeValuation: t.exchangeDetails.hasExchange ? t.exchangeDetails.exchangeValuation : 0,
      horsePower: t.newTractorDetails.horsePower,
      implementsAttached: t.newTractorDetails.implementsAttached,
      salePrice: t.newTractorDetails.salePrice,
      financer: t.loanDetails.financer,
      sanctionedAmount: t.loanDetails.sanctionedAmount,
      marginMoney: t.loanDetails.marginMoney,
      subsidyApplied: t.loanDetails.subsidyApplied ? 'Yes (Applied)' : 'No',
      deliveryStatus: t.deliveryStatus,
    });
    row.eachCell((cell) => {
      cell.border = borderThin;
      cell.font = { size: 10 };
    });
  });
  tractorSheet.autoFilter = 'A3:S3';

  // ==========================================
  // SHEET 5: WORK_TRACKER
  // ==========================================
  const workSheet = workbook.addWorksheet('WORK_TRACKER', {
    views: [{ state: 'frozen', ySplit: 3 }],
  });

  const workHeaders = [
    { header: 'Work ID', key: 'id', width: 14 },
    { header: 'Client Name', key: 'clientName', width: 22 },
    { header: 'Vehicle Number', key: 'vehicleNumber', width: 16 },
    { header: 'Work Type', key: 'workType', width: 28 },
    { header: 'Application Date', key: 'applicationDate', width: 16 },
    { header: 'Submission Date', key: 'submissionDate', width: 16 },
    { header: 'Fees (₹)', key: 'fees', width: 16 },
    { header: 'Paid Amount (₹)', key: 'paidAmount', width: 16 },
    { header: 'Pending Amount (₹)', key: 'pendingAmount', width: 18 },
    { header: 'Work Status', key: 'workStatus', width: 20 },
    { header: 'RTO Office / Jurisdiction', key: 'rtoOffice', width: 24 },
  ];

  workSheet.columns = workHeaders;
  workSheet.spliceRows(1, 0, [], []);
  workSheet.mergeCells('A1:K1');
  const wTitle = workSheet.getCell('A1');
  wTitle.value = 'RTO WORK APPLICATION & FEE RECOVERY TRACKER';
  wTitle.font = { bold: true, size: 14, color: { argb: 'FFFFFFFF' } };
  wTitle.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: brandNavy } };
  wTitle.alignment = { horizontal: 'center' };
  workSheet.getRow(1).height = 30;

  const wHeaderRow = workSheet.getRow(3);
  wHeaderRow.values = workHeaders.map((h) => h.header);
  wHeaderRow.height = 28;
  wHeaderRow.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF059669' } };
    cell.alignment = { horizontal: 'center', vertical: 'middle' };
    cell.border = borderThin;
  });

  workItems.forEach((w, idx) => {
    const rowNum = 4 + idx;
    const row = workSheet.addRow({
      id: w.id,
      clientName: w.clientName,
      vehicleNumber: w.vehicleNumber,
      workType: w.workType,
      applicationDate: w.applicationDate,
      submissionDate: w.submissionDate,
      fees: w.fees,
      paidAmount: w.paidAmount,
      pendingAmount: { formula: `G${rowNum}-H${rowNum}` }, // Dynamic Excel formula!
      workStatus: w.workStatus,
      rtoOffice: w.rtoOffice || 'Karnataka RTO',
    });

    row.getCell(7).numFmt = '"₹"#,##0.00';
    row.getCell(8).numFmt = '"₹"#,##0.00';
    row.getCell(9).numFmt = '"₹"#,##0.00';

    row.eachCell((cell) => {
      cell.border = borderThin;
      cell.font = { size: 10 };
    });
  });
  workSheet.autoFilter = 'A3:K3';

  // ==========================================
  // SHEET 6: EXPENSE_MANAGEMENT
  // ==========================================
  const expSheet = workbook.addWorksheet('EXPENSE_MANAGEMENT', {
    views: [{ state: 'frozen', ySplit: 3 }],
  });

  const expHeaders = [
    { header: 'Expense ID', key: 'id', width: 14 },
    { header: 'Date', key: 'date', width: 16 },
    { header: 'Expense Category', key: 'category', width: 30 },
    { header: 'Description', key: 'description', width: 38 },
    { header: 'Amount (₹)', key: 'amount', width: 18 },
    { header: 'Payment Mode', key: 'paymentMode', width: 22 },
  ];

  expSheet.columns = expHeaders;
  expSheet.spliceRows(1, 0, [], []);
  expSheet.mergeCells('A1:F1');
  const eTitle = expSheet.getCell('A1');
  eTitle.value = 'RTO LIAISON & SHOWROOM EXPENSE VOUCHER MANAGEMENT';
  eTitle.font = { bold: true, size: 14, color: { argb: 'FFFFFFFF' } };
  eTitle.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: brandNavy } };
  eTitle.alignment = { horizontal: 'center' };
  expSheet.getRow(1).height = 30;

  const eHeaderRow = expSheet.getRow(3);
  eHeaderRow.values = expHeaders.map((h) => h.header);
  eHeaderRow.height = 28;
  eHeaderRow.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFDC2626' } };
    cell.alignment = { horizontal: 'center', vertical: 'middle' };
    cell.border = borderThin;
  });

  expenses.forEach((e) => {
    const row = expSheet.addRow({
      id: e.id,
      date: e.date,
      category: e.category,
      description: e.description,
      amount: e.amount,
      paymentMode: e.paymentMode,
    });
    row.getCell(5).numFmt = '"₹"#,##0.00';
    row.eachCell((cell) => {
      cell.border = borderThin;
      cell.font = { size: 10 };
    });
  });
  expSheet.autoFilter = 'A3:F3';

  // ==========================================
  // SHEET 7: REPORTS_SUMMARY
  // ==========================================
  const repSheet = workbook.addWorksheet('REPORTS_SUMMARY', {
    views: [{ showGridLines: true }],
  });
  repSheet.columns = [
    { width: 5 },
    { width: 32 },
    { width: 22 },
    { width: 5 },
    { width: 32 },
    { width: 22 },
  ];

  repSheet.mergeCells('B2:F2');
  const rTitle = repSheet.getCell('B2');
  rTitle.value = 'BUSINESS FINANCIAL & PERFORMANCE REPORTS (FORMULA DRIVEN)';
  rTitle.font = { bold: true, size: 14, color: { argb: 'FFFFFFFF' } };
  rTitle.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: brandNavy } };
  rTitle.alignment = { horizontal: 'center' };
  repSheet.getRow(2).height = 32;

  // Revenue vs Expense summary
  repSheet.mergeCells('B4:C4');
  const repSec1 = repSheet.getCell('B4');
  repSec1.value = 'PROFIT & LOSS STATEMENT';
  repSec1.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  repSec1.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: headerGreen } };

  const repRows = [
    { label: 'Gross Fees Billed', formula: 'SUM(WORK_TRACKER!G4:G500)' },
    { label: 'Gross Fees Collected', formula: 'SUM(WORK_TRACKER!H4:H500)' },
    { label: 'Total Outstanding Pending', formula: 'SUM(WORK_TRACKER!I4:I500)' },
    { label: 'Total Operational Expenses', formula: 'SUM(EXPENSE_MANAGEMENT!D4:D500)' },
    { label: 'Net Operating Surplus', formula: 'C6-C8' },
  ];

  repRows.forEach((r, idx) => {
    const rowNum = 5 + idx;
    const b = repSheet.getCell(`B${rowNum}`);
    b.value = r.label;
    b.font = { bold: true, color: { argb: 'FF334155' } };
    b.border = borderThin;

    const c = repSheet.getCell(`C${rowNum}`);
    c.value = { formula: r.formula };
    c.numFmt = '"₹"#,##0.00';
    c.font = { bold: true, size: 11 };
    c.border = borderThin;
    c.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: idx === 4 ? 'FFDCFCE7' : 'FFF8FAFC' },
    };
  });

  // ==========================================
  // SHEET 8: VBA_MACRO_SETUP
  // ==========================================
  const vbaSheet = workbook.addWorksheet('VBA_MACRO_SETUP', {
    views: [{ showGridLines: true }],
  });
  vbaSheet.columns = [{ width: 4 }, { width: 35 }, { width: 75 }];

  vbaSheet.mergeCells('B2:C2');
  const vbaTitle = vbaSheet.getCell('B2');
  vbaTitle.value = 'COMPLETE VBA MACRO CODE & DESKTOP AUTOMATION SETUP GUIDE';
  vbaTitle.font = { bold: true, size: 14, color: { argb: 'FFFFFFFF' } };
  vbaTitle.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: brandNavy } };
  vbaTitle.alignment = { horizontal: 'center' };
  vbaSheet.getRow(2).height = 32;

  const vbaInstructions = [
    ['1. How to Enable Developer Tab', 'Go to Excel > File > Options > Customize Ribbon > Check "Developer" checkbox > Click OK.'],
    ['2. How to Open VBA Editor', 'Press ALT + F11 on your keyboard. In the menu, click Insert > Module.'],
    ['3. Paste the Automation Code', 'Copy the complete VBA code block from cell C8 below and paste it into the module window.'],
    ['4. Save Workbook as .XLSM', 'Go to File > Save As > Choose "Excel Macro-Enabled Workbook (*.xlsm)" to preserve all macros.'],
    ['5. Assign Macros to Buttons', 'Insert shapes/buttons on your sheet, Right-Click > Assign Macro > Select SaveClientRecord, SearchClient, etc.'],
  ];

  vbaInstructions.forEach((inst, idx) => {
    const rowNum = 4 + idx;
    const b = vbaSheet.getCell(`B${rowNum}`);
    b.value = inst[0];
    b.font = { bold: true, color: { argb: 'FF1E3A8A' } };
    b.border = borderThin;

    const c = vbaSheet.getCell(`C${rowNum}`);
    c.value = inst[1];
    c.border = borderThin;
    c.alignment = { wrapText: true };
  });

  // Code Block
  vbaSheet.mergeCells('B10:C10');
  const codeHeader = vbaSheet.getCell('B10');
  codeHeader.value = 'VBA MACRO SOURCE CODE (READY TO COPY & PASTE):';
  codeHeader.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  codeHeader.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: headerGreen } };

  const vbaCodeString = `' ==============================================================
' KARNATAKA RTO AGENT & TRACTOR SHOWROOM AUTOMATION SYSTEM
' MODULE: Module1_DataAutomation
' ==============================================================

Option Explicit

' 1. AUTOMATIC CLIENT ID GENERATOR
Function GetNextClientID() As String
    Dim ws As Worksheet
    Dim lastRow As Long
    Dim maxId As Long, currentId As Long
    Dim i As Long, valStr As String
    
    Set ws = ThisWorkbook.Sheets("CLIENT_REGISTRATION")
    lastRow = ws.Cells(ws.Rows.Count, "A").End(xlUp).Row
    
    maxId = 0
    For i = 4 To lastRow
        valStr = Trim(ws.Cells(i, 1).Value)
        If InStr(valStr, "KA-CL-") > 0 Then
            currentId = Val(Mid(valStr, 7))
            If currentId > maxId Then maxId = currentId
        End If
    Next i
    
    GetNextClientID = "KA-CL-" & Format(maxId + 1, "000")
End Function

' 2. SAVE ENTRY AUTOMATION WITH DUPLICATE CHECK
Sub SaveClientRecord()
    Dim ws As Worksheet
    Dim lastRow As Long, i As Long
    Dim clientID As String, clientName As String, mobileNo As String
    Dim aadhaarNo As String, vehNo As String
    
    Set ws = ThisWorkbook.Sheets("CLIENT_REGISTRATION")
    lastRow = ws.Cells(ws.Rows.Count, "A").End(xlUp).Row + 1
    
    clientName = Trim(InputBox("Enter Client Full Name:", "Client Registration"))
    If clientName = "" Then Exit Sub
    
    mobileNo = Trim(InputBox("Enter 10-digit Mobile Number:", "Client Mobile"))
    If mobileNo = "" Then Exit Sub
    
    ' DUPLICATE VALIDATION
    For i = 4 To lastRow - 1
        If Trim(ws.Cells(i, 3).Value) = mobileNo Then
            MsgBox "ERROR: Mobile Number " & mobileNo & " already exists for client: " & ws.Cells(i, 2).Value, vbCritical, "Duplicate Record Found"
            Exit Sub
        End If
    Next i
    
    vehNo = UCase(Trim(InputBox("Enter Vehicle Reg Number (e.g. KA-22-T-4521):", "Vehicle Number")))
    aadhaarNo = Trim(InputBox("Enter Aadhaar Number (12 digits):", "Aadhaar"))
    
    clientID = GetNextClientID()
    
    ' Write to Worksheet
    ws.Cells(lastRow, 1).Value = clientID
    ws.Cells(lastRow, 2).Value = clientName
    ws.Cells(lastRow, 3).Value = mobileNo
    ws.Cells(lastRow, 6).Value = aadhaarNo
    ws.Cells(lastRow, 7).Value = vehNo
    ws.Cells(lastRow, 12).Value = Date
    ws.Cells(lastRow, 13).Value = "New"
    
    MsgBox "Client successfully registered!" & vbCrLf & "Client ID: " & clientID, vbInformation, "Success"
End Sub

' 3. SEARCH CLIENT BY MOBILE OR VEHICLE
Sub SearchClient()
    Dim ws As Worksheet
    Dim searchKey As String
    Dim lastRow As Long, i As Long
    Dim found As Boolean
    
    searchKey = Trim(InputBox("Enter Client Name, Mobile, or Vehicle Number to search:", "Search Client Record"))
    If searchKey = "" Then Exit Sub
    
    Set ws = ThisWorkbook.Sheets("CLIENT_REGISTRATION")
    lastRow = ws.Cells(ws.Rows.Count, "A").End(xlUp).Row
    found = False
    
    For i = 4 To lastRow
        If InStr(1, ws.Cells(i, 2).Value, searchKey, vbTextCompare) > 0 Or _
           InStr(1, ws.Cells(i, 3).Value, searchKey, vbTextCompare) > 0 Or _
           InStr(1, ws.Cells(i, 7).Value, searchKey, vbTextCompare) > 0 Then
            
            ws.Activate
            ws.Rows(i).Select
            MsgBox "Found Match!" & vbCrLf & _
                   "Client ID: " & ws.Cells(i, 1).Value & vbCrLf & _
                   "Name: " & ws.Cells(i, 2).Value & vbCrLf & _
                   "Mobile: " & ws.Cells(i, 3).Value & vbCrLf & _
                   "Vehicle: " & ws.Cells(i, 7).Value & vbCrLf & _
                   "Status: " & ws.Cells(i, 13).Value, vbInformation, "Client Record Found"
            found = True
            Exit Sub
        End If
    Next i
    
    If Not found Then
        MsgBox "No matching client record found for '" & searchKey & "'", vbExclamation, "Search Results"
    End If
End Sub
`;

  vbaSheet.mergeCells('B11:C22');
  const codeCell = vbaSheet.getCell('B11');
  codeCell.value = vbaCodeString;
  codeCell.font = { name: 'Consolas', size: 9, color: { argb: 'FF0F172A' } };
  codeCell.alignment = { wrapText: true, vertical: 'top' };
  codeCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } };
  codeCell.border = borderThin;

  const buffer = await workbook.xlsx.writeBuffer();
  return new Uint8Array(buffer);
}

export function triggerDownload(buffer: Uint8Array, filename: string) {
  const blob = new Blob([buffer as any], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
