import React, { useState } from 'react';
import {
  Receipt,
  Search,
  Plus,
  Trash2,
  IndianRupee,
  Calendar,
  CreditCard,
  PieChart,
} from 'lucide-react';
import { ExpenseItem, ExpenseCategory } from '../types/index.ts';

interface ExpenseManagementViewProps {
  expenses: ExpenseItem[];
  onOpenDataEntry: () => void;
  onDeleteExpense: (expense: ExpenseItem) => void;
}

export const ExpenseManagementView: React.FC<ExpenseManagementViewProps> = ({
  expenses,
  onOpenDataEntry,
  onDeleteExpense,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  const filteredExpenses = expenses.filter((e) => {
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      e.description.toLowerCase().includes(term) ||
      e.category.toLowerCase().includes(term) ||
      e.paymentMode.toLowerCase().includes(term);

    const matchesCategory = categoryFilter === 'ALL' || e.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const totalExpenseAmount = filteredExpenses.reduce((acc, e) => acc + (e.amount || 0), 0);

  // Group by category for quick summary
  const categoryTotals: Record<string, number> = {};
  expenses.forEach((e) => {
    categoryTotals[e.category] = (categoryTotals[e.category] || 0) + e.amount;
  });

  return (
    <div className="space-y-4">
      {/* Title Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <Receipt className="w-5 h-5 text-red-600" />
            <span>EXPENSE MANAGEMENT & RTO CHALLAN VOUCHERS</span>
          </h2>
          <p className="text-xs text-slate-500">
            Log official RTO treasury challans, green e-stamp papers, office rent, and operational costs.
          </p>
        </div>
        <button
          onClick={onOpenDataEntry}
          className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg shadow-sm transition cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Expense Voucher</span>
        </button>
      </div>

      {/* Expense Categories Breakdown */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-bold text-slate-500 uppercase">Total Expenses</span>
          <div className="text-xl font-black text-red-600 mt-1">
            {formatCurrency(totalExpenseAmount)}
          </div>
          <span className="text-[10px] text-slate-400">All filtered vouchers</span>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-bold text-slate-500 uppercase">Govt Challans</span>
          <div className="text-xl font-black text-slate-900 mt-1">
            {formatCurrency(categoryTotals['RTO Govt Challan / Treasury'] || 0)}
          </div>
          <span className="text-[10px] text-slate-400">Official Treasury Payments</span>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-bold text-slate-500 uppercase">Inspection Fees</span>
          <div className="text-xl font-black text-slate-900 mt-1">
            {formatCurrency(categoryTotals['Inspection & Fitness Fee'] || 0)}
          </div>
          <span className="text-[10px] text-slate-400">Testing lanes & yard tests</span>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-bold text-slate-500 uppercase">Fuel & Transport</span>
          <div className="text-xl font-black text-slate-900 mt-1">
            {formatCurrency(categoryTotals['Fuel / Yard Transport'] || 0)}
          </div>
          <span className="text-[10px] text-slate-400">Tractor demo & RTO yard trips</span>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
        <div className="sm:col-span-8 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
          <input
            type="text"
            placeholder="Search description, category, payment mode..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
          />
        </div>

        <div className="sm:col-span-4">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full py-2 px-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
          >
            <option value="ALL">All Categories</option>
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
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="sticky top-0 bg-slate-100 z-10 border-b border-slate-200">
              <tr>
                <th className="py-3 px-3 font-bold text-slate-700">Expense ID</th>
                <th className="py-3 px-3 font-bold text-slate-700">Date</th>
                <th className="py-3 px-3 font-bold text-slate-700">Category</th>
                <th className="py-3 px-3 font-bold text-slate-700">Description</th>
                <th className="py-3 px-3 font-bold text-slate-700">Amount (₹)</th>
                <th className="py-3 px-3 font-bold text-slate-700">Payment Mode</th>
                <th className="py-3 px-3 font-bold text-slate-700 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredExpenses.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    No expense records found.
                  </td>
                </tr>
              ) : (
                filteredExpenses.map((exp) => (
                  <tr key={exp.id} className="hover:bg-red-50/30 transition">
                    {/* ID */}
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span className="font-mono font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                        {exp.id}
                      </span>
                    </td>

                    {/* Date */}
                    <td className="py-3 px-3 whitespace-nowrap text-slate-600 font-mono">
                      {exp.date}
                    </td>

                    {/* Category */}
                    <td className="py-3 px-3 font-bold text-slate-800">
                      {exp.category}
                    </td>

                    {/* Description */}
                    <td className="py-3 px-3 text-slate-700 max-w-sm">
                      {exp.description}
                    </td>

                    {/* Amount */}
                    <td className="py-3 px-3 font-mono font-bold text-red-600 whitespace-nowrap">
                      {formatCurrency(exp.amount)}
                    </td>

                    {/* Payment Mode */}
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span className="inline-block bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[11px] font-medium border border-slate-200">
                        {exp.paymentMode}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <button
                        onClick={() => onDeleteExpense(exp)}
                        className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                        title="Delete Voucher"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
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
