import React, { useState } from 'react';
import {
  Car,
  Search,
  Plus,
  Edit3,
  Trash2,
  AlertTriangle,
  CheckCircle,
  FileBadge,
} from 'lucide-react';
import { VehicleRecord } from '../types/index.ts';

interface VehicleManagementViewProps {
  vehicles: VehicleRecord[];
  onOpenDataEntry: () => void;
  onEditVehicle: (vehicle: VehicleRecord) => void;
  onDeleteVehicle: (vehicle: VehicleRecord) => void;
}

export const VehicleManagementView: React.FC<VehicleManagementViewProps> = ({
  vehicles,
  onOpenDataEntry,
  onEditVehicle,
  onDeleteVehicle,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const todayStr = new Date().toISOString().slice(0, 10);
  const thirtyDaysAhead = new Date();
  thirtyDaysAhead.setDate(thirtyDaysAhead.getDate() + 30);
  const thirtyDaysAheadStr = thirtyDaysAhead.toISOString().slice(0, 10);

  const filteredVehicles = vehicles.filter((v) => {
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      v.vehicleNumber.toLowerCase().includes(term) ||
      v.ownerName.toLowerCase().includes(term) ||
      v.model.toLowerCase().includes(term) ||
      v.chassisNumber.toLowerCase().includes(term) ||
      v.engineNumber.toLowerCase().includes(term);

    const matchesStatus = statusFilter === 'ALL' || v.documentStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-4">
      {/* Title Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <Car className="w-5 h-5 text-indigo-600" />
            <span>VEHICLE MANAGEMENT & COMPLIANCE (RC & Insurance Tracker)</span>
          </h2>
          <p className="text-xs text-slate-500">
            Track engine & chassis numbers, RC validity dates, and insurance expiration warnings.
          </p>
        </div>
        <button
          onClick={onOpenDataEntry}
          className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg shadow-sm transition cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Vehicle</span>
        </button>
      </div>

      {/* Filter and Search */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
        <div className="sm:col-span-8 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
          <input
            type="text"
            placeholder="Search by Vehicle Number (e.g. KA-22-T-4521), Owner Name, Model, Chassis..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          />
        </div>

        <div className="sm:col-span-4">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full py-2 px-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          >
            <option value="ALL">All Document Statuses</option>
            <option value="Verified">Verified & Valid</option>
            <option value="Missing Insurance">Missing / Expired Insurance</option>
            <option value="Missing PUC">Missing PUC Certificate</option>
            <option value="Original Submitted">Original RC Submitted</option>
            <option value="Cleared">Cleared by RTO</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="sticky top-0 bg-slate-100 z-10 border-b border-slate-200">
              <tr>
                <th className="py-3 px-3 font-bold text-slate-700">Vehicle Reg No</th>
                <th className="py-3 px-3 font-bold text-slate-700">Owner Name</th>
                <th className="py-3 px-3 font-bold text-slate-700">Model & Mfg Year</th>
                <th className="py-3 px-3 font-bold text-slate-700">Chassis & Engine</th>
                <th className="py-3 px-3 font-bold text-slate-700">Vehicle Type</th>
                <th className="py-3 px-3 font-bold text-slate-700">RC Validity</th>
                <th className="py-3 px-3 font-bold text-slate-700">Insurance Expiry</th>
                <th className="py-3 px-3 font-bold text-slate-700">Doc Status</th>
                <th className="py-3 px-3 font-bold text-slate-700 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredVehicles.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    No vehicle records found.
                  </td>
                </tr>
              ) : (
                filteredVehicles.map((v) => {
                  const isInsuranceExpired = v.insuranceExpiry && v.insuranceExpiry < todayStr;
                  const isInsuranceExpiringSoon =
                    v.insuranceExpiry &&
                    v.insuranceExpiry >= todayStr &&
                    v.insuranceExpiry <= thirtyDaysAheadStr;

                  return (
                    <tr key={v.id} className="hover:bg-slate-50 transition">
                      {/* Vehicle Number */}
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2.5 py-1 rounded border border-slate-300">
                          {v.vehicleNumber}
                        </span>
                      </td>

                      {/* Owner */}
                      <td className="py-3 px-3 font-bold text-slate-800">
                        {v.ownerName}
                      </td>

                      {/* Model & Year */}
                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-900">{v.model}</div>
                        <div className="text-[11px] text-slate-500">Year: {v.manufacturingYear}</div>
                      </td>

                      {/* Chassis & Engine */}
                      <td className="py-3 px-3 font-mono text-[11px] max-w-[200px]">
                        <div className="text-slate-700 truncate" title={v.chassisNumber}>
                          Ch: {v.chassisNumber}
                        </div>
                        <div className="text-slate-500 truncate" title={v.engineNumber}>
                          Eng: {v.engineNumber}
                        </div>
                      </td>

                      {/* Vehicle Type */}
                      <td className="py-3 px-3 text-slate-700 whitespace-nowrap font-medium">
                        {v.vehicleType}
                      </td>

                      {/* RC Validity */}
                      <td className="py-3 px-3 whitespace-nowrap font-mono text-slate-700">
                        {v.rcValidity}
                      </td>

                      {/* Insurance Expiry */}
                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="flex items-center gap-1.5 font-mono">
                          <span
                            className={
                              isInsuranceExpired
                                ? 'text-red-600 font-bold'
                                : isInsuranceExpiringSoon
                                ? 'text-amber-600 font-bold'
                                : 'text-slate-700'
                            }
                          >
                            {v.insuranceExpiry}
                          </span>
                          {isInsuranceExpired && (
                            <span className="text-[10px] bg-red-100 text-red-700 px-1.5 py-0.2 rounded font-sans font-bold">
                              EXPIRED
                            </span>
                          )}
                          {isInsuranceExpiringSoon && (
                            <span className="text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded font-sans font-bold">
                              DUE SOON
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Doc Status */}
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                            v.documentStatus === 'Verified' || v.documentStatus === 'Cleared'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : v.documentStatus.includes('Missing')
                              ? 'bg-red-50 text-red-700 border-red-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}
                        >
                          {v.documentStatus}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => onEditVehicle(v)}
                            className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition cursor-pointer"
                            title="Edit Vehicle"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => onDeleteVehicle(v)}
                            className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                            title="Delete Vehicle"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
