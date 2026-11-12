import React, { useState } from 'react';
import {
  Search,
  Plus,
  Trash2,
  Edit3,
  UserCheck,
  Phone,
  CreditCard,
  FileText,
  Filter,
} from 'lucide-react';
import { ClientRecord, VehicleType, WorkStatus } from '../types/index.ts';

interface ClientRegistrationViewProps {
  clients: ClientRecord[];
  onOpenDataEntry: () => void;
  onEditClient: (client: ClientRecord) => void;
  onDeleteClient: (client: ClientRecord) => void;
}

export const ClientRegistrationView: React.FC<ClientRegistrationViewProps> = ({
  clients,
  onOpenDataEntry,
  onEditClient,
  onDeleteClient,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');

  const filteredClients = clients.filter((client) => {
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      client.clientName.toLowerCase().includes(term) ||
      client.id.toLowerCase().includes(term) ||
      client.mobileNumber.includes(term) ||
      client.vehicleNumber.toLowerCase().includes(term) ||
      client.aadhaarNumber.includes(term) ||
      client.district.toLowerCase().includes(term) ||
      client.workDescription.toLowerCase().includes(term);

    const matchesType = selectedType === 'ALL' || client.vehicleType === selectedType;
    const matchesStatus = selectedStatus === 'ALL' || client.workStatus === selectedStatus;

    return matchesSearch && matchesType && matchesStatus;
  });

  return (
    <div className="space-y-4">
      {/* Module Title Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-blue-600" />
            <span>CLIENT REGISTRATION REGISTER (Form & Master Table)</span>
          </h2>
          <p className="text-xs text-slate-500">
            Auto Client ID assignment, Aadhaar & RC record tracking with duplicate detection.
          </p>
        </div>
        <button
          onClick={onOpenDataEntry}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg shadow-sm transition cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Register New Client</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
        {/* Search */}
        <div className="sm:col-span-6 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
          <input
            type="text"
            placeholder="Search Client ID (e.g. KA-CL-001), Name, Mobile, Vehicle No..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
        </div>

        {/* Vehicle Type Filter */}
        <div className="sm:col-span-3">
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="w-full py-2 px-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          >
            <option value="ALL">All Vehicle Types</option>
            <option value="Tractor">Tractor</option>
            <option value="Commercial Trailer">Commercial Trailer</option>
            <option value="Two Wheeler">Two Wheeler</option>
            <option value="Light Motor Vehicle (LMV)">Light Motor Vehicle (LMV)</option>
            <option value="Heavy Goods Vehicle (HGV)">Heavy Goods Vehicle (HGV)</option>
            <option value="Harvester / Agri Implements">Harvester / Agri Implements</option>
            <option value="Auto Rickshaw">Auto Rickshaw</option>
          </select>
        </div>

        {/* Work Status Filter */}
        <div className="sm:col-span-3">
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full py-2 px-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          >
            <option value="ALL">All Work Statuses</option>
            <option value="New">New</option>
            <option value="In Progress">In Progress</option>
            <option value="Documents Pending">Documents Pending</option>
            <option value="RTO Inspection Done">RTO Inspection Done</option>
            <option value="Completed">Completed</option>
            <option value="Delivered">Delivered</option>
          </select>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="sticky top-0 bg-slate-100 z-10 border-b border-slate-200">
              <tr>
                <th className="py-3 px-3 font-bold text-slate-700">Client ID</th>
                <th className="py-3 px-3 font-bold text-slate-700">Client Details</th>
                <th className="py-3 px-3 font-bold text-slate-700">Location & District</th>
                <th className="py-3 px-3 font-bold text-slate-700">Vehicle Info</th>
                <th className="py-3 px-3 font-bold text-slate-700">Chassis & RC Details</th>
                <th className="py-3 px-3 font-bold text-slate-700">Work Description</th>
                <th className="py-3 px-3 font-bold text-slate-700">Reg Date</th>
                <th className="py-3 px-3 font-bold text-slate-700">Work Status</th>
                <th className="py-3 px-3 font-bold text-slate-700 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredClients.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    No client records match your search criteria.
                  </td>
                </tr>
              ) : (
                filteredClients.map((client) => (
                  <tr key={client.id} className="hover:bg-blue-50/50 transition">
                    {/* Client ID */}
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span className="font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                        {client.id}
                      </span>
                    </td>

                    {/* Client Name & Contacts */}
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-900">{client.clientName}</div>
                      <div className="flex items-center gap-1.5 text-slate-500 text-[11px] mt-0.5">
                        <Phone className="w-3 h-3 text-slate-400" />
                        <span>{client.mobileNumber}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-400 text-[10px] mt-0.5 font-mono">
                        <CreditCard className="w-3 h-3" />
                        <span>Aadhaar: {client.aadhaarNumber}</span>
                      </div>
                    </td>

                    {/* Address & District */}
                    <td className="py-3 px-3 max-w-[200px]">
                      <div className="text-slate-700 truncate">{client.address}</div>
                      <div className="text-[11px] font-semibold text-indigo-700">{client.district}</div>
                    </td>

                    {/* Vehicle */}
                    <td className="py-3 px-3">
                      <div className="font-mono font-bold text-slate-900">{client.vehicleNumber}</div>
                      <div className="text-[11px] text-slate-500">{client.vehicleType}</div>
                    </td>

                    {/* Chassis & RC */}
                    <td className="py-3 px-3 max-w-[220px]">
                      <div className="font-mono text-[11px] text-slate-700 truncate" title={client.chassisNumber}>
                        Chassis: {client.chassisNumber}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 truncate" title={client.rcDetails}>
                        RC: {client.rcDetails}
                      </div>
                      <div className="text-[10px] text-emerald-700 truncate" title={client.insuranceDetails}>
                        Ins: {client.insuranceDetails}
                      </div>
                    </td>

                    {/* Work Description */}
                    <td className="py-3 px-3">
                      <div className="font-semibold text-slate-800">{client.workDescription}</div>
                      {client.notes && (
                        <div className="text-[11px] text-slate-400 italic truncate max-w-[180px]" title={client.notes}>
                          "{client.notes}"
                        </div>
                      )}
                    </td>

                    {/* Registration Date */}
                    <td className="py-3 px-3 whitespace-nowrap text-slate-600 font-medium">
                      {client.registrationDate}
                    </td>

                    {/* Work Status Badge */}
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                          client.workStatus === 'Completed'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : client.workStatus === 'Documents Pending'
                            ? 'bg-red-50 text-red-700 border-red-200'
                            : client.workStatus === 'In Progress'
                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        {client.workStatus}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => onEditClient(client)}
                          className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition cursor-pointer"
                          title="Edit Client"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDeleteClient(client)}
                          className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                          title="Delete Client"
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

        {/* Footer Info */}
        <div className="p-3 bg-slate-50 border-t border-slate-200 text-xs text-slate-500 flex items-center justify-between">
          <span>Showing {filteredClients.length} of {clients.length} total registered clients</span>
          <span className="font-semibold text-slate-700">Tip: Click Edit to update RC or status at any time</span>
        </div>
      </div>
    </div>
  );
};
