import React from 'react';
import {
  Users,
  Car,
  Tractor,
  Clock,
  CheckCircle2,
  AlertCircle,
  Calendar,
  IndianRupee,
  TrendingUp,
  FileSpreadsheet,
  PlusCircle,
  ExternalLink,
  ShieldAlert,
  ArrowUpRight,
  ClipboardList,
} from 'lucide-react';
import { DashboardMetrics, ClientRecord, WorkTrackerItem, TractorRecord } from '../types/index.ts';
import { ActiveTab } from './Navbar.tsx';

interface DashboardViewProps {
  metrics: DashboardMetrics;
  clients: ClientRecord[];
  workItems: WorkTrackerItem[];
  tractors: TractorRecord[];
  setActiveTab: (tab: ActiveTab) => void;
  onOpenDataEntry: (defaultTab?: 'client' | 'vehicle' | 'tractor' | 'work' | 'expense') => void;
  onDownloadExcel: () => void;
  onOpenGoogleSheets: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  metrics,
  clients,
  workItems,
  tractors,
  setActiveTab,
  onOpenDataEntry,
  onDownloadExcel,
  onOpenGoogleSheets,
}) => {
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  const recentClients = clients.slice(-5).reverse();
  const pendingWorkItems = workItems.filter(
    (w) => w.workStatus !== 'Completed' && w.workStatus !== 'Delivered'
  ).slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Top Banner Notice for Karnataka RTO & Tractor Business */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 opacity-10 flex items-center pr-8 pointer-events-none">
          <Tractor className="w-64 h-64 text-white" />
        </div>
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 bg-amber-400 text-slate-950 text-xs font-bold px-3 py-1 rounded-full mb-3 shadow-xs">
            <span>KARNATAKA RTO & TRACTOR BUSINESS WORKBOOK</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Karnataka RTO Agent & Tractor Showroom ERP
          </h1>
          <p className="text-slate-300 text-sm mt-2 leading-relaxed">
            Automated multi-sheet workbook system for managing Karnataka vehicle registrations (RC),
            hypothecation transfers, fitness certificates, tractor showroom inventory, agricultural bank loans,
            and income-expense accounts. Fully synchronized with ready-to-use Excel (.xlsx) and Google Sheets.
          </p>
          <div className="flex flex-wrap items-center gap-3 mt-4 pt-2">
            <button
              onClick={onDownloadExcel}
              className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold rounded-xl shadow-md transition cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              Download Ready-to-Use Excel (.xlsx)
            </button>
            <button
              onClick={onOpenGoogleSheets}
              className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-xl border border-white/20 transition cursor-pointer"
            >
              <ExternalLink className="w-4 h-4" />
              Sync to Google Sheets
            </button>
          </div>
        </div>
      </div>

      {/* Primary KPI Grid (8 Key Cards Requested) */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Clients */}
        <div
          onClick={() => setActiveTab('clients')}
          className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs hover:border-blue-400 hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Total Clients
            </span>
            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-lg group-hover:bg-blue-600 group-hover:text-white transition">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {metrics.totalClients}
            </span>
            <span className="text-xs text-blue-600 font-medium">Registered</span>
          </div>
          <p className="text-xs text-slate-400 mt-1">Karnataka client database</p>
        </div>

        {/* Total Registered Vehicles */}
        <div
          onClick={() => setActiveTab('vehicles')}
          className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs hover:border-indigo-400 hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Vehicles Managed
            </span>
            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-lg group-hover:bg-indigo-600 group-hover:text-white transition">
              <Car className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {metrics.totalVehicles}
            </span>
            <span className="text-xs text-indigo-600 font-medium">KA Registered</span>
          </div>
          <p className="text-xs text-slate-400 mt-1">Tractors, LMVs & Commercial</p>
        </div>

        {/* Total Tractor Records */}
        <div
          onClick={() => setActiveTab('tractors')}
          className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs hover:border-amber-400 hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Tractor Showroom
            </span>
            <div className="p-2.5 bg-amber-50 text-amber-600 rounded-lg group-hover:bg-amber-600 group-hover:text-white transition">
              <Tractor className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {metrics.totalTractors}
            </span>
            <span className="text-xs text-amber-600 font-medium">Units / Loans</span>
          </div>
          <p className="text-xs text-slate-400 mt-1">Sales, Exchanges & Subsidies</p>
        </div>

        {/* Pending Documents */}
        <div
          onClick={() => setActiveTab('work')}
          className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs hover:border-red-400 hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Pending Documents
            </span>
            <div className="p-2.5 bg-red-50 text-red-600 rounded-lg group-hover:bg-red-600 group-hover:text-white transition">
              <ShieldAlert className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-red-600">
              {metrics.pendingDocuments}
            </span>
            <span className="text-xs text-red-600 font-medium">Action Required</span>
          </div>
          <p className="text-xs text-slate-400 mt-1">Awaiting NOC / Form 29/30</p>
        </div>

        {/* Completed Work */}
        <div
          onClick={() => setActiveTab('work')}
          className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs hover:border-emerald-400 hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Completed Work
            </span>
            <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-lg group-hover:bg-emerald-600 group-hover:text-white transition">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-emerald-700">
              {metrics.completedWork}
            </span>
            <span className="text-xs text-emerald-600 font-medium">Delivered</span>
          </div>
          <p className="text-xs text-slate-400 mt-1">Smart cards & FC issued</p>
        </div>

        {/* Pending Work */}
        <div
          onClick={() => setActiveTab('work')}
          className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs hover:border-amber-400 hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Pending Work
            </span>
            <div className="p-2.5 bg-amber-50 text-amber-600 rounded-lg group-hover:bg-amber-600 group-hover:text-white transition">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-amber-600">
              {metrics.pendingWork}
            </span>
            <span className="text-xs text-amber-600 font-medium">At RTO Yard</span>
          </div>
          <p className="text-xs text-slate-400 mt-1">In scrutiny or testing lane</p>
        </div>

        {/* Today's Entries */}
        <div
          onClick={() => setActiveTab('clients')}
          className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs hover:border-purple-400 hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Today's Entries
            </span>
            <div className="p-2.5 bg-purple-50 text-purple-600 rounded-lg group-hover:bg-purple-600 group-hover:text-white transition">
              <Calendar className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {metrics.todayEntries}
            </span>
            <span className="text-xs text-purple-600 font-medium">Logged Today</span>
          </div>
          <p className="text-xs text-slate-400 mt-1">Automatic timestamping</p>
        </div>

        {/* Financial Surplus (Revenue - Expense) */}
        <div
          onClick={() => setActiveTab('reports')}
          className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs hover:border-emerald-400 hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Net Profit / Surplus
            </span>
            <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-lg group-hover:bg-emerald-600 group-hover:text-white transition">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-2xl font-extrabold text-emerald-700">
              {formatCurrency(metrics.netRevenue)}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Collected: {formatCurrency(metrics.totalFeesCollected)}
          </p>
        </div>
      </div>

      {/* Financial Health Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-600 text-xs font-bold uppercase mb-1">
            <span>Total Fees Billed</span>
            <IndianRupee className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">
            {formatCurrency(metrics.totalFeesBilled)}
          </div>
          <div className="mt-2 text-xs text-slate-500">
            All registered RTO work orders & client contracts
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-600 text-xs font-bold uppercase mb-1">
            <span>Client Pending Fees</span>
            <AlertCircle className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-black text-amber-600">
            {formatCurrency(metrics.totalPendingFees)}
          </div>
          <div className="mt-2 text-xs text-amber-700 font-medium">
            Outstanding balance to be collected from clients
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-600 text-xs font-bold uppercase mb-1">
            <span>Total Business Expenses</span>
            <IndianRupee className="w-4 h-4 text-red-600" />
          </div>
          <div className="text-2xl font-black text-red-600">
            {formatCurrency(metrics.totalExpenses)}
          </div>
          <div className="mt-2 text-xs text-slate-500">
            Treasury challans, staff salary, rent & field transit
          </div>
        </div>
      </div>

      {/* Quick Entry Action Buttons */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
        <h3 className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-3">
          ⚡ Quick Business Actions
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <button
            onClick={() => onOpenDataEntry('client')}
            className="flex flex-col items-center justify-center p-3.5 bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-xl transition text-center shadow-xs cursor-pointer"
          >
            <Users className="w-5 h-5 text-blue-600 mb-1.5" />
            <span className="text-xs font-bold text-slate-800">Register Client</span>
            <span className="text-[10px] text-slate-400">Auto Client ID</span>
          </button>

          <button
            onClick={() => onOpenDataEntry('tractor')}
            className="flex flex-col items-center justify-center p-3.5 bg-white hover:bg-amber-50 border border-slate-200 hover:border-amber-300 rounded-xl transition text-center shadow-xs cursor-pointer"
          >
            <Tractor className="w-5 h-5 text-amber-600 mb-1.5" />
            <span className="text-xs font-bold text-slate-800">Tractor Sale / Exchange</span>
            <span className="text-[10px] text-slate-400">Agri Loan / Subsidy</span>
          </button>

          <button
            onClick={() => onOpenDataEntry('work')}
            className="flex flex-col items-center justify-center p-3.5 bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 rounded-xl transition text-center shadow-xs cursor-pointer"
          >
            <ClipboardList className="w-5 h-5 text-emerald-600 mb-1.5" />
            <span className="text-xs font-bold text-slate-800">RTO Work Order</span>
            <span className="text-[10px] text-slate-400">RC / FC / HP Cancel</span>
          </button>

          <button
            onClick={() => onOpenDataEntry('vehicle')}
            className="flex flex-col items-center justify-center p-3.5 bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 rounded-xl transition text-center shadow-xs cursor-pointer"
          >
            <Car className="w-5 h-5 text-indigo-600 mb-1.5" />
            <span className="text-xs font-bold text-slate-800">Add Vehicle</span>
            <span className="text-[10px] text-slate-400">RC & Insurance Tracker</span>
          </button>

          <button
            onClick={() => onOpenDataEntry('expense')}
            className="flex flex-col items-center justify-center p-3.5 bg-white hover:bg-red-50 border border-slate-200 hover:border-red-300 rounded-xl transition text-center shadow-xs cursor-pointer"
          >
            <IndianRupee className="w-5 h-5 text-red-600 mb-1.5" />
            <span className="text-xs font-bold text-slate-800">Record Expense</span>
            <span className="text-[10px] text-slate-400">Challan / Rent / Fuel</span>
          </button>
        </div>
      </div>

      {/* Two Columns: Recent Registrations & Pending RTO Operations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Client Registrations */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Recent Client Registrations</h3>
              <p className="text-xs text-slate-500">Auto-assigned Client IDs with RTO status</p>
            </div>
            <button
              onClick={() => setActiveTab('clients')}
              className="text-xs font-bold text-blue-600 hover:text-blue-800 inline-flex items-center gap-1 cursor-pointer"
            >
              View All <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {recentClients.map((client) => (
              <div key={client.id} className="p-4 hover:bg-slate-50 transition flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold bg-slate-100 px-2 py-0.5 rounded text-slate-700">
                      {client.id}
                    </span>
                    <span className="text-sm font-bold text-slate-900">{client.clientName}</span>
                    <span className="text-xs text-slate-500 font-mono">({client.vehicleNumber})</span>
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    {client.workDescription} • {client.district} • Ph: {client.mobileNumber}
                  </div>
                </div>
                <span
                  className={`text-xs px-2.5 py-1 rounded-full font-semibold border ${
                    client.workStatus === 'Completed'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : client.workStatus === 'Documents Pending'
                      ? 'bg-red-50 text-red-700 border-red-200'
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                  }`}
                >
                  {client.workStatus}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Priority Pending Work Tracker */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Pending RTO Work & Balances</h3>
              <p className="text-xs text-slate-500">Applications undergoing RTO clearance</p>
            </div>
            <button
              onClick={() => setActiveTab('work')}
              className="text-xs font-bold text-blue-600 hover:text-blue-800 inline-flex items-center gap-1 cursor-pointer"
            >
              View All <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {pendingWorkItems.map((item) => (
              <div key={item.id} className="p-4 hover:bg-slate-50 transition flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-900">{item.clientName}</span>
                    <span className="text-xs text-slate-500 font-mono">({item.vehicleNumber})</span>
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    {item.workType} • Applied: {item.applicationDate}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold text-amber-700">
                    Pending: {formatCurrency(item.pendingAmount)}
                  </div>
                  <span className="inline-block text-[11px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded mt-1">
                    {item.workStatus}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
