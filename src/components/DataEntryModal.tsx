import React, { useState, useEffect } from 'react';
import {
  X,
  Save,
  UserPlus,
  Car,
  Tractor,
  ClipboardList,
  Receipt,
  AlertCircle,
  CheckCircle2,
  Calendar,
  Clock,
} from 'lucide-react';
import {
  ClientRecord,
  VehicleRecord,
  TractorRecord,
  WorkTrackerItem,
  ExpenseItem,
  VehicleType,
  WorkStatus,
  WorkType,
  DeliveryStatus,
  ExpenseCategory,
  PaymentMode,
} from '../types/index.ts';
import {
  generateClientId,
  calculatePendingAmount,
  checkDuplicateClient,
  cleanVehicleNumber,
} from '../utils/calculations.ts';

type FormTab = 'client' | 'vehicle' | 'tractor' | 'work' | 'expense';

interface DataEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: FormTab;
  existingClients: ClientRecord[];
  onSaveClient: (client: ClientRecord) => void;
  onSaveVehicle: (vehicle: VehicleRecord) => void;
  onSaveTractor: (tractor: TractorRecord) => void;
  onSaveWorkItem: (item: WorkTrackerItem) => void;
  onSaveExpense: (expense: ExpenseItem) => void;
  editingClient?: ClientRecord | null;
  editingVehicle?: VehicleRecord | null;
  editingTractor?: TractorRecord | null;
  editingWorkItem?: WorkTrackerItem | null;
}

const KARNATAKA_DISTRICTS = [
  'Bagalkote',
  'Ballari',
  'Belagavi',
  'Bengaluru Rural',
  'Bengaluru Urban',
  'Bidar',
  'Chamarajanagara',
  'Chikkaballapura',
  'Chikkamagaluru',
  'Chitradurga',
  'Dakshina Kannada (Mangaluru)',
  'Davanagere',
  'Dharwad (Hubballi)',
  'Gadag',
  'Hassan',
  'Haveri',
  'Kalaburagi',
  'Kodagu (Madikeri)',
  'Kolar',
  'Koppala',
  'Mandya',
  'Mysuru',
  'Raichur',
  'Ramanagara',
  'Shivamogga',
  'Tumakuru',
  'Udupi',
  'Uttara Kannada (Karwar)',
  'Vijayapura',
  'Yadgir',
];

const VEHICLE_TYPES: VehicleType[] = [
  'Tractor',
  'Commercial Trailer',
  'Two Wheeler',
  'Light Motor Vehicle (LMV)',
  'Heavy Goods Vehicle (HGV)',
  'Harvester / Agri Implements',
  'Auto Rickshaw',
];

const WORK_TYPES: WorkType[] = [
  'New Registration',
  'RC Transfer',
  'Hypothecation Add / HP Endorsement',
  'Hypothecation Removal (HP Cancel)',
  'Fitness Certificate (FC)',
  'Re-Registration',
  'Driving License',
  'NOC (No Objection Certificate)',
  'Address Change',
  'Duplicate RC',
  'Green Tax & Permit Renewal',
];

const WORK_STATUSES: WorkStatus[] = [
  'New',
  'In Progress',
  'Documents Pending',
  'RTO Inspection Done',
  'Completed',
  'Delivered',
];

export const DataEntryModal: React.FC<DataEntryModalProps> = ({
  isOpen,
  onClose,
  defaultTab = 'client',
  existingClients,
  onSaveClient,
  onSaveVehicle,
  onSaveTractor,
  onSaveWorkItem,
  onSaveExpense,
  editingClient,
  editingVehicle,
  editingTractor,
  editingWorkItem,
}) => {
  const [activeTab, setActiveTab] = useState<FormTab>(defaultTab);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const todayStr = new Date().toISOString().slice(0, 10);
  const currentTimeStr = new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });

  // Client Form State
  const [clientForm, setClientForm] = useState<Partial<ClientRecord>>({
    id: '',
    clientName: '',
    mobileNumber: '',
    address: '',
    district: 'Belagavi',
    aadhaarNumber: '',
    vehicleNumber: '',
    vehicleType: 'Tractor',
    chassisNumber: '',
    rcDetails: 'Valid',
    insuranceDetails: 'Active',
    workDescription: 'Hypothecation Removal (HP Cancel)',
    registrationDate: todayStr,
    workStatus: 'New',
    notes: '',
  });

  // Vehicle Form State
  const [vehicleForm, setVehicleForm] = useState<Partial<VehicleRecord>>({
    vehicleNumber: '',
    ownerName: '',
    model: 'Mahindra 575 DI',
    manufacturingYear: 2024,
    chassisNumber: '',
    engineNumber: '',
    vehicleType: 'Tractor',
    rcValidity: '2039-01-01',
    insuranceExpiry: '2027-01-01',
    documentStatus: 'Verified',
  });

  // Tractor Showroom Form State
  const [tractorForm, setTractorForm] = useState({
    tractorNumber: '',
    model: 'Mahindra Yuvo Tech+ 585',
    manufacturingYear: 2026,
    chassisNumber: '',
    ownerName: '',
    ownerPhone: '',
    village: '',
    district: 'Belagavi',
    hasExchange: false,
    exchangeModel: '',
    exchangeRegNo: '',
    exchangeValuation: 0,
    horsePower: '49.3 HP',
    implementsAttached: 'Rotavator + Cultivator',
    salePrice: 850000,
    financer: 'SBI Agri Banking',
    loanAccountNumber: '',
    sanctionedAmount: 600000,
    marginMoney: 150000,
    subsidyApplied: true,
    subsidyAmount: 75000,
    deliveryStatus: 'In Showroom Yard' as DeliveryStatus,
  });

  // Work Tracker Form State
  const [workForm, setWorkForm] = useState<Partial<WorkTrackerItem>>({
    clientName: '',
    vehicleNumber: '',
    workType: 'RC Transfer',
    applicationDate: todayStr,
    submissionDate: todayStr,
    fees: 4000,
    paidAmount: 2000,
    workStatus: 'New',
    rtoOffice: 'KA-22 (Belagavi)',
  });

  // Expense Form State
  const [expenseForm, setExpenseForm] = useState<Partial<ExpenseItem>>({
    date: todayStr,
    category: 'RTO Govt Challan / Treasury',
    description: '',
    amount: 1000,
    paymentMode: 'UPI / GPay / PhonePe',
  });

  useEffect(() => {
    if (editingClient) {
      setActiveTab('client');
      setClientForm({ ...editingClient });
    } else if (editingVehicle) {
      setActiveTab('vehicle');
      setVehicleForm({ ...editingVehicle });
    } else if (editingTractor) {
      setActiveTab('tractor');
      setTractorForm({
        tractorNumber: editingTractor.tractorNumber,
        model: editingTractor.model,
        manufacturingYear: editingTractor.manufacturingYear,
        chassisNumber: editingTractor.chassisNumber,
        ownerName: editingTractor.ownerName,
        ownerPhone: editingTractor.ownerPhone,
        village: editingTractor.village,
        district: editingTractor.district,
        hasExchange: editingTractor.exchangeDetails.hasExchange,
        exchangeModel: editingTractor.exchangeDetails.exchangeModel || '',
        exchangeRegNo: editingTractor.exchangeDetails.exchangeRegNo || '',
        exchangeValuation: editingTractor.exchangeDetails.exchangeValuation || 0,
        horsePower: editingTractor.newTractorDetails.horsePower,
        implementsAttached: editingTractor.newTractorDetails.implementsAttached,
        salePrice: editingTractor.newTractorDetails.salePrice,
        financer: editingTractor.loanDetails.financer,
        loanAccountNumber: editingTractor.loanDetails.loanAccountNumber,
        sanctionedAmount: editingTractor.loanDetails.sanctionedAmount,
        marginMoney: editingTractor.loanDetails.marginMoney,
        subsidyApplied: editingTractor.loanDetails.subsidyApplied,
        subsidyAmount: editingTractor.loanDetails.subsidyAmount || 75000,
        deliveryStatus: editingTractor.deliveryStatus,
      });
    } else if (editingWorkItem) {
      setActiveTab('work');
      setWorkForm({ ...editingWorkItem });
    } else {
      setActiveTab(defaultTab);
      // Generate Next Client ID automatically
      const nextId = generateClientId(existingClients);
      setClientForm((prev) => ({
        ...prev,
        id: nextId,
        registrationDate: todayStr,
      }));
    }
    setErrorMessage(null);
    setSuccessMessage(null);
  }, [isOpen, defaultTab, editingClient, editingVehicle, editingTractor, editingWorkItem, existingClients]);

  if (!isOpen) return null;

  // HANDLE CLIENT SAVE
  const handleSaveClient = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!clientForm.clientName?.trim()) {
      setErrorMessage('Please enter the client name.');
      return;
    }
    if (!clientForm.mobileNumber?.trim() || clientForm.mobileNumber.replace(/\D/g, '').length < 10) {
      setErrorMessage('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!clientForm.vehicleNumber?.trim()) {
      setErrorMessage('Please enter the vehicle registration number.');
      return;
    }

    // Duplicate Check
    const dupErr = checkDuplicateClient(existingClients, {
      mobileNumber: clientForm.mobileNumber,
      aadhaarNumber: clientForm.aadhaarNumber,
      vehicleNumber: clientForm.vehicleNumber,
      excludeId: editingClient?.id,
    });
    if (dupErr) {
      setErrorMessage(dupErr);
      return;
    }

    const finalClient: ClientRecord = {
      id: clientForm.id || generateClientId(existingClients),
      clientName: clientForm.clientName.trim(),
      mobileNumber: clientForm.mobileNumber.trim(),
      address: clientForm.address?.trim() || 'Karnataka',
      district: clientForm.district || 'Belagavi',
      aadhaarNumber: clientForm.aadhaarNumber?.trim() || 'N/A',
      vehicleNumber: cleanVehicleNumber(clientForm.vehicleNumber || ''),
      vehicleType: (clientForm.vehicleType as VehicleType) || 'Tractor',
      chassisNumber: (clientForm.chassisNumber || '').trim().toUpperCase() || 'CHASSIS-TBD',
      rcDetails: clientForm.rcDetails || 'Valid',
      insuranceDetails: clientForm.insuranceDetails || 'Active',
      workDescription: (clientForm.workDescription as WorkType) || 'New Registration',
      registrationDate: clientForm.registrationDate || todayStr,
      workStatus: (clientForm.workStatus as WorkStatus) || 'New',
      notes: clientForm.notes || '',
      createdAt: editingClient ? editingClient.createdAt : new Date().toISOString(),
    };

    onSaveClient(finalClient);
    setSuccessMessage(`Client ${finalClient.clientName} (${finalClient.id}) successfully saved!`);
    setTimeout(() => {
      onClose();
    }, 600);
  };

  // HANDLE VEHICLE SAVE
  const handleSaveVehicle = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!vehicleForm.vehicleNumber?.trim() || !vehicleForm.ownerName?.trim()) {
      setErrorMessage('Please provide both Vehicle Number and Owner Name.');
      return;
    }

    const finalVehicle: VehicleRecord = {
      id: editingVehicle ? editingVehicle.id : `VEH-${Date.now().toString().slice(-4)}`,
      vehicleNumber: cleanVehicleNumber(vehicleForm.vehicleNumber),
      ownerName: vehicleForm.ownerName.trim(),
      model: vehicleForm.model?.trim() || 'Tractor Model',
      manufacturingYear: Number(vehicleForm.manufacturingYear) || 2024,
      chassisNumber: (vehicleForm.chassisNumber || '').trim().toUpperCase() || 'CH-PENDING',
      engineNumber: (vehicleForm.engineNumber || '').trim().toUpperCase() || 'ENG-PENDING',
      vehicleType: (vehicleForm.vehicleType as VehicleType) || 'Tractor',
      rcValidity: vehicleForm.rcValidity || '2039-01-01',
      insuranceExpiry: vehicleForm.insuranceExpiry || '2027-01-01',
      documentStatus: vehicleForm.documentStatus as any || 'Verified',
    };

    onSaveVehicle(finalVehicle);
    setSuccessMessage(`Vehicle ${finalVehicle.vehicleNumber} successfully recorded!`);
    setTimeout(() => {
      onClose();
    }, 600);
  };

  // HANDLE TRACTOR SAVE
  const handleSaveTractor = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!tractorForm.model?.trim() || !tractorForm.ownerName?.trim()) {
      setErrorMessage('Please provide Tractor Model and Customer Name.');
      return;
    }

    const finalTractor: TractorRecord = {
      id: editingTractor ? editingTractor.id : `TR-${Date.now().toString().slice(-6)}`,
      tractorNumber: tractorForm.tractorNumber?.trim() || `TR-KA-${Date.now().toString().slice(-3)}`,
      model: tractorForm.model.trim(),
      manufacturingYear: Number(tractorForm.manufacturingYear) || 2026,
      chassisNumber: (tractorForm.chassisNumber || '').trim().toUpperCase() || `TR-CH-${Date.now().toString().slice(-4)}`,
      ownerName: tractorForm.ownerName.trim(),
      ownerPhone: tractorForm.ownerPhone.trim() || 'N/A',
      village: tractorForm.village.trim() || 'Local Taluk',
      district: tractorForm.district || 'Belagavi',
      exchangeDetails: {
        hasExchange: tractorForm.hasExchange,
        exchangeModel: tractorForm.hasExchange ? tractorForm.exchangeModel : undefined,
        exchangeRegNo: tractorForm.hasExchange ? cleanVehicleNumber(tractorForm.exchangeRegNo) : undefined,
        exchangeValuation: tractorForm.hasExchange ? Number(tractorForm.exchangeValuation) : 0,
      },
      newTractorDetails: {
        horsePower: tractorForm.horsePower || '50 HP',
        implementsAttached: tractorForm.implementsAttached || 'Standard',
        salePrice: Number(tractorForm.salePrice) || 850000,
      },
      loanDetails: {
        financer: tractorForm.financer || 'Canara Bank',
        loanAccountNumber: tractorForm.loanAccountNumber || 'LOAN-TBD',
        sanctionedAmount: Number(tractorForm.sanctionedAmount) || 0,
        marginMoney: Number(tractorForm.marginMoney) || 0,
        subsidyApplied: tractorForm.subsidyApplied,
        subsidyAmount: tractorForm.subsidyApplied ? Number(tractorForm.subsidyAmount) : 0,
      },
      deliveryStatus: tractorForm.deliveryStatus,
      deliveryDate: todayStr,
    };

    onSaveTractor(finalTractor);
    setSuccessMessage(`Tractor record for ${finalTractor.ownerName} successfully saved!`);
    setTimeout(() => {
      onClose();
    }, 600);
  };

  // HANDLE WORK TRACKER SAVE
  const handleSaveWorkItem = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!workForm.clientName?.trim() || !workForm.vehicleNumber?.trim()) {
      setErrorMessage('Please provide Client Name and Vehicle Registration Number.');
      return;
    }

    const fees = Number(workForm.fees) || 0;
    const paid = Number(workForm.paidAmount) || 0;
    const pending = calculatePendingAmount(fees, paid);

    const finalWork: WorkTrackerItem = {
      id: editingWorkItem ? editingWorkItem.id : `WRK-${Date.now().toString().slice(-4)}`,
      clientName: workForm.clientName.trim(),
      vehicleNumber: cleanVehicleNumber(workForm.vehicleNumber),
      workType: (workForm.workType as WorkType) || 'RC Transfer',
      applicationDate: workForm.applicationDate || todayStr,
      submissionDate: workForm.submissionDate || todayStr,
      completionDate: workForm.workStatus === 'Completed' ? todayStr : undefined,
      fees,
      paidAmount: paid,
      pendingAmount: pending,
      workStatus: (workForm.workStatus as WorkStatus) || 'New',
      rtoOffice: workForm.rtoOffice || 'KA-22 (Belagavi)',
    };

    onSaveWorkItem(finalWork);
    setSuccessMessage(`RTO Work Order for ${finalWork.clientName} successfully saved!`);
    setTimeout(() => {
      onClose();
    }, 600);
  };

  // HANDLE EXPENSE SAVE
  const handleSaveExpense = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!expenseForm.description?.trim() || !expenseForm.amount) {
      setErrorMessage('Please provide expense description and amount.');
      return;
    }

    const finalExpense: ExpenseItem = {
      id: `EXP-${Date.now().toString().slice(-4)}`,
      date: expenseForm.date || todayStr,
      category: (expenseForm.category as ExpenseCategory) || 'RTO Govt Challan / Treasury',
      description: expenseForm.description.trim(),
      amount: Number(expenseForm.amount) || 0,
      paymentMode: (expenseForm.paymentMode as PaymentMode) || 'Cash',
    };

    onSaveExpense(finalExpense);
    setSuccessMessage(`Expense voucher of ₹${finalExpense.amount} saved!`);
    setTimeout(() => {
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full border border-slate-200 overflow-hidden my-6">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-slate-900 to-blue-950 p-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-600 rounded-lg">
              <UserPlus className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-extrabold text-base tracking-tight">
                DATA ENTRY AUTOMATION FORM
              </h3>
              <p className="text-xs text-blue-200">
                Auto-assigned ID • Live Duplicate Detection • Dynamic Pending Calculation
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 text-[11px] bg-white/10 px-2.5 py-1 rounded-full text-slate-300">
              <Calendar className="w-3.5 h-3.5" />
              <span>{todayStr}</span>
              <Clock className="w-3.5 h-3.5 ml-1" />
              <span>{currentTimeStr}</span>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-3 pt-2 gap-1 overflow-x-auto">
          <button
            type="button"
            onClick={() => {
              setActiveTab('client');
              setErrorMessage(null);
            }}
            className={`px-3.5 py-2 text-xs font-bold rounded-t-lg transition border-t border-x cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'client'
                ? 'bg-white text-blue-600 border-slate-200 border-b-white'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>1. Client Registration</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('tractor');
              setErrorMessage(null);
            }}
            className={`px-3.5 py-2 text-xs font-bold rounded-t-lg transition border-t border-x cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'tractor'
                ? 'bg-white text-amber-600 border-slate-200 border-b-white'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Tractor className="w-3.5 h-3.5" />
            <span>2. Tractor Showroom</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('work');
              setErrorMessage(null);
            }}
            className={`px-3.5 py-2 text-xs font-bold rounded-t-lg transition border-t border-x cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'work'
                ? 'bg-white text-emerald-600 border-slate-200 border-b-white'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <ClipboardList className="w-3.5 h-3.5" />
            <span>3. Work Tracker</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('vehicle');
              setErrorMessage(null);
            }}
            className={`px-3.5 py-2 text-xs font-bold rounded-t-lg transition border-t border-x cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'vehicle'
                ? 'bg-white text-indigo-600 border-slate-200 border-b-white'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Car className="w-3.5 h-3.5" />
            <span>4. Vehicle Register</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('expense');
              setErrorMessage(null);
            }}
            className={`px-3.5 py-2 text-xs font-bold rounded-t-lg transition border-t border-x cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'expense'
                ? 'bg-white text-red-600 border-slate-200 border-b-white'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Receipt className="w-3.5 h-3.5" />
            <span>5. Expense Voucher</span>
          </button>
        </div>

        {/* Feedback Messages */}
        {errorMessage && (
          <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-lg flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}
        {successMessage && (
          <div className="mx-6 mt-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-lg flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Modal Body / Tab Contents */}
        <div className="p-6 max-h-[70vh] overflow-y-auto">
          {/* TAB 1: CLIENT REGISTRATION */}
          {activeTab === 'client' && (
            <form onSubmit={handleSaveClient} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Client ID (Automatic) */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Client ID (Automatic)
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={clientForm.id}
                    className="w-full py-2 px-3 text-xs bg-slate-100 border border-slate-200 rounded-lg font-mono font-bold text-blue-700"
                  />
                </div>

                {/* Client Name */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Client Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Basavaraj Patil / Mallikarjun"
                    value={clientForm.clientName}
                    onChange={(e) => setClientForm({ ...clientForm, clientName: e.target.value })}
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Mobile Number */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    placeholder="10 digits e.g. 9845012345"
                    value={clientForm.mobileNumber}
                    onChange={(e) => setClientForm({ ...clientForm, mobileNumber: e.target.value })}
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>

                {/* Aadhaar Number */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Aadhaar Number (12 Digits)
                  </label>
                  <input
                    type="text"
                    maxLength={14}
                    placeholder="e.g. 1234 5678 9012"
                    value={clientForm.aadhaarNumber}
                    onChange={(e) => setClientForm({ ...clientForm, aadhaarNumber: e.target.value })}
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>

                {/* Karnataka District */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    District (Karnataka)
                  </label>
                  <select
                    value={clientForm.district}
                    onChange={(e) => setClientForm({ ...clientForm, district: e.target.value })}
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  >
                    {KARNATAKA_DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Address */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Address / Taluk</label>
                <input
                  type="text"
                  placeholder="Village/Taluk, Road, Near Landmark"
                  value={clientForm.address}
                  onChange={(e) => setClientForm({ ...clientForm, address: e.target.value })}
                  className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Vehicle Number */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Vehicle Number (Reg No) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. KA-22-T-4521"
                    value={clientForm.vehicleNumber}
                    onChange={(e) => setClientForm({ ...clientForm, vehicleNumber: e.target.value })}
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg font-mono focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 uppercase"
                  />
                </div>

                {/* Vehicle Type Dropdown */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Vehicle Type
                  </label>
                  <select
                    value={clientForm.vehicleType}
                    onChange={(e) =>
                      setClientForm({ ...clientForm, vehicleType: e.target.value as VehicleType })
                    }
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  >
                    {VEHICLE_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Chassis Number */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Chassis Number
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. MB1D575DISTA12908"
                    value={clientForm.chassisNumber}
                    onChange={(e) => setClientForm({ ...clientForm, chassisNumber: e.target.value })}
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg font-mono focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 uppercase"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Work Description Dropdown */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Work Description / Service
                  </label>
                  <select
                    value={clientForm.workDescription}
                    onChange={(e) =>
                      setClientForm({ ...clientForm, workDescription: e.target.value as WorkType })
                    }
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  >
                    {WORK_TYPES.map((w) => (
                      <option key={w} value={w}>
                        {w}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Work Status Dropdown */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Work Status
                  </label>
                  <select
                    value={clientForm.workStatus}
                    onChange={(e) =>
                      setClientForm({ ...clientForm, workStatus: e.target.value as WorkStatus })
                    }
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  >
                    {WORK_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Registration Date */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Registration Date
                  </label>
                  <input
                    type="date"
                    value={clientForm.registrationDate}
                    onChange={(e) =>
                      setClientForm({ ...clientForm, registrationDate: e.target.value })
                    }
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* RC Details */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">RC Details</label>
                  <input
                    type="text"
                    placeholder="e.g. Valid (Hypothecated: Canara Bank) / Individual"
                    value={clientForm.rcDetails}
                    onChange={(e) => setClientForm({ ...clientForm, rcDetails: e.target.value })}
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>

                {/* Insurance Details */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Insurance Details
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Active (Expires 2027-04) / Due Soon"
                    value={clientForm.insuranceDetails}
                    onChange={(e) =>
                      setClientForm({ ...clientForm, insuranceDetails: e.target.value })
                    }
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Notes & Special Instructions
                </label>
                <input
                  type="text"
                  placeholder="e.g. Bank Form 35 attached, pencil print taken..."
                  value={clientForm.notes}
                  onChange={(e) => setClientForm({ ...clientForm, notes: e.target.value })}
                  className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              {/* SAVE BUTTON */}
              <div className="pt-3 border-t border-slate-200 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold rounded-lg shadow-md cursor-pointer transition"
                >
                  <Save className="w-4 h-4" />
                  <span>SAVE ENTRY (Auto Update Worksheets)</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 2: TRACTOR SHOWROOM */}
          {activeTab === 'tractor' && (
            <form onSubmit={handleSaveTractor} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Stock / Tractor ID
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. TR-2026-005"
                    value={tractorForm.tractorNumber}
                    onChange={(e) => setTractorForm({ ...tractorForm, tractorNumber: e.target.value })}
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg font-mono focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Tractor Model *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Mahindra Yuvo Tech+ 585 / John Deere 5050D"
                    value={tractorForm.model}
                    onChange={(e) => setTractorForm({ ...tractorForm, model: e.target.value })}
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Horse Power (HP)</label>
                  <input
                    type="text"
                    placeholder="e.g. 49.3 HP / 50 HP"
                    value={tractorForm.horsePower}
                    onChange={(e) => setTractorForm({ ...tractorForm, horsePower: e.target.value })}
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Chassis Number</label>
                  <input
                    type="text"
                    placeholder="Chassis No"
                    value={tractorForm.chassisNumber}
                    onChange={(e) => setTractorForm({ ...tractorForm, chassisNumber: e.target.value })}
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg font-mono uppercase focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Sale Price (₹)</label>
                  <input
                    type="number"
                    value={tractorForm.salePrice}
                    onChange={(e) => setTractorForm({ ...tractorForm, salePrice: Number(e.target.value) })}
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Customer Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="Farmer / Buyer Name"
                    value={tractorForm.ownerName}
                    onChange={(e) => setTractorForm({ ...tractorForm, ownerName: e.target.value })}
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
                  <input
                    type="tel"
                    placeholder="10 digit contact"
                    value={tractorForm.ownerPhone}
                    onChange={(e) => setTractorForm({ ...tractorForm, ownerPhone: e.target.value })}
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Village & Taluk</label>
                  <input
                    type="text"
                    placeholder="Village Name"
                    value={tractorForm.village}
                    onChange={(e) => setTractorForm({ ...tractorForm, village: e.target.value })}
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Old Tractor Exchange Section */}
              <div className="p-3 bg-amber-50/60 border border-amber-200 rounded-xl space-y-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={tractorForm.hasExchange}
                    onChange={(e) => setTractorForm({ ...tractorForm, hasExchange: e.target.checked })}
                    className="w-4 h-4 text-amber-600 rounded"
                  />
                  <span className="text-xs font-bold text-amber-900">
                    Old Tractor Exchange Included?
                  </span>
                </label>

                {tractorForm.hasExchange && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2">
                    <input
                      type="text"
                      placeholder="Old Tractor Model (e.g. 2015 Swaraj 735)"
                      value={tractorForm.exchangeModel}
                      onChange={(e) => setTractorForm({ ...tractorForm, exchangeModel: e.target.value })}
                      className="py-1.5 px-3 text-xs bg-white border border-slate-300 rounded-lg"
                    />
                    <input
                      type="text"
                      placeholder="Exchange Reg No (e.g. KA-22-A-1234)"
                      value={tractorForm.exchangeRegNo}
                      onChange={(e) => setTractorForm({ ...tractorForm, exchangeRegNo: e.target.value })}
                      className="py-1.5 px-3 text-xs bg-white border border-slate-300 rounded-lg font-mono uppercase"
                    />
                    <input
                      type="number"
                      placeholder="Valuation Amount (₹)"
                      value={tractorForm.exchangeValuation}
                      onChange={(e) =>
                        setTractorForm({ ...tractorForm, exchangeValuation: Number(e.target.value) })
                      }
                      className="py-1.5 px-3 text-xs bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                )}
              </div>

              {/* Loan Details */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Bank / Financer</label>
                  <input
                    type="text"
                    placeholder="e.g. Canara Bank / SBI / HDFC Kisan"
                    value={tractorForm.financer}
                    onChange={(e) => setTractorForm({ ...tractorForm, financer: e.target.value })}
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Loan Sanctioned (₹)
                  </label>
                  <input
                    type="number"
                    value={tractorForm.sanctionedAmount}
                    onChange={(e) =>
                      setTractorForm({ ...tractorForm, sanctionedAmount: Number(e.target.value) })
                    }
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Delivery Status
                  </label>
                  <select
                    value={tractorForm.deliveryStatus}
                    onChange={(e) =>
                      setTractorForm({ ...tractorForm, deliveryStatus: e.target.value as DeliveryStatus })
                    }
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg"
                  >
                    <option value="Booked">Booked</option>
                    <option value="PDI Completed">PDI Completed</option>
                    <option value="In Showroom Yard">In Showroom Yard</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Key Handover Complete">Key Handover Complete</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-extrabold rounded-lg shadow-md cursor-pointer transition"
                >
                  <Save className="w-4 h-4" />
                  <span>SAVE TRACTOR ENTRY</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 3: WORK TRACKER */}
          {activeTab === 'work' && (
            <form onSubmit={handleSaveWorkItem} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Client Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="Full client name"
                    value={workForm.clientName}
                    onChange={(e) => setWorkForm({ ...workForm, clientName: e.target.value })}
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Vehicle Number *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. KA-22-T-4521"
                    value={workForm.vehicleNumber}
                    onChange={(e) => setWorkForm({ ...workForm, vehicleNumber: e.target.value })}
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg font-mono uppercase focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Work Type</label>
                  <select
                    value={workForm.workType}
                    onChange={(e) => setWorkForm({ ...workForm, workType: e.target.value as WorkType })}
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg"
                  >
                    {WORK_TYPES.map((w) => (
                      <option key={w} value={w}>
                        {w}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    RTO Office Jurisdiction
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. KA-22 (Belagavi) / KA-01 (Koramangala)"
                    value={workForm.rtoOffice}
                    onChange={(e) => setWorkForm({ ...workForm, rtoOffice: e.target.value })}
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Total Fee (₹)</label>
                  <input
                    type="number"
                    value={workForm.fees}
                    onChange={(e) => setWorkForm({ ...workForm, fees: Number(e.target.value) })}
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Paid Amount (₹)
                  </label>
                  <input
                    type="number"
                    value={workForm.paidAmount}
                    onChange={(e) => setWorkForm({ ...workForm, paidAmount: Number(e.target.value) })}
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg font-semibold text-emerald-700"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Pending Amount (Auto-Calculated)
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={`₹${calculatePendingAmount(workForm.fees || 0, workForm.paidAmount || 0)}`}
                    className="w-full py-2 px-3 text-xs bg-slate-100 border border-slate-200 rounded-lg font-mono font-bold text-red-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Work Status</label>
                  <select
                    value={workForm.workStatus}
                    onChange={(e) =>
                      setWorkForm({ ...workForm, workStatus: e.target.value as WorkStatus })
                    }
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg"
                  >
                    {WORK_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Application Date
                  </label>
                  <input
                    type="date"
                    value={workForm.applicationDate}
                    onChange={(e) => setWorkForm({ ...workForm, applicationDate: e.target.value })}
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold rounded-lg shadow-md cursor-pointer transition"
                >
                  <Save className="w-4 h-4" />
                  <span>SAVE RTO WORK ORDER</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 4: VEHICLE RECORD */}
          {activeTab === 'vehicle' && (
            <form onSubmit={handleSaveVehicle} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Vehicle Number (Reg No) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. KA-22-T-4521"
                    value={vehicleForm.vehicleNumber}
                    onChange={(e) => setVehicleForm({ ...vehicleForm, vehicleNumber: e.target.value })}
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg font-mono uppercase"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Owner Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="Registered Owner Name"
                    value={vehicleForm.ownerName}
                    onChange={(e) => setVehicleForm({ ...vehicleForm, ownerName: e.target.value })}
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Model</label>
                  <input
                    type="text"
                    placeholder="e.g. Mahindra 575 DI"
                    value={vehicleForm.model}
                    onChange={(e) => setVehicleForm({ ...vehicleForm, model: e.target.value })}
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Mfg Year</label>
                  <input
                    type="number"
                    value={vehicleForm.manufacturingYear}
                    onChange={(e) =>
                      setVehicleForm({ ...vehicleForm, manufacturingYear: Number(e.target.value) })
                    }
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Vehicle Type</label>
                  <select
                    value={vehicleForm.vehicleType}
                    onChange={(e) =>
                      setVehicleForm({ ...vehicleForm, vehicleType: e.target.value as VehicleType })
                    }
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg"
                  >
                    {VEHICLE_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Chassis Number</label>
                  <input
                    type="text"
                    value={vehicleForm.chassisNumber}
                    onChange={(e) => setVehicleForm({ ...vehicleForm, chassisNumber: e.target.value })}
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg font-mono uppercase"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Engine Number</label>
                  <input
                    type="text"
                    value={vehicleForm.engineNumber}
                    onChange={(e) => setVehicleForm({ ...vehicleForm, engineNumber: e.target.value })}
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg font-mono uppercase"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">RC Validity</label>
                  <input
                    type="date"
                    value={vehicleForm.rcValidity}
                    onChange={(e) => setVehicleForm({ ...vehicleForm, rcValidity: e.target.value })}
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Insurance Expiry
                  </label>
                  <input
                    type="date"
                    value={vehicleForm.insuranceExpiry}
                    onChange={(e) =>
                      setVehicleForm({ ...vehicleForm, insuranceExpiry: e.target.value })
                    }
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Document Status
                  </label>
                  <select
                    value={vehicleForm.documentStatus}
                    onChange={(e) =>
                      setVehicleForm({ ...vehicleForm, documentStatus: e.target.value as any })
                    }
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg"
                  >
                    <option value="Verified">Verified & Valid</option>
                    <option value="Missing Insurance">Missing Insurance</option>
                    <option value="Missing PUC">Missing PUC</option>
                    <option value="Original Submitted">Original RC Submitted</option>
                    <option value="Cleared">Cleared by RTO</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold rounded-lg shadow-md cursor-pointer transition"
                >
                  <Save className="w-4 h-4" />
                  <span>SAVE VEHICLE RECORD</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 5: EXPENSE VOUCHER */}
          {activeTab === 'expense' && (
            <form onSubmit={handleSaveExpense} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Expense Category
                  </label>
                  <select
                    value={expenseForm.category}
                    onChange={(e) =>
                      setExpenseForm({ ...expenseForm, category: e.target.value as ExpenseCategory })
                    }
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg"
                  >
                    <option value="RTO Govt Challan / Treasury">RTO Govt Challan / Treasury</option>
                    <option value="Inspection & Fitness Fee">Inspection & Fitness Fee</option>
                    <option value="Showroom Rent & Maintenance">Showroom Rent & Maintenance</option>
                    <option value="Office Utilities & Electricity">Office Utilities & Electricity</option>
                    <option value="Staff Salary & Incentives">Staff Salary & Incentives</option>
                    <option value="Fuel / Yard Transport">Fuel / Yard Transport</option>
                    <option value="Printing & Stamp Papers">Printing & Stamp Papers</option>
                    <option value="Agent Liaison / Miscellaneous">Agent Liaison / Miscellaneous</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Voucher Date</label>
                  <input
                    type="date"
                    value={expenseForm.date}
                    onChange={(e) => setExpenseForm({ ...expenseForm, date: e.target.value })}
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Description / Purpose *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Challan paid for Belagavi RTO client RC transfer"
                  value={expenseForm.description}
                  onChange={(e) => setExpenseForm({ ...expenseForm, description: e.target.value })}
                  className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Amount (₹) *</label>
                  <input
                    type="number"
                    required
                    value={expenseForm.amount}
                    onChange={(e) => setExpenseForm({ ...expenseForm, amount: Number(e.target.value) })}
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg font-bold text-red-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Payment Mode</label>
                  <select
                    value={expenseForm.paymentMode}
                    onChange={(e) =>
                      setExpenseForm({ ...expenseForm, paymentMode: e.target.value as PaymentMode })
                    }
                    className="w-full py-2 px-3 text-xs bg-white border border-slate-300 rounded-lg"
                  >
                    <option value="Cash">Cash</option>
                    <option value="UPI / GPay / PhonePe">UPI / GPay / PhonePe</option>
                    <option value="NEFT / RTGS">NEFT / RTGS</option>
                    <option value="Cheque">Cheque</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold rounded-lg shadow-md cursor-pointer transition"
                >
                  <Save className="w-4 h-4" />
                  <span>RECORD EXPENSE VOUCHER</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
