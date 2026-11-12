import React, { useState } from 'react';
import {
  Tractor,
  Search,
  Plus,
  Edit3,
  Trash2,
  Building2,
  Tag,
  CheckCircle2,
  Clock,
  Landmark,
  IndianRupee,
} from 'lucide-react';
import { TractorRecord } from '../types/index.ts';

interface TractorShowroomViewProps {
  tractors: TractorRecord[];
  onOpenDataEntry: () => void;
  onEditTractor: (tractor: TractorRecord) => void;
  onDeleteTractor: (tractor: TractorRecord) => void;
}

export const TractorShowroomView: React.FC<TractorShowroomViewProps> = ({
  tractors,
  onOpenDataEntry,
  onEditTractor,
  onDeleteTractor,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [deliveryFilter, setDeliveryFilter] = useState('ALL');

  const formatCurrency = (val?: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  const filteredTractors = tractors.filter((t) => {
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      t.tractorNumber.toLowerCase().includes(term) ||
      t.model.toLowerCase().includes(term) ||
      t.ownerName.toLowerCase().includes(term) ||
      t.village.toLowerCase().includes(term) ||
      t.district.toLowerCase().includes(term) ||
      t.chassisNumber.toLowerCase().includes(term) ||
      t.loanDetails.financer.toLowerCase().includes(term);

    const matchesDelivery =
      deliveryFilter === 'ALL' || t.deliveryStatus === deliveryFilter;

    return matchesSearch && matchesDelivery;
  });

  return (
    <div className="space-y-4">
      {/* Title Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <Tractor className="w-5 h-5 text-amber-600" />
            <span>TRACTOR SHOWROOM SALES, INVENTORY & AGRI LOANS</span>
          </h2>
          <p className="text-xs text-slate-500">
            Showroom sales, old tractor exchange valuations, bank loans, and Krishi Yantra Dhare subsidies.
          </p>
        </div>
        <button
          onClick={onOpenDataEntry}
          className="inline-flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-lg shadow-sm transition cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Record Tractor Sale / Inventory</span>
        </button>
      </div>

      {/* Filter and Search */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
        <div className="sm:col-span-8 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
          <input
            type="text"
            placeholder="Search by Tractor Model (e.g. Mahindra, John Deere), Customer Name, Bank, Village..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
          />
        </div>

        <div className="sm:col-span-4">
          <select
            value={deliveryFilter}
            onChange={(e) => setDeliveryFilter(e.target.value)}
            className="w-full py-2 px-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
          >
            <option value="ALL">All Delivery Statuses</option>
            <option value="Booked">Booked</option>
            <option value="PDI Completed">PDI Completed</option>
            <option value="In Showroom Yard">In Showroom Yard</option>
            <option value="Delivered">Delivered</option>
            <option value="Key Handover Complete">Key Handover Complete</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="sticky top-0 bg-slate-100 z-10 border-b border-slate-200">
              <tr>
                <th className="py-3 px-3 font-bold text-slate-700">Stock / Tractor No</th>
                <th className="py-3 px-3 font-bold text-slate-700">Model & HP Details</th>
                <th className="py-3 px-3 font-bold text-slate-700">Customer & Village</th>
                <th className="py-3 px-3 font-bold text-slate-700">Sale Price & Implements</th>
                <th className="py-3 px-3 font-bold text-slate-700">Old Tractor Exchange</th>
                <th className="py-3 px-3 font-bold text-slate-700">Bank Loan & Subsidy</th>
                <th className="py-3 px-3 font-bold text-slate-700">Delivery Status</th>
                <th className="py-3 px-3 font-bold text-slate-700 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTractors.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    No tractor records found.
                  </td>
                </tr>
              ) : (
                filteredTractors.map((t) => (
                  <tr key={t.id} className="hover:bg-amber-50/40 transition">
                    {/* Stock No */}
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span className="font-mono font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                        {t.tractorNumber}
                      </span>
                      <div className="text-[10px] text-slate-400 font-mono mt-1">
                        Ch: {t.chassisNumber}
                      </div>
                    </td>

                    {/* Model & HP */}
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-900">{t.model}</div>
                      <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                        <span className="font-semibold text-amber-700">{t.newTractorDetails.horsePower}</span>
                        <span>•</span>
                        <span>Year: {t.manufacturingYear}</span>
                      </div>
                    </td>

                    {/* Customer & Location */}
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-800">{t.ownerName}</div>
                      <div className="text-slate-500 text-[11px]">{t.ownerPhone}</div>
                      <div className="text-indigo-700 text-[10px] font-medium">
                        {t.village}, {t.district}
                      </div>
                    </td>

                    {/* Sale Price & Implements */}
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-900">
                        {formatCurrency(t.newTractorDetails.salePrice)}
                      </div>
                      <div className="text-[10px] text-slate-500 max-w-[180px] truncate" title={t.newTractorDetails.implementsAttached}>
                        {t.newTractorDetails.implementsAttached}
                      </div>
                    </td>

                    {/* Exchange */}
                    <td className="py-3 px-3">
                      {t.exchangeDetails.hasExchange ? (
                        <div>
                          <span className="text-[10px] font-bold bg-purple-50 text-purple-700 px-1.5 py-0.5 rounded border border-purple-200">
                            Exchange Accepted
                          </span>
                          <div className="font-semibold text-slate-800 text-[11px] mt-1">
                            {t.exchangeDetails.exchangeModel}
                          </div>
                          <div className="text-emerald-700 font-medium text-[11px]">
                            Val: {formatCurrency(t.exchangeDetails.exchangeValuation)}
                          </div>
                        </div>
                      ) : (
                        <span className="text-slate-400 text-[11px]">Direct Sale (No Exchange)</span>
                      )}
                    </td>

                    {/* Bank Loan & Subsidy */}
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-1 font-semibold text-slate-800">
                        <Landmark className="w-3.5 h-3.5 text-slate-500" />
                        <span>{t.loanDetails.financer}</span>
                      </div>
                      <div className="text-[11px] text-slate-600 mt-0.5">
                        Loan: {formatCurrency(t.loanDetails.sanctionedAmount)} • Margin: {formatCurrency(t.loanDetails.marginMoney)}
                      </div>
                      {t.loanDetails.subsidyApplied && (
                        <div className="text-[10px] font-bold text-emerald-700 mt-0.5">
                          ✓ DBT Subsidy ({formatCurrency(t.loanDetails.subsidyAmount || 75000)})
                        </div>
                      )}
                    </td>

                    {/* Delivery Status */}
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                          t.deliveryStatus === 'Delivered' || t.deliveryStatus === 'Key Handover Complete'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : t.deliveryStatus === 'PDI Completed'
                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        {t.deliveryStatus}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => onEditTractor(t)}
                          className="p-1.5 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition cursor-pointer"
                          title="Edit Tractor Record"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDeleteTractor(t)}
                          className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                          title="Delete Tractor Record"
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
