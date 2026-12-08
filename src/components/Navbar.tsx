import React from 'react';
import {
  FileSpreadsheet,
  Tractor,
  Users,
  Car,
  ClipboardList,
  Receipt,
  BarChart3,
  Download,
  PlusCircle,
  Code2,
  Cloud,
  Laptop,
} from 'lucide-react';

export type ActiveTab =
  | 'dashboard'
  | 'clients'
  | 'vehicles'
  | 'tractors'
  | 'work'
  | 'expenses'
  | 'reports';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onOpenDataEntry: () => void;
  onDownloadExcel: () => void;
  onOpenGoogleSheets: () => void;
  onOpenCloudSync: () => void;
  onOpenVbaGuide: () => void;
  isDownloading?: boolean;
  syncedUserEmail?: string | null;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenDataEntry,
  onDownloadExcel,
  onOpenGoogleSheets,
  onOpenCloudSync,
  onOpenVbaGuide,
  isDownloading,
  syncedUserEmail,
}) => {
  const navItems: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'clients', label: 'Clients', icon: <Users className="w-4 h-4" /> },
    { id: 'vehicles', label: 'Vehicles', icon: <Car className="w-4 h-4" /> },
    { id: 'tractors', label: 'Tractors', icon: <Tractor className="w-4 h-4" /> },
    { id: 'work', label: 'Work Tracker', icon: <ClipboardList className="w-4 h-4" /> },
    { id: 'expenses', label: 'Expenses', icon: <Receipt className="w-4 h-4" /> },
    { id: 'reports', label: 'Reports', icon: <FileSpreadsheet className="w-4 h-4" /> },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between lg:h-16 py-2.5 lg:py-0 gap-2.5 lg:gap-3">
          {/* Logo & Brand */}
          <div className="flex items-center justify-between gap-2.5 min-w-0">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center text-white shadow-md shadow-amber-500/20 shrink-0">
                <Tractor className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-sm sm:text-base tracking-tight text-slate-900 truncate">
                    KARNATAKA RTO & TRACTOR ERP
                  </span>
                  <span className="hidden md:inline-block bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-200 shrink-0">
                    Excel & Sheets Ready
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs text-slate-500 font-medium truncate">
                  Agent Work Register • Tractor Sales • Finance & RTO Compliance
                </p>
              </div>
            </div>
          </div>

          {/* Quick Header Actions */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              onClick={onOpenCloudSync}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors border cursor-pointer ${
                syncedUserEmail
                  ? 'text-blue-800 bg-blue-50 hover:bg-blue-100 border-blue-200'
                  : 'text-slate-700 bg-slate-100 hover:bg-slate-200 border-slate-200'
              }`}
              title={
                syncedUserEmail
                  ? `Cloud sync active for ${syncedUserEmail}`
                  : 'Sign in to sync the same data across all your phones and laptops'
              }
            >
              <Laptop className="w-3.5 h-3.5 text-blue-600" />
              <span>{syncedUserEmail ? 'All Devices Synced' : 'Sync Devices'}</span>
            </button>

            <button
              onClick={onOpenVbaGuide}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors border border-slate-200 cursor-pointer"
              title="View VBA code & setup instructions for Excel .xlsm"
            >
              <Code2 className="w-3.5 h-3.5 text-indigo-600" />
              <span>VBA Code (.xlsm)</span>
            </button>

            <button
              onClick={onOpenGoogleSheets}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors border border-emerald-200 cursor-pointer"
              title="Sync or export directly to your Google Sheets account"
            >
              <Cloud className="w-3.5 h-3.5 text-emerald-600" />
              <span>Google Sheets</span>
            </button>

            <button
              onClick={onDownloadExcel}
              disabled={isDownloading}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 rounded-lg shadow-sm transition-colors cursor-pointer disabled:opacity-50"
              title="Download complete formatted multi-sheet Excel (.xlsx) file"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isDownloading ? 'Generating...' : 'Download .xlsx'}</span>
            </button>

            <button
              onClick={onOpenDataEntry}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-lg shadow-sm transition-colors cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>+ New Entry</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <nav className="flex space-x-1 border-t border-slate-100 py-1 overflow-x-auto scrollbar-none">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 shadow-xs border border-blue-200'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
