import React, { useState } from 'react';
import {
  ClipboardList,
  Search,
  Plus,
  Edit3,
  Trash2,
  IndianRupee,
  Calendar,
  CheckCircle,
  AlertCircle,
  Clock,
} from 'lucide-react';
import { WorkTrackerItem } from '../types/index.ts';

interface WorkTrackerViewProps {
  workItems: WorkTrackerItem[];
  onOpenDataEntry: () => void;
  onEditWorkItem: (item: WorkTrackerItem) => void;
  onDeleteWorkItem: (item: WorkTrackerItem) => void;
  onQuickPay: (item: WorkTrackerItem) => void;
}

export const WorkTrackerView: React.FC<WorkTrackerViewProps> = ({
  workItems,
  onOpenDataEntry,
  onEditWorkItem,
  onDeleteWorkItem,
  onQuickPay,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  const filteredWorkItems = workItems.filter((item) => {
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      item.clientName.toLowerCase().includes(term) ||
      item.vehicleNumber.toLowerCase().includes(term) ||
      item.workType.toLowerCase().includes(term) ||
      (item.rtoOffice || '').toLowerCase().includes(term);

    const matchesStatus = statusFilter === 'ALL' || item.workStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalFees = filteredWorkItems.reduce((acc, w) => acc + (w.fees || 0), 0);
  const totalPaid = filteredWorkItems.reduce((acc, w) => acc + (w.paidAmount || 0), 0);
  const totalPending = filteredWorkItems.reduce((acc, w) => acc + (w.pendingAmount || 0), 0);

  return (
    <div className="space-y-4">
      {/* Title Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-emerald-600" />
            <span>RTO WORK TRACKER & FEE RECOVERY REGISTER</span>
          </h2>
          <p className="text-xs text-slate-500">
            Track RTO application milestones, fee collections, and automatic pending balances.
          </p>
        </div>
        <button
          onClick={onOpenDataEntry}
          className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-sm transition cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New RTO Work Application</span>
        </button>
      </div>

      {/* Mini Financial Summary Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-500 uppercase">Total Billed Fees</span>
            <div className="text-lg font-black text-slate-900">{formatCurrency(totalFees)}</div>
          </div>
          <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
            <IndianRupee className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-500 uppercase">Total Collected</span>
            <div className="text-lg font-black text-emerald-700">{formatCurrency(totalPaid)}</div>
          </div>
          <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
            <CheckCircle className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-500 uppercase">Outstanding Balance</span>
            <div className="text-lg font-black text-red-600">{formatCurrency(totalPending)}</div>
          </div>
          <div className="p-2 bg-red-50 text-red-600 rounded-lg">
            <AlertCircle className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
        <div className="sm:col-span-8 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
          <input
            type="text"
            placeholder="Search by Client Name, Vehicle Reg No, Work Type, RTO Office..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
          />
        </div>

        <div className="sm:col-span-4">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full py-2 px-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
          >
            <option value="ALL">All Work Statuses</option>
            <option value="New">New Application</option>
            <option value="In Progress">In Progress at RTO</option>
            <option value="Documents Pending">Documents Pending</option>
            <option value="RTO Inspection Done">RTO Inspection Done</option>
            <option value="Completed">Completed & Delivered</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="sticky top-0 bg-slate-100 z-10 border-b border-slate-200">
              <tr>
                <th className="py-3 px-3 font-bold text-slate-700">Client & Vehicle</th>
                <th className="py-3 px-3 font-bold text-slate-700">Work Type</th>
                <th className="py-3 px-3 font-bold text-slate-700">Application Date</th>
                <th className="py-3 px-3 font-bold text-slate-700">Submission / Completion</th>
                <th className="py-3 px-3 font-bold text-slate-700">Total Fees (₹)</th>
                <th className="py-3 px-3 font-bold text-slate-700">Paid Amount (₹)</th>
                <th className="py-3 px-3 font-bold text-slate-700">Pending Amount (₹)</th>
                <th className="py-3 px-3 font-bold text-slate-700">Work Status</th>
                <th className="py-3 px-3 font-bold text-slate-700">RTO Office</th>
                <th className="py-3 px-3 font-bold text-slate-700 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredWorkItems.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-slate-400">
                    No work items found matching criteria.
                  </td>
                </tr>
              ) : (
                filteredWorkItems.map((item) => (
                  <tr key={item.id} className="hover:bg-emerald-50/40 transition">
                    {/* Client & Vehicle */}
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-900">{item.clientName}</div>
                      <div className="font-mono text-[11px] text-blue-700 font-semibold mt-0.5">
                        {item.vehicleNumber}
                      </div>
                    </td>

                    {/* Work Type */}
                    <td className="py-3 px-3 font-medium text-slate-800">
                      {item.workType}
                    </td>

                    {/* App Date */}
                    <td className="py-3 px-3 text-slate-600 whitespace-nowrap">
                      {item.applicationDate}
                    </td>

                    {/* Sub / Comp */}
                    <td className="py-3 px-3 text-slate-600 whitespace-nowrap">
                      <div>Sub: {item.submissionDate}</div>
                      {item.completionDate && (
                        <div className="text-[11px] text-emerald-700 font-medium">
                          Done: {item.completionDate}
                        </div>
                      )}
                    </td>

                    {/* Fees */}
                    <td className="py-3 px-3 font-bold text-slate-900 whitespace-nowrap">
                      {formatCurrency(item.fees)}
                    </td>

                    {/* Paid */}
                    <td className="py-3 px-3 font-semibold text-emerald-700 whitespace-nowrap">
                      {formatCurrency(item.paidAmount)}
                    </td>

                    {/* Pending Amount (Auto Formula / Difference) */}
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className={`font-mono font-bold px-2 py-0.5 rounded text-xs ${
                          item.pendingAmount > 0
                            ? 'bg-red-50 text-red-700 border border-red-200'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        }`}
                      >
                        {formatCurrency(item.pendingAmount)}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                          item.workStatus === 'Completed'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : item.workStatus === 'Documents Pending'
                            ? 'bg-red-50 text-red-700 border-red-200'
                            : item.workStatus === 'In Progress'
                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        {item.workStatus}
                      </span>
                    </td>

                    {/* RTO Office */}
                    <td className="py-3 px-3 text-slate-600 whitespace-nowrap text-[11px]">
                      {item.rtoOffice || 'Karnataka RTO'}
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {item.pendingAmount > 0 && (
                          <button
                            onClick={() => onQuickPay(item)}
                            className="px-2 py-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded border border-emerald-200 transition cursor-pointer"
                            title="Collect Payment"
                          >
                            + Collect
                          </button>
                        )}
                        <button
                          onClick={() => onEditWorkItem(item)}
                          className="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition cursor-pointer"
                          title="Edit Work Record"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDeleteWorkItem(item)}
                          className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                          title="Delete Record"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
