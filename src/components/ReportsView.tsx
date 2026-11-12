import React, { useState } from 'react';
import {
  FileSpreadsheet,
  Calendar,
  Filter,
  IndianRupee,
  Clock,
  CheckCircle,
  Download,
  Search,
  User,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import {
  ClientRecord,
  WorkTrackerItem,
  ExpenseItem,
  TractorRecord,
} from '../types/index.ts';
import { filterRecordsByPeriod } from '../utils/calculations.ts';

interface ReportsViewProps {
  clients: ClientRecord[];
  workItems: WorkTrackerItem[];
  expenses: ExpenseItem[];
  tractors: TractorRecord[];
  onDownloadExcel: () => void;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  clients,
  workItems,
  expenses,
  tractors,
  onDownloadExcel,
}) => {
  const [activeReportTab, setActiveReportTab] = useState<
    'period' | 'pending' | 'clientHistory' | 'financial'
  >('period');

  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly' | 'all'>('monthly');
  const [clientSearch, setClientSearch] = useState('');

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  // Filtered by period
  const filteredWork = filterRecordsByPeriod(workItems, period);
  const filteredExpenses = filterRecordsByPeriod(expenses, period);
  const filteredClients = filterRecordsByPeriod(clients, period);

  const totalPeriodRevenue = filteredWork.reduce((acc, w) => acc + (w.paidAmount || 0), 0);
  const totalPeriodBilled = filteredWork.reduce((acc, w) => acc + (w.fees || 0), 0);
  const totalPeriodExpenses = filteredExpenses.reduce((acc, e) => acc + (e.amount || 0), 0);
  const netPeriodProfit = totalPeriodRevenue - totalPeriodExpenses;

  // Pending Work
  const pendingWorkItems = workItems.filter(
    (w) => w.workStatus !== 'Completed' && w.workStatus !== 'Delivered'
  );
  const totalPendingAmount = pendingWorkItems.reduce((acc, w) => acc + (w.pendingAmount || 0), 0);

  // Client History Search
  const matchingClient = clients.find(
    (c) =>
      c.id.toLowerCase() === clientSearch.trim().toLowerCase() ||
      c.clientName.toLowerCase().includes(clientSearch.trim().toLowerCase()) ||
      c.mobileNumber.includes(clientSearch.trim()) ||
      c.vehicleNumber.toLowerCase().includes(clientSearch.trim().toLowerCase())
  );

  const clientHistoryWork = matchingClient
    ? workItems.filter(
        (w) =>
          w.clientId === matchingClient.id ||
          w.clientName.toLowerCase() === matchingClient.clientName.toLowerCase() ||
          w.vehicleNumber.toLowerCase() === matchingClient.vehicleNumber.toLowerCase()
      )
    : [];

  const clientHistoryTractor = matchingClient
    ? tractors.filter(
        (t) =>
          t.ownerName.toLowerCase() === matchingClient.clientName.toLowerCase() ||
          t.ownerPhone === matchingClient.mobileNumber
      )
    : [];

  return (
    <div className="space-y-6">
      {/* Title Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-blue-600" />
            <span>BUSINESS REPORTS & CLIENT HISTORY</span>
          </h2>
          <p className="text-xs text-slate-500">
            Daily, weekly, and monthly statements, pending collections, and complete client audit trail.
          </p>
        </div>
        <button
          onClick={onDownloadExcel}
          className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-sm transition cursor-pointer self-start sm:self-auto"
        >
          <Download className="w-4 h-4" />
          <span>Export All Reports (.xlsx)</span>
        </button>
      </div>

      {/* Reports Sub-Navigation */}
      <div className="flex border-b border-slate-200 bg-white rounded-t-xl px-2 pt-2 gap-2 overflow-x-auto">
        <button
          onClick={() => setActiveReportTab('period')}
          className={`px-4 py-2 text-xs font-bold border-b-2 transition cursor-pointer whitespace-nowrap ${
            activeReportTab === 'period'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          📅 Periodical Reports (Daily / Weekly / Monthly)
        </button>
        <button
          onClick={() => setActiveReportTab('pending')}
          className={`px-4 py-2 text-xs font-bold border-b-2 transition cursor-pointer whitespace-nowrap ${
            activeReportTab === 'pending'
              ? 'border-red-600 text-red-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          ⚠️ Pending Work & Collections ({pendingWorkItems.length})
        </button>
        <button
          onClick={() => setActiveReportTab('clientHistory')}
          className={`px-4 py-2 text-xs font-bold border-b-2 transition cursor-pointer whitespace-nowrap ${
            activeReportTab === 'clientHistory'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          🔍 Client Complete History
        </button>
        <button
          onClick={() => setActiveReportTab('financial')}
          className={`px-4 py-2 text-xs font-bold border-b-2 transition cursor-pointer whitespace-nowrap ${
            activeReportTab === 'financial'
              ? 'border-emerald-600 text-emerald-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          📊 Income vs Expense Statement
        </button>
      </div>

      {/* Tab 1: Periodical Reports */}
      {activeReportTab === 'period' && (
        <div className="space-y-4">
          {/* Period Selector */}
          <div className="flex items-center justify-between bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
            <span className="text-xs font-bold text-slate-700">Select Reporting Timeframe:</span>
            <div className="flex items-center gap-1.5">
              {(['daily', 'weekly', 'monthly', 'all'] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition capitalize cursor-pointer ${
                    period === p
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {p === 'all' ? 'All Time' : `${p} Report`}
                </button>
              ))}
            </div>
          </div>

          {/* Metrics summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <span className="text-xs font-bold text-slate-500 uppercase">Work Applications</span>
              <div className="text-2xl font-black text-slate-900 mt-1">{filteredWork.length}</div>
              <span className="text-[10px] text-slate-400">In selected period</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <span className="text-xs font-bold text-slate-500 uppercase">Fees Collected</span>
              <div className="text-2xl font-black text-emerald-700 mt-1">
                {formatCurrency(totalPeriodRevenue)}
              </div>
              <span className="text-[10px] text-slate-400">Billed: {formatCurrency(totalPeriodBilled)}</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <span className="text-xs font-bold text-slate-500 uppercase">Expenses Incurred</span>
              <div className="text-2xl font-black text-red-600 mt-1">
                {formatCurrency(totalPeriodExpenses)}
              </div>
              <span className="text-[10px] text-slate-400">Treasury challans & fuel</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <span className="text-xs font-bold text-slate-500 uppercase">Net Operating Surplus</span>
              <div className="text-2xl font-black text-emerald-600 mt-1">
                {formatCurrency(netPeriodProfit)}
              </div>
              <span className="text-[10px] text-slate-400">Net after expenses</span>
            </div>
          </div>

          {/* Details Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-3 bg-slate-50 border-b border-slate-200 font-bold text-xs text-slate-700">
              Work Orders in Selected Period ({period})
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-slate-100 border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3 font-bold text-slate-700">Client</th>
                    <th className="py-2.5 px-3 font-bold text-slate-700">Vehicle</th>
                    <th className="py-2.5 px-3 font-bold text-slate-700">Work Type</th>
                    <th className="py-2.5 px-3 font-bold text-slate-700">Date</th>
                    <th className="py-2.5 px-3 font-bold text-slate-700">Fees</th>
                    <th className="py-2.5 px-3 font-bold text-slate-700">Paid</th>
                    <th className="py-2.5 px-3 font-bold text-slate-700">Pending</th>
                    <th className="py-2.5 px-3 font-bold text-slate-700">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredWork.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-slate-400">
                        No work records found for this period.
                      </td>
                    </tr>
                  ) : (
                    filteredWork.map((w) => (
                      <tr key={w.id} className="hover:bg-slate-50">
                        <td className="py-2.5 px-3 font-bold text-slate-900">{w.clientName}</td>
                        <td className="py-2.5 px-3 font-mono text-blue-700">{w.vehicleNumber}</td>
                        <td className="py-2.5 px-3">{w.workType}</td>
                        <td className="py-2.5 px-3 text-slate-500">{w.applicationDate}</td>
                        <td className="py-2.5 px-3 font-semibold">{formatCurrency(w.fees)}</td>
                        <td className="py-2.5 px-3 text-emerald-700 font-semibold">{formatCurrency(w.paidAmount)}</td>
                        <td className="py-2.5 px-3 font-bold text-red-600">{formatCurrency(w.pendingAmount)}</td>
                        <td className="py-2.5 px-3">
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                            {w.workStatus}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Pending Work Report */}
      {activeReportTab === 'pending' && (
        <div className="space-y-4">
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-amber-900">
                Pending Work & Outstanding RTO Balances
              </h3>
              <p className="text-xs text-amber-700 mt-0.5">
                Total outstanding uncollected balance: <strong>{formatCurrency(totalPendingAmount)}</strong> across {pendingWorkItems.length} active files.
              </p>
            </div>
            <div className="text-right">
              <span className="text-2xl font-black text-amber-900">
                {formatCurrency(totalPendingAmount)}
              </span>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-slate-100 border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-3 font-bold text-slate-700">Client Name</th>
                    <th className="py-3 px-3 font-bold text-slate-700">Vehicle No</th>
                    <th className="py-3 px-3 font-bold text-slate-700">Work Type</th>
                    <th className="py-3 px-3 font-bold text-slate-700">Applied Date</th>
                    <th className="py-3 px-3 font-bold text-slate-700">Current Status</th>
                    <th className="py-3 px-3 font-bold text-slate-700">Total Fee</th>
                    <th className="py-3 px-3 font-bold text-slate-700">Paid</th>
                    <th className="py-3 px-3 font-bold text-slate-700 text-right">Pending Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pendingWorkItems.map((item) => (
                    <tr key={item.id} className="hover:bg-amber-50/50">
                      <td className="py-3 px-3 font-bold text-slate-900">{item.clientName}</td>
                      <td className="py-3 px-3 font-mono text-blue-700 font-bold">{item.vehicleNumber}</td>
                      <td className="py-3 px-3 text-slate-800">{item.workType}</td>
                      <td className="py-3 px-3 text-slate-600">{item.applicationDate}</td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-amber-800">
                          {item.workStatus}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-700">{formatCurrency(item.fees)}</td>
                      <td className="py-3 px-3 text-emerald-700 font-semibold">{formatCurrency(item.paidAmount)}</td>
                      <td className="py-3 px-3 font-mono font-bold text-red-600 text-right">
                        {formatCurrency(item.pendingAmount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Client Complete History */}
      {activeReportTab === 'clientHistory' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Search Client by Name, Mobile, Aadhaar, or Vehicle Number:
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
              <input
                type="text"
                placeholder="Type e.g. Basavaraj Patil, 9845123456, or KA-22-T-4521..."
                value={clientSearch}
                onChange={(e) => setClientSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
          </div>

          {matchingClient ? (
            <div className="space-y-4">
              {/* Client Profile Card */}
              <div className="bg-indigo-50/60 border border-indigo-200 rounded-xl p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold bg-indigo-600 text-white px-2.5 py-0.5 rounded">
                        {matchingClient.id}
                      </span>
                      <h3 className="text-base font-extrabold text-slate-900">
                        {matchingClient.clientName}
                      </h3>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      {matchingClient.address}, {matchingClient.district} • Ph: {matchingClient.mobileNumber}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5 font-mono">
                      Aadhaar: {matchingClient.aadhaarNumber} • Vehicle: {matchingClient.vehicleNumber} ({matchingClient.vehicleType})
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-semibold text-slate-500">Registration Date</span>
                    <div className="text-sm font-bold text-slate-800">{matchingClient.registrationDate}</div>
                    <span className="inline-block mt-1 px-2.5 py-0.5 text-xs font-bold rounded-full bg-blue-100 text-blue-800">
                      {matchingClient.workStatus}
                    </span>
                  </div>
                </div>
              </div>

              {/* RTO Work History for this client */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="p-3 bg-slate-50 border-b border-slate-200 font-bold text-xs text-slate-800">
                  RTO Application Records for {matchingClient.clientName}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead className="bg-slate-100 border-b border-slate-200">
                      <tr>
                        <th className="py-2.5 px-3 font-bold text-slate-700">Work Type</th>
                        <th className="py-2.5 px-3 font-bold text-slate-700">Applied Date</th>
                        <th className="py-2.5 px-3 font-bold text-slate-700">Submission Date</th>
                        <th className="py-2.5 px-3 font-bold text-slate-700">Fees</th>
                        <th className="py-2.5 px-3 font-bold text-slate-700">Paid</th>
                        <th className="py-2.5 px-3 font-bold text-slate-700">Pending</th>
                        <th className="py-2.5 px-3 font-bold text-slate-700">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {clientHistoryWork.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-6 text-center text-slate-400">
                            No separate work order lines recorded yet.
                          </td>
                        </tr>
                      ) : (
                        clientHistoryWork.map((w) => (
                          <tr key={w.id}>
                            <td className="py-2.5 px-3 font-bold text-slate-900">{w.workType}</td>
                            <td className="py-2.5 px-3 text-slate-600">{w.applicationDate}</td>
                            <td className="py-2.5 px-3 text-slate-600">{w.submissionDate}</td>
                            <td className="py-2.5 px-3 font-semibold">{formatCurrency(w.fees)}</td>
                            <td className="py-2.5 px-3 text-emerald-700 font-semibold">{formatCurrency(w.paidAmount)}</td>
                            <td className="py-2.5 px-3 font-bold text-red-600">{formatCurrency(w.pendingAmount)}</td>
                            <td className="py-2.5 px-3">
                              <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700">
                                {w.workStatus}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Tractor Showroom Transactions if any */}
              {clientHistoryTractor.length > 0 && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
                  <div className="p-3 bg-amber-50 border-b border-amber-200 font-bold text-xs text-amber-900">
                    Tractor Showroom Purchases & Loans for {matchingClient.clientName}
                  </div>
                  <div className="p-4 space-y-3">
                    {clientHistoryTractor.map((t) => (
                      <div key={t.id} className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs flex justify-between items-center">
                        <div>
                          <div className="font-bold text-slate-900">{t.model} ({t.newTractorDetails.horsePower})</div>
                          <div className="text-slate-500 mt-0.5">
                            Chassis: {t.chassisNumber} • Price: {formatCurrency(t.newTractorDetails.salePrice)}
                          </div>
                          <div className="text-indigo-700 mt-0.5 font-semibold">
                            Loan: {t.loanDetails.financer} ({formatCurrency(t.loanDetails.sanctionedAmount)})
                          </div>
                        </div>
                        <span className="font-bold text-xs px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
                          {t.deliveryStatus}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white p-12 text-center text-slate-400 rounded-xl border border-slate-200">
              Enter a client name, mobile number, or vehicle number above to view their comprehensive history.
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Financial Statement */}
      {activeReportTab === 'financial' && (
        <div className="space-y-4">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs max-w-2xl mx-auto">
            <h3 className="text-base font-extrabold text-slate-900 mb-4 pb-2 border-b border-slate-100">
              INCOME & OPERATING EXPENSE AUDIT STATEMENT
            </h3>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-600 font-medium">Gross RTO Client Fees Billed:</span>
                <span className="font-bold text-slate-900">
                  {formatCurrency(workItems.reduce((acc, w) => acc + (w.fees || 0), 0))}
                </span>
              </div>

              <div className="flex justify-between py-2 border-b border-slate-100 text-emerald-700 font-semibold">
                <span>Total Fees Collected to Date (Revenue):</span>
                <span>
                  {formatCurrency(workItems.reduce((acc, w) => acc + (w.paidAmount || 0), 0))}
                </span>
              </div>

              <div className="flex justify-between py-2 border-b border-slate-100 text-amber-700 font-semibold">
                <span>Total Client Unpaid / Pending Balance:</span>
                <span>
                  {formatCurrency(workItems.reduce((acc, w) => acc + (w.pendingAmount || 0), 0))}
                </span>
              </div>

              <div className="flex justify-between py-2 border-b border-slate-100 text-red-600 font-semibold">
                <span>Total Operational & Challan Expenses:</span>
                <span>
                  - {formatCurrency(expenses.reduce((acc, e) => acc + (e.amount || 0), 0))}
                </span>
              </div>

              <div className="flex justify-between py-3 border-t-2 border-slate-900 text-base font-extrabold bg-emerald-50 px-3 rounded-lg text-emerald-900">
                <span>Net Business Operating Surplus (Profit):</span>
                <span>
                  {formatCurrency(
                    workItems.reduce((acc, w) => acc + (w.paidAmount || 0), 0) -
                      expenses.reduce((acc, e) => acc + (e.amount || 0), 0)
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
