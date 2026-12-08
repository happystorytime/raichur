import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  limit,
  writeBatch,
  serverTimestamp,
  Unsubscribe,
} from 'firebase/firestore';
import { auth, db } from './firebaseAuth.ts';
import {
  ClientRecord,
  VehicleRecord,
  TractorRecord,
  WorkTrackerItem,
  ExpenseItem,
} from '../types/index.ts';
import {
  sanitizeDocId,
  prepareClientPayload,
  prepareVehiclePayload,
  prepareTractorPayload,
  prepareWorkItemPayload,
  prepareExpensePayload,
} from '../utils/firestoreSanitizers.ts';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export interface WorkspaceSnapshotData {
  clients: ClientRecord[];
  vehicles: VehicleRecord[];
  tractors: TractorRecord[];
  workItems: WorkTrackerItem[];
  expenses: ExpenseItem[];
}

export interface WorkspaceSyncCallbacks {
  onClients: (items: ClientRecord[]) => void;
  onVehicles: (items: VehicleRecord[]) => void;
  onTractors: (items: TractorRecord[]) => void;
  onWorkItems: (items: WorkTrackerItem[]) => void;
  onExpenses: (items: ExpenseItem[]) => void;
  onError?: (err: Error) => void;
}

const SYNC_QUERY_LIMIT = 500;

export async function ensureWorkspaceSeeded(
  uid: string,
  localData: WorkspaceSnapshotData
): Promise<void> {
  const metaPath = `users/${uid}/meta/workspace`;
  const clientsPath = `users/${uid}/clients`;
  try {
    const metaRef = doc(db, 'users', uid, 'meta', 'workspace');
    const metaSnap = await getDoc(metaRef);
    if (metaSnap.exists()) {
      return;
    }

    const existingClientsSnap = await getDocs(
      query(collection(db, clientsPath), where('ownerId', '==', uid), limit(1))
    );

    const batch = writeBatch(db);
    if (existingClientsSnap.empty) {
      for (const client of localData.clients) {
        const payload = prepareClientPayload(client, uid, serverTimestamp());
        batch.set(doc(db, 'users', uid, 'clients', payload.id), payload);
      }
      for (const vehicle of localData.vehicles) {
        const payload = prepareVehiclePayload(vehicle, uid, serverTimestamp());
        batch.set(doc(db, 'users', uid, 'vehicles', payload.id), payload);
      }
      for (const tractor of localData.tractors) {
        const payload = prepareTractorPayload(tractor, uid, serverTimestamp());
        batch.set(doc(db, 'users', uid, 'tractors', payload.id), payload);
      }
      for (const item of localData.workItems) {
        const payload = prepareWorkItemPayload(item, uid, serverTimestamp());
        batch.set(doc(db, 'users', uid, 'workItems', payload.id), payload);
      }
      for (const expense of localData.expenses) {
        const payload = prepareExpensePayload(expense, uid, serverTimestamp());
        batch.set(doc(db, 'users', uid, 'expenses', payload.id), payload);
      }
    }

    batch.set(metaRef, {
      id: 'workspace',
      ownerId: uid,
      seeded: true,
      version: 1,
      serverUpdatedAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, metaPath);
  }
}

export async function pushLocalSnapshotToCloud(
  uid: string,
  localData: WorkspaceSnapshotData
): Promise<void> {
  const basePath = `users/${uid}`;
  try {
    const batch = writeBatch(db);
    for (const client of localData.clients) {
      const payload = prepareClientPayload(client, uid, serverTimestamp());
      batch.set(doc(db, 'users', uid, 'clients', payload.id), payload, { merge: false });
    }
    for (const vehicle of localData.vehicles) {
      const payload = prepareVehiclePayload(vehicle, uid, serverTimestamp());
      batch.set(doc(db, 'users', uid, 'vehicles', payload.id), payload, { merge: false });
    }
    for (const tractor of localData.tractors) {
      const payload = prepareTractorPayload(tractor, uid, serverTimestamp());
      batch.set(doc(db, 'users', uid, 'tractors', payload.id), payload, { merge: false });
    }
    for (const item of localData.workItems) {
      const payload = prepareWorkItemPayload(item, uid, serverTimestamp());
      batch.set(doc(db, 'users', uid, 'workItems', payload.id), payload, { merge: false });
    }
    for (const expense of localData.expenses) {
      const payload = prepareExpensePayload(expense, uid, serverTimestamp());
      batch.set(doc(db, 'users', uid, 'expenses', payload.id), payload, { merge: false });
    }
    batch.set(doc(db, 'users', uid, 'meta', 'workspace'), {
      id: 'workspace',
      ownerId: uid,
      seeded: true,
      version: 1,
      serverUpdatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, basePath);
  }
}

export function subscribeToUserWorkspace(
  uid: string,
  callbacks: WorkspaceSyncCallbacks
): Unsubscribe {
  const unsubscribers: Unsubscribe[] = [];

  const handleListenerError = (error: unknown, path: string) => {
    try {
      handleFirestoreError(error, OperationType.LIST, path);
    } catch (wrapped) {
      if (callbacks.onError && wrapped instanceof Error) {
        callbacks.onError(wrapped);
      }
    }
  };

  const clientsPath = `users/${uid}/clients`;
  unsubscribers.push(
    onSnapshot(
      query(collection(db, clientsPath), where('ownerId', '==', uid), limit(SYNC_QUERY_LIMIT)),
      (snap) => {
        const items = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: data.id,
              clientName: data.clientName,
              mobileNumber: data.mobileNumber,
              address: data.address,
              district: data.district,
              aadhaarNumber: data.aadhaarNumber,
              vehicleNumber: data.vehicleNumber,
              vehicleType: data.vehicleType,
              chassisNumber: data.chassisNumber,
              rcDetails: data.rcDetails,
              insuranceDetails: data.insuranceDetails,
              workDescription: data.workDescription,
              registrationDate: data.registrationDate,
              workStatus: data.workStatus,
              notes: data.notes || undefined,
              createdAt: data.createdAt,
            } as ClientRecord;
          })
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        callbacks.onClients(items);
      },
      (err) => handleListenerError(err, clientsPath)
    )
  );

  const vehiclesPath = `users/${uid}/vehicles`;
  unsubscribers.push(
    onSnapshot(
      query(collection(db, vehiclesPath), where('ownerId', '==', uid), limit(SYNC_QUERY_LIMIT)),
      (snap) => {
        const items = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: data.id,
              vehicleNumber: data.vehicleNumber,
              ownerName: data.ownerName,
              model: data.model,
              manufacturingYear: data.manufacturingYear,
              chassisNumber: data.chassisNumber,
              engineNumber: data.engineNumber,
              vehicleType: data.vehicleType,
              rcValidity: data.rcValidity,
              insuranceExpiry: data.insuranceExpiry,
              documentStatus: data.documentStatus,
            } as VehicleRecord;
          })
          .sort((a, b) => b.id.localeCompare(a.id));
        callbacks.onVehicles(items);
      },
      (err) => handleListenerError(err, vehiclesPath)
    )
  );

  const tractorsPath = `users/${uid}/tractors`;
  unsubscribers.push(
    onSnapshot(
      query(collection(db, tractorsPath), where('ownerId', '==', uid), limit(SYNC_QUERY_LIMIT)),
      (snap) => {
        const items = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: data.id,
              tractorNumber: data.tractorNumber,
              model: data.model,
              manufacturingYear: data.manufacturingYear,
              chassisNumber: data.chassisNumber,
              ownerName: data.ownerName,
              ownerPhone: data.ownerPhone,
              village: data.village,
              district: data.district,
              exchangeDetails: data.exchangeDetails,
              newTractorDetails: data.newTractorDetails,
              loanDetails: data.loanDetails,
              deliveryStatus: data.deliveryStatus,
              deliveryDate: data.deliveryDate || undefined,
            } as TractorRecord;
          })
          .sort((a, b) => b.id.localeCompare(a.id));
        callbacks.onTractors(items);
      },
      (err) => handleListenerError(err, tractorsPath)
    )
  );

  const workPath = `users/${uid}/workItems`;
  unsubscribers.push(
    onSnapshot(
      query(collection(db, workPath), where('ownerId', '==', uid), limit(SYNC_QUERY_LIMIT)),
      (snap) => {
        const items = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: data.id,
              clientId: data.clientId || undefined,
              clientName: data.clientName,
              vehicleNumber: data.vehicleNumber,
              workType: data.workType,
              applicationDate: data.applicationDate,
              submissionDate: data.submissionDate,
              completionDate: data.completionDate || undefined,
              fees: data.fees,
              paidAmount: data.paidAmount,
              pendingAmount: data.pendingAmount,
              workStatus: data.workStatus,
              rtoOffice: data.rtoOffice || undefined,
            } as WorkTrackerItem;
          })
          .sort((a, b) => b.applicationDate.localeCompare(a.applicationDate));
        callbacks.onWorkItems(items);
      },
      (err) => handleListenerError(err, workPath)
    )
  );

  const expensesPath = `users/${uid}/expenses`;
  unsubscribers.push(
    onSnapshot(
      query(collection(db, expensesPath), where('ownerId', '==', uid), limit(SYNC_QUERY_LIMIT)),
      (snap) => {
        const items = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: data.id,
              date: data.date,
              category: data.category,
              description: data.description,
              amount: data.amount,
              paymentMode: data.paymentMode,
            } as ExpenseItem;
          })
          .sort((a, b) => b.date.localeCompare(a.date));
        callbacks.onExpenses(items);
      },
      (err) => handleListenerError(err, expensesPath)
    )
  );

  return () => {
    for (const unsub of unsubscribers) {
      unsub();
    }
  };
}

// --- CRUD Helpers ---
export async function upsertClientInCloud(uid: string, client: ClientRecord): Promise<void> {
  const payload = prepareClientPayload(client, uid, serverTimestamp());
  const path = `users/${uid}/clients/${payload.id}`;
  const docRef = doc(db, 'users', uid, 'clients', payload.id);
  try {
    const existing = await getDoc(docRef);
    if (existing.exists()) {
      const { id: _id, ownerId: _owner, createdAt: _created, ...updatable } = payload;
      await updateDoc(docRef, updatable);
    } else {
      await setDoc(docRef, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteClientInCloud(uid: string, clientId: string): Promise<void> {
  const safeId = sanitizeDocId(clientId, 'KA-CL');
  const path = `users/${uid}/clients/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'clients', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertVehicleInCloud(uid: string, vehicle: VehicleRecord): Promise<void> {
  const payload = prepareVehiclePayload(vehicle, uid, serverTimestamp());
  const path = `users/${uid}/vehicles/${payload.id}`;
  const docRef = doc(db, 'users', uid, 'vehicles', payload.id);
  try {
    const existing = await getDoc(docRef);
    if (existing.exists()) {
      const { id: _id, ownerId: _owner, ...updatable } = payload;
      await updateDoc(docRef, updatable);
    } else {
      await setDoc(docRef, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteVehicleInCloud(uid: string, vehicleId: string): Promise<void> {
  const safeId = sanitizeDocId(vehicleId, 'VEH');
  const path = `users/${uid}/vehicles/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'vehicles', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertTractorInCloud(uid: string, tractor: TractorRecord): Promise<void> {
  const payload = prepareTractorPayload(tractor, uid, serverTimestamp());
  const path = `users/${uid}/tractors/${payload.id}`;
  const docRef = doc(db, 'users', uid, 'tractors', payload.id);
  try {
    const existing = await getDoc(docRef);
    if (existing.exists()) {
      const { id: _id, ownerId: _owner, ...updatable } = payload;
      await updateDoc(docRef, updatable);
    } else {
      await setDoc(docRef, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteTractorInCloud(uid: string, tractorId: string): Promise<void> {
  const safeId = sanitizeDocId(tractorId, 'TR');
  const path = `users/${uid}/tractors/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'tractors', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertWorkItemInCloud(uid: string, item: WorkTrackerItem): Promise<void> {
  const payload = prepareWorkItemPayload(item, uid, serverTimestamp());
  const path = `users/${uid}/workItems/${payload.id}`;
  const docRef = doc(db, 'users', uid, 'workItems', payload.id);
  try {
    const existing = await getDoc(docRef);
    if (existing.exists()) {
      const { id: _id, ownerId: _owner, ...updatable } = payload;
      await updateDoc(docRef, updatable);
    } else {
      await setDoc(docRef, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateWorkPaymentInCloud(
  uid: string,
  item: WorkTrackerItem
): Promise<void> {
  const payload = prepareWorkItemPayload(item, uid, serverTimestamp());
  const path = `users/${uid}/workItems/${payload.id}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'workItems', payload.id), {
      paidAmount: payload.paidAmount,
      pendingAmount: payload.pendingAmount,
      workStatus: payload.workStatus,
      completionDate: payload.completionDate,
      serverUpdatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteWorkItemInCloud(uid: string, workId: string): Promise<void> {
  const safeId = sanitizeDocId(workId, 'WRK');
  const path = `users/${uid}/workItems/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'workItems', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertExpenseInCloud(uid: string, expense: ExpenseItem): Promise<void> {
  const payload = prepareExpensePayload(expense, uid, serverTimestamp());
  const path = `users/${uid}/expenses/${payload.id}`;
  const docRef = doc(db, 'users', uid, 'expenses', payload.id);
  try {
    const existing = await getDoc(docRef);
    if (existing.exists()) {
      const { id: _id, ownerId: _owner, ...updatable } = payload;
      await updateDoc(docRef, updatable);
    } else {
      await setDoc(docRef, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteExpenseInCloud(uid: string, expenseId: string): Promise<void> {
  const safeId = sanitizeDocId(expenseId, 'EXP');
  const path = `users/${uid}/expenses/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'expenses', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
