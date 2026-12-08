/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { User } from 'firebase/auth';
import { Navbar, ActiveTab } from './components/Navbar.tsx';
import { DashboardView } from './components/DashboardView.tsx';
import { ClientRegistrationView } from './components/ClientRegistrationView.tsx';
import { VehicleManagementView } from './components/VehicleManagementView.tsx';
import { TractorShowroomView } from './components/TractorShowroomView.tsx';
import { WorkTrackerView } from './components/WorkTrackerView.tsx';
import { ExpenseManagementView } from './components/ExpenseManagementView.tsx';
import { ReportsView } from './components/ReportsView.tsx';
import { DataEntryModal } from './components/DataEntryModal.tsx';
import { VbaGuideModal } from './components/VbaGuideModal.tsx';
import { GoogleSheetsModal } from './components/GoogleSheetsModal.tsx';
import { CloudSyncModal } from './components/CloudSyncModal.tsx';
import { ConfirmationDialog } from './components/ConfirmationDialog.tsx';

import {
  ClientRecord,
  VehicleRecord,
  TractorRecord,
  WorkTrackerItem,
  ExpenseItem,
} from './types/index.ts';

import {
  INITIAL_CLIENTS,
  INITIAL_VEHICLES,
  INITIAL_TRACTORS,
  INITIAL_WORK_ITEMS,
  INITIAL_EXPENSES,
} from './data/seedData.ts';

import { calculateDashboardStats, calculatePendingAmount } from './utils/calculations.ts';
import { generateRtoWorkbookBuffer, triggerDownload } from './utils/excelGenerator.ts';
import { initAuth } from './services/firebaseAuth.ts';
import {
  ensureWorkspaceSeeded,
  subscribeToUserWorkspace,
  upsertClientInCloud,
  deleteClientInCloud,
  upsertVehicleInCloud,
  deleteVehicleInCloud,
  upsertTractorInCloud,
  deleteTractorInCloud,
  upsertWorkItemInCloud,
  updateWorkPaymentInCloud,
  deleteWorkItemInCloud,
  upsertExpenseInCloud,
  deleteExpenseInCloud,
} from './services/firestoreSync.ts';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');

  // Persistence in LocalStorage
  const [clients, setClients] = useState<ClientRecord[]>(() => {
    try {
      const saved = localStorage.getItem('kar_rto_clients');
      return saved ? JSON.parse(saved) : INITIAL_CLIENTS;
    } catch {
      return INITIAL_CLIENTS;
    }
  });

  const [vehicles, setVehicles] = useState<VehicleRecord[]>(() => {
    try {
      const saved = localStorage.getItem('kar_rto_vehicles');
      return saved ? JSON.parse(saved) : INITIAL_VEHICLES;
    } catch {
      return INITIAL_VEHICLES;
    }
  });

  const [tractors, setTractors] = useState<TractorRecord[]>(() => {
    try {
      const saved = localStorage.getItem('kar_rto_tractors');
      return saved ? JSON.parse(saved) : INITIAL_TRACTORS;
    } catch {
      return INITIAL_TRACTORS;
    }
  });

  const [workItems, setWorkItems] = useState<WorkTrackerItem[]>(() => {
    try {
      const saved = localStorage.getItem('kar_rto_work_items');
      return saved ? JSON.parse(saved) : INITIAL_WORK_ITEMS;
    } catch {
      return INITIAL_WORK_ITEMS;
    }
  });

  const [expenses, setExpenses] = useState<ExpenseItem[]>(() => {
    try {
      const saved = localStorage.getItem('kar_rto_expenses');
      return saved ? JSON.parse(saved) : INITIAL_EXPENSES;
    } catch {
      return INITIAL_EXPENSES;
    }
  });

  // Save to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem('kar_rto_clients', JSON.stringify(clients));
    } catch (e) {
      console.error(e);
    }
  }, [clients]);

  useEffect(() => {
    try {
      localStorage.setItem('kar_rto_vehicles', JSON.stringify(vehicles));
    } catch (e) {
      console.error(e);
    }
  }, [vehicles]);

  useEffect(() => {
    try {
      localStorage.setItem('kar_rto_tractors', JSON.stringify(tractors));
    } catch (e) {
      console.error(e);
    }
  }, [tractors]);

  useEffect(() => {
    try {
      localStorage.setItem('kar_rto_work_items', JSON.stringify(workItems));
    } catch (e) {
      console.error(e);
    }
  }, [workItems]);

  useEffect(() => {
    try {
      localStorage.setItem('kar_rto_expenses', JSON.stringify(expenses));
    } catch (e) {
      console.error(e);
    }
  }, [expenses]);

  // Auth State for Cross-Device Cloud Sync & Google Sheets
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [cloudSyncError, setCloudSyncError] = useState<string | null>(null);

  const latestLocalSnapshotRef = useRef({
    clients,
    vehicles,
    tractors,
    workItems,
    expenses,
  });
  latestLocalSnapshotRef.current = {
    clients,
    vehicles,
    tractors,
    workItems,
    expenses,
  };

  useEffect(() => {
    const unsubscribe = initAuth(({ user, accessToken: token, authReady: ready }) => {
      setCurrentUser(user);
      setAccessToken(token);
      setAuthReady(ready);
    });
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  // Live Cross-Device Firestore Sync when signed in
  useEffect(() => {
    if (!authReady || !currentUser?.uid) {
      return;
    }

    const uid = currentUser.uid;
    let cancelled = false;
    let unsubscribeWorkspace: (() => void) | null = null;
    setCloudSyncError(null);

    const startSync = async () => {
      try {
        await ensureWorkspaceSeeded(uid, latestLocalSnapshotRef.current);
        if (cancelled) return;
        unsubscribeWorkspace = subscribeToUserWorkspace(uid, {
          onClients: (items) => {
            if (!cancelled) setClients(items);
          },
          onVehicles: (items) => {
            if (!cancelled) setVehicles(items);
          },
          onTractors: (items) => {
            if (!cancelled) setTractors(items);
          },
          onWorkItems: (items) => {
            if (!cancelled) setWorkItems(items);
          },
          onExpenses: (items) => {
            if (!cancelled) setExpenses(items);
          },
          onError: (err) => {
            if (!cancelled) {
              console.error('Cloud workspace sync error:', err);
              setCloudSyncError('Unable to sync with cloud right now. Changes remain saved locally.');
            }
          },
        });
      } catch (err) {
        if (!cancelled) {
          console.error('Failed to start cloud sync:', err);
          setCloudSyncError('Unable to connect to cloud sync right now. Changes remain saved locally.');
        }
      }
    };

    void startSync();

    return () => {
      cancelled = true;
      if (unsubscribeWorkspace) {
        unsubscribeWorkspace();
      }
    };
  }, [authReady, currentUser?.uid]);

  // Modals state
  const [isDataEntryOpen, setIsDataEntryOpen] = useState(false);
  const [dataEntryTab, setDataEntryTab] = useState<'client' | 'vehicle' | 'tractor' | 'work' | 'expense'>('client');
  const [isVbaGuideOpen, setIsVbaGuideOpen] = useState(false);
  const [isGoogleSheetsOpen, setIsGoogleSheetsOpen] = useState(false);
  const [isCloudSyncOpen, setIsCloudSyncOpen] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  // Editing items
  const [editingClient, setEditingClient] = useState<ClientRecord | null>(null);
  const [editingVehicle, setEditingVehicle] = useState<VehicleRecord | null>(null);
  const [editingTractor, setEditingTractor] = useState<TractorRecord | null>(null);
  const [editingWorkItem, setEditingWorkItem] = useState<WorkTrackerItem | null>(null);

  // Deletion Confirmation Dialog State
  const [deleteDialog, setDeleteDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  // Calculate Dashboard Metrics
  const dashboardMetrics = useMemo(() => {
    return calculateDashboardStats(clients, vehicles, tractors, workItems, expenses);
  }, [clients, vehicles, tractors, workItems, expenses]);

  // Excel (.xlsx) Download Handler
  const handleDownloadExcel = async () => {
    setIsDownloading(true);
    try {
      const buffer = await generateRtoWorkbookBuffer(
        clients,
        vehicles,
        tractors,
        workItems,
        expenses
      );
      const filename = `Karnataka_RTO_Tractor_Showroom_ERP_${new Date().toISOString().slice(0, 10)}.xlsx`;
      triggerDownload(buffer, filename);
    } catch (err) {
      console.error('Failed to generate Excel workbook:', err);
      alert('Error generating Excel workbook. Please try again.');
    } finally {
      setIsDownloading(false);
    }
  };

  // Open Data Entry Modal with specific tab
  const handleOpenDataEntry = (tab: 'client' | 'vehicle' | 'tractor' | 'work' | 'expense' = 'client') => {
    setEditingClient(null);
    setEditingVehicle(null);
    setEditingTractor(null);
    setEditingWorkItem(null);
    setDataEntryTab(tab);
    setIsDataEntryOpen(true);
  };

  const reportCloudWriteError = (label: string, err: unknown) => {
    console.error(`Failed to sync ${label} to cloud:`, err);
    setCloudSyncError(`Could not sync ${label} to cloud. Saved locally on this device.`);
  };

  // Save / Update Handlers
  const handleSaveClient = (client: ClientRecord) => {
    setClients((prev) => {
      const index = prev.findIndex((c) => c.id === client.id);
      if (index >= 0) {
        const copy = [...prev];
        copy[index] = client;
        return copy;
      }
      return [client, ...prev];
    });

    let createdVehicle: VehicleRecord | null = null;
    const vehicleExists = vehicles.some(
      (v) => v.vehicleNumber.toUpperCase() === client.vehicleNumber.toUpperCase()
    );
    if (!vehicleExists && client.vehicleNumber) {
      createdVehicle = {
        id: `VEH-${Date.now().toString().slice(-4)}`,
        vehicleNumber: client.vehicleNumber,
        ownerName: client.clientName,
        model: client.vehicleType === 'Tractor' ? 'Mahindra 575 DI' : `${client.vehicleType} Model`,
        manufacturingYear: 2024,
        chassisNumber: client.chassisNumber,
        engineNumber: 'ENG-PENDING',
        vehicleType: client.vehicleType,
        rcValidity: '2039-01-01',
        insuranceExpiry: '2027-01-01',
        documentStatus: client.rcDetails.includes('Valid') ? 'Verified' : 'Original Submitted',
      };
      setVehicles((prev) => [createdVehicle!, ...prev]);
    }

    let createdWork: WorkTrackerItem | null = null;
    const workExists = workItems.some(
      (w) =>
        w.clientId === client.id ||
        (w.vehicleNumber.toUpperCase() === client.vehicleNumber.toUpperCase() &&
          w.workType === client.workDescription)
    );
    if (!workExists) {
      createdWork = {
        id: `WRK-${Date.now().toString().slice(-4)}`,
        clientId: client.id,
        clientName: client.clientName,
        vehicleNumber: client.vehicleNumber,
        workType: client.workDescription,
        applicationDate: client.registrationDate,
        submissionDate: client.registrationDate,
        fees: 3500,
        paidAmount: 2000,
        pendingAmount: 1500,
        workStatus: client.workStatus,
        rtoOffice: `KA-RTO (${client.district})`,
      };
      setWorkItems((prev) => [createdWork!, ...prev]);
    }

    if (currentUser?.uid) {
      const uid = currentUser.uid;
      void upsertClientInCloud(uid, client).catch((err) => reportCloudWriteError('client record', err));
      if (createdVehicle) {
        void upsertVehicleInCloud(uid, createdVehicle).catch((err) =>
          reportCloudWriteError('vehicle record', err)
        );
      }
      if (createdWork) {
        void upsertWorkItemInCloud(uid, createdWork).catch((err) =>
          reportCloudWriteError('work order', err)
        );
      }
    }
  };

  const handleSaveVehicle = (vehicle: VehicleRecord) => {
    setVehicles((prev) => {
      const index = prev.findIndex((v) => v.id === vehicle.id);
      if (index >= 0) {
        const copy = [...prev];
        copy[index] = vehicle;
        return copy;
      }
      return [vehicle, ...prev];
    });
    if (currentUser?.uid) {
      void upsertVehicleInCloud(currentUser.uid, vehicle).catch((err) =>
        reportCloudWriteError('vehicle record', err)
      );
    }
  };

  const handleSaveTractor = (tractor: TractorRecord) => {
    setTractors((prev) => {
      const index = prev.findIndex((t) => t.id === tractor.id);
      if (index >= 0) {
        const copy = [...prev];
        copy[index] = tractor;
        return copy;
      }
      return [tractor, ...prev];
    });
    if (currentUser?.uid) {
      void upsertTractorInCloud(currentUser.uid, tractor).catch((err) =>
        reportCloudWriteError('tractor record', err)
      );
    }
  };

  const handleSaveWorkItem = (item: WorkTrackerItem) => {
    setWorkItems((prev) => {
      const index = prev.findIndex((w) => w.id === item.id);
      if (index >= 0) {
        const copy = [...prev];
        copy[index] = item;
        return copy;
      }
      return [item, ...prev];
    });
    if (currentUser?.uid) {
      void upsertWorkItemInCloud(currentUser.uid, item).catch((err) =>
        reportCloudWriteError('work order', err)
      );
    }
  };

  const handleSaveExpense = (expense: ExpenseItem) => {
    setExpenses((prev) => [expense, ...prev]);
    if (currentUser?.uid) {
      void upsertExpenseInCloud(currentUser.uid, expense).catch((err) =>
        reportCloudWriteError('expense voucher', err)
      );
    }
  };

  // Edit Handlers
  const handleEditClient = (client: ClientRecord) => {
    setEditingClient(client);
    setDataEntryTab('client');
    setIsDataEntryOpen(true);
  };

  const handleEditVehicle = (vehicle: VehicleRecord) => {
    setEditingVehicle(vehicle);
    setDataEntryTab('vehicle');
    setIsDataEntryOpen(true);
  };

  const handleEditTractor = (tractor: TractorRecord) => {
    setEditingTractor(tractor);
    setDataEntryTab('tractor');
    setIsDataEntryOpen(true);
  };

  const handleEditWorkItem = (item: WorkTrackerItem) => {
    setEditingWorkItem(item);
    setDataEntryTab('work');
    setIsDataEntryOpen(true);
  };

  // Quick Pay Handler for Work Tracker
  const handleQuickPay = (item: WorkTrackerItem) => {
    const payStr = prompt(
      `Collect pending fee for ${item.clientName} (${item.vehicleNumber}).\nCurrent Pending Amount: ₹${item.pendingAmount}\n\nEnter amount collected in ₹:`,
      String(item.pendingAmount)
    );
    if (!payStr) return;
    const payVal = parseFloat(payStr);
    if (isNaN(payVal) || payVal <= 0) {
      alert('Please enter a valid positive number.');
      return;
    }

    const newPaid = item.paidAmount + payVal;
    const newPending = calculatePendingAmount(item.fees, newPaid);
    const newStatus = newPending === 0 ? 'Completed' : item.workStatus;
    const updatedItem: WorkTrackerItem = {
      ...item,
      paidAmount: newPaid,
      pendingAmount: newPending,
      workStatus: newStatus,
      completionDate: newPending === 0 ? new Date().toISOString().slice(0, 10) : item.completionDate,
    };

    setWorkItems((prev) => prev.map((w) => (w.id === item.id ? updatedItem : w)));
    if (currentUser?.uid) {
      void updateWorkPaymentInCloud(currentUser.uid, updatedItem).catch((err) =>
        reportCloudWriteError('payment update', err)
      );
    }
  };

  // Delete Handlers with User Confirmation
  const handleDeleteClient = (client: ClientRecord) => {
    setDeleteDialog({
      isOpen: true,
      title: 'Delete Client Record?',
      message: `Are you sure you want to permanently delete ${client.clientName} (${client.id}) and vehicle ${client.vehicleNumber}? This action cannot be undone.`,
      onConfirm: () => {
        setClients((prev) => prev.filter((c) => c.id !== client.id));
        setDeleteDialog((prev) => ({ ...prev, isOpen: false }));
        if (currentUser?.uid) {
          void deleteClientInCloud(currentUser.uid, client.id).catch((err) =>
            reportCloudWriteError('client deletion', err)
          );
        }
      },
    });
  };

  const handleDeleteVehicle = (vehicle: VehicleRecord) => {
    setDeleteDialog({
      isOpen: true,
      title: 'Delete Vehicle Record?',
      message: `Are you sure you want to delete vehicle ${vehicle.vehicleNumber} (${vehicle.ownerName})?`,
      onConfirm: () => {
        setVehicles((prev) => prev.filter((v) => v.id !== vehicle.id));
        setDeleteDialog((prev) => ({ ...prev, isOpen: false }));
        if (currentUser?.uid) {
          void deleteVehicleInCloud(currentUser.uid, vehicle.id).catch((err) =>
            reportCloudWriteError('vehicle deletion', err)
          );
        }
      },
    });
  };

  const handleDeleteTractor = (tractor: TractorRecord) => {
    setDeleteDialog({
      isOpen: true,
      title: 'Delete Tractor Record?',
      message: `Are you sure you want to remove tractor ${tractor.model} (${tractor.ownerName})?`,
      onConfirm: () => {
        setTractors((prev) => prev.filter((t) => t.id !== tractor.id));
        setDeleteDialog((prev) => ({ ...prev, isOpen: false }));
        if (currentUser?.uid) {
          void deleteTractorInCloud(currentUser.uid, tractor.id).catch((err) =>
            reportCloudWriteError('tractor deletion', err)
          );
        }
      },
    });
  };

  const handleDeleteWorkItem = (item: WorkTrackerItem) => {
    setDeleteDialog({
      isOpen: true,
      title: 'Delete Work Order?',
      message: `Are you sure you want to delete work record for ${item.clientName} (${item.workType})?`,
      onConfirm: () => {
        setWorkItems((prev) => prev.filter((w) => w.id !== item.id));
        setDeleteDialog((prev) => ({ ...prev, isOpen: false }));
        if (currentUser?.uid) {
          void deleteWorkItemInCloud(currentUser.uid, item.id).catch((err) =>
            reportCloudWriteError('work order deletion', err)
          );
        }
      },
    });
  };

  const handleDeleteExpense = (expense: ExpenseItem) => {
    setDeleteDialog({
      isOpen: true,
      title: 'Delete Expense Voucher?',
      message: `Are you sure you want to delete expense voucher for ₹${expense.amount} (${expense.description})?`,
      onConfirm: () => {
        setExpenses((prev) => prev.filter((e) => e.id !== expense.id));
        setDeleteDialog((prev) => ({ ...prev, isOpen: false }));
        if (currentUser?.uid) {
          void deleteExpenseInCloud(currentUser.uid, expense.id).catch((err) =>
            reportCloudWriteError('expense deletion', err)
          );
        }
      },
    });
  };

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-900 flex flex-col font-sans">
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenDataEntry={() => handleOpenDataEntry('client')}
        onDownloadExcel={handleDownloadExcel}
        onOpenGoogleSheets={() => setIsGoogleSheetsOpen(true)}
        onOpenCloudSync={() => setIsCloudSyncOpen(true)}
        onOpenVbaGuide={() => setIsVbaGuideOpen(true)}
        isDownloading={isDownloading}
        syncedUserEmail={currentUser?.email || null}
      />

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {cloudSyncError && (
          <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-900">
            <span>{cloudSyncError}</span>
            <button
              type="button"
              onClick={() => setCloudSyncError(null)}
              className="text-amber-700 hover:text-amber-950 font-bold cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}
        {activeTab === 'dashboard' && (
          <DashboardView
            metrics={dashboardMetrics}
            clients={clients}
            workItems={workItems}
            tractors={tractors}
            setActiveTab={setActiveTab}
            onOpenDataEntry={handleOpenDataEntry}
            onDownloadExcel={handleDownloadExcel}
            onOpenGoogleSheets={() => setIsGoogleSheetsOpen(true)}
          />
        )}

        {activeTab === 'clients' && (
          <ClientRegistrationView
            clients={clients}
            onOpenDataEntry={() => handleOpenDataEntry('client')}
            onEditClient={handleEditClient}
            onDeleteClient={handleDeleteClient}
          />
        )}

        {activeTab === 'vehicles' && (
          <VehicleManagementView
            vehicles={vehicles}
            onOpenDataEntry={() => handleOpenDataEntry('vehicle')}
            onEditVehicle={handleEditVehicle}
            onDeleteVehicle={handleDeleteVehicle}
          />
        )}

        {activeTab === 'tractors' && (
          <TractorShowroomView
            tractors={tractors}
            onOpenDataEntry={() => handleOpenDataEntry('tractor')}
            onEditTractor={handleEditTractor}
            onDeleteTractor={handleDeleteTractor}
          />
        )}

        {activeTab === 'work' && (
          <WorkTrackerView
            workItems={workItems}
            onOpenDataEntry={() => handleOpenDataEntry('work')}
            onEditWorkItem={handleEditWorkItem}
            onDeleteWorkItem={handleDeleteWorkItem}
            onQuickPay={handleQuickPay}
          />
        )}

        {activeTab === 'expenses' && (
          <ExpenseManagementView
            expenses={expenses}
            onOpenDataEntry={() => handleOpenDataEntry('expense')}
            onDeleteExpense={handleDeleteExpense}
          />
        )}

        {activeTab === 'reports' && (
          <ReportsView
            clients={clients}
            workItems={workItems}
            expenses={expenses}
            tractors={tractors}
            onDownloadExcel={handleDownloadExcel}
          />
        )}
      </main>

      {/* Data Entry Modal */}
      <DataEntryModal
        isOpen={isDataEntryOpen}
        onClose={() => setIsDataEntryOpen(false)}
        defaultTab={dataEntryTab}
        existingClients={clients}
        onSaveClient={handleSaveClient}
        onSaveVehicle={handleSaveVehicle}
        onSaveTractor={handleSaveTractor}
        onSaveWorkItem={handleSaveWorkItem}
        onSaveExpense={handleSaveExpense}
        editingClient={editingClient}
        editingVehicle={editingVehicle}
        editingTractor={editingTractor}
        editingWorkItem={editingWorkItem}
      />

      {/* VBA Macro Setup Guide Modal */}
      <VbaGuideModal
        isOpen={isVbaGuideOpen}
        onClose={() => setIsVbaGuideOpen(false)}
      />

      {/* Google Sheets Modal */}
      <GoogleSheetsModal
        isOpen={isGoogleSheetsOpen}
        onClose={() => setIsGoogleSheetsOpen(false)}
        currentUser={currentUser}
        accessToken={accessToken}
        onAuthSuccess={(user, token) => {
          setCurrentUser(user);
          setAccessToken(token || null);
        }}
        onLogoutSuccess={() => {
          setCurrentUser(null);
          setAccessToken(null);
        }}
        clients={clients}
        vehicles={vehicles}
        tractors={tractors}
        workItems={workItems}
        expenses={expenses}
      />

      {/* All-Device Cloud Sync Modal */}
      <CloudSyncModal
        isOpen={isCloudSyncOpen}
        onClose={() => setIsCloudSyncOpen(false)}
        currentUser={currentUser}
        clients={clients}
        vehicles={vehicles}
        tractors={tractors}
        workItems={workItems}
        expenses={expenses}
        onPushSuccess={() => setCloudSyncError(null)}
      />

      {/* Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={deleteDialog.isOpen}
        title={deleteDialog.title}
        message={deleteDialog.message}
        onConfirm={deleteDialog.onConfirm}
        onCancel={() => setDeleteDialog((prev) => ({ ...prev, isOpen: false }))}
      />

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-4 mt-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-xs text-slate-500">
          <span>Karnataka RTO Agent & Tractor Showroom ERP • Fully Automated Excel (.xlsx/.xlsm) & Google Sheets System</span>
        </div>
      </footer>
    </div>
  );
}
