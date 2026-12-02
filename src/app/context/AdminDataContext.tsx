import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { isCurrentUserAdmin } from '../lib/adminAuth';
import {
  createReferenceInSupabase,
  deleteReferenceFromSupabase,
  fetchReferencesFromSupabase,
  submitReferenceToSupabase,
  updateReferenceInSupabase,
} from '../lib/referencesRepository';
import {
  type ContactRequest,
  type ContactRequestInput,
  fetchContactRequestsFromSupabase,
  submitContactRequestToSupabase,
  updateContactRequestInSupabase,
} from '../lib/contactRequestsRepository';
import {
  type Customer,
  type CustomerInput,
  type CustomerUpdateInput,
  createCustomerInSupabase,
  deleteCustomerFromSupabase,
  fetchCustomersFromSupabase,
  resetFailedCustomerReminderInSupabase,
  updateCustomerInSupabase,
} from '../lib/customersRepository';
import type { ReminderStage } from '../lib/customerFollowup';
import { MODEL_CATALOG } from '../data/modelCatalog';
import { fetchModelOverridesFromSupabase, saveModelOverrideInSupabase } from '../lib/modelsRepository';

export type ReferenceStatus = 'approved' | 'pending' | 'rejected';
export type { ContactRequest, Customer };

export interface AdminModel {
  id: number;
  name: string;
  description: string;
  imageUrl: string;
  active: boolean;
  shortDescription?: string;
  images?: string[];
  features?: string[];
  specs?: { label: string; value: string }[];
  price?: string;
  baseEquipment?: string[];
  construction?: string[];
}

export interface AdminEquipment {
  id: number;
  name: string;
  beschreibung: string;
  preis: number;
  kategorie: string;
  aktiv: boolean;
}

export interface AdminReference {
  id: number;
  kundenname: string;
  ort: string;
  modell: string;
  jahr: number;
  beschreibung: string;
  bildUrl: string;
  rating?: number | null;
  publicConsent?: boolean;
  sichtbar: boolean;
  status: ReferenceStatus;
  kontaktEmail: string;
  kontaktTelefon: string;
  createdAt?: string;
}

const INITIAL_MODELS: AdminModel[] = MODEL_CATALOG.map((model) => ({
  id: model.id,
  name: '',
  description: '',
  imageUrl: model.images[0],
  active: true,
}));

const INITIAL_EQUIPMENT: AdminEquipment[] = [
  { id: 1, name: 'Kühlvitrine', beschreibung: 'Gekühlte Präsentationsvitrine', preis: 1200, kategorie: 'Kühlung', aktiv: true },
  { id: 2, name: 'Fritteuse', beschreibung: 'Professionelle Fritteuse für den Außeneinsatz', preis: 450, kategorie: 'Küche', aktiv: true },
  { id: 3, name: 'Warmhaltebehälter', beschreibung: 'Behälter für warme Speisen', preis: 280, kategorie: 'Küche', aktiv: true },
  { id: 4, name: 'Zapfanlage', beschreibung: 'Zwei-Leitungs-Zapfanlage mit Kühlung', preis: 890, kategorie: 'Getränke', aktiv: true },
  { id: 5, name: 'LED-Beleuchtung', beschreibung: 'Innen- und Außenbeleuchtung LED', preis: 320, kategorie: 'Elektrik', aktiv: true },
  { id: 6, name: 'Markise', beschreibung: 'Ausziehbare Sonnenschutzmarkise', preis: 560, kategorie: 'Außen', aktiv: true },
  { id: 7, name: 'Edelstahltheke', beschreibung: 'Servicetheke aus Edelstahl mit Unterbauten', preis: 740, kategorie: 'Einrichtung', aktiv: true },
  { id: 8, name: 'Kassenlade', beschreibung: 'Stabiler Geldlade-Einsatz', preis: 180, kategorie: 'Elektrik', aktiv: false },
];

const INITIAL_REFERENCES: AdminReference[] = [];

interface AdminDataContextType {
  models: AdminModel[];
  setModels: React.Dispatch<React.SetStateAction<AdminModel[]>>;
  saveModel: (model: AdminModel) => Promise<AdminModel>;
  equipment: AdminEquipment[];
  setEquipment: React.Dispatch<React.SetStateAction<AdminEquipment[]>>;
  references: AdminReference[];
  setReferences: React.Dispatch<React.SetStateAction<AdminReference[]>>;
  referencesLoading: boolean;
  referencesError: string | null;
  contactRequests: ContactRequest[];
  contactRequestsLoading: boolean;
  contactRequestsError: string | null;
  customers: Customer[];
  customersLoading: boolean;
  customersError: string | null;
  reloadReferences: () => Promise<void>;
  reloadContactRequests: () => Promise<void>;
  reloadCustomers: () => Promise<void>;
  createReference: (reference: Omit<AdminReference, 'id'>) => Promise<AdminReference>;
  submitReference: (reference: Omit<AdminReference, 'id' | 'sichtbar' | 'status'>) => Promise<void>;
  updateReference: (id: number, changes: Partial<AdminReference>) => Promise<AdminReference>;
  deleteReference: (id: number) => Promise<void>;
  submitContactRequest: (request: ContactRequestInput) => Promise<void>;
  updateContactRequest: (
    id: number,
    changes: Partial<Pick<ContactRequest, 'status' | 'isRead'>>,
  ) => Promise<ContactRequest>;
  createCustomer: (customer: CustomerInput) => Promise<Customer>;
  updateCustomer: (id: number, changes: CustomerUpdateInput) => Promise<Customer>;
  resetFailedCustomerReminder: (id: number, stage: ReminderStage) => Promise<Customer>;
  deleteCustomer: (id: number) => Promise<void>;
}

const AdminDataContext = createContext<AdminDataContextType | null>(null);

function nextLocalReferenceId(references: AdminReference[]) {
  return references.length > 0 ? Math.max(...references.map((reference) => reference.id)) + 1 : 1;
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Unbekannter Supabase-Fehler';
}

export function AdminDataProvider({ children }: { children: React.ReactNode }) {
  const [models, setModels] = useState<AdminModel[]>(INITIAL_MODELS);
  const [equipment, setEquipment] = useState<AdminEquipment[]>(INITIAL_EQUIPMENT);
  const [references, setReferences] = useState<AdminReference[]>(INITIAL_REFERENCES);
  const [referencesLoading, setReferencesLoading] = useState(false);
  const [referencesError, setReferencesError] = useState<string | null>(null);
  const [contactRequests, setContactRequests] = useState<ContactRequest[]>([]);
  const [contactRequestsLoading, setContactRequestsLoading] = useState(false);
  const [contactRequestsError, setContactRequestsError] = useState<string | null>(null);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [customersLoading, setCustomersLoading] = useState(false);
  const [customersError, setCustomersError] = useState<string | null>(null);

  const reloadModels = useCallback(async () => {
    if (!isSupabaseConfigured) return;

    try {
      const overrides = await fetchModelOverridesFromSupabase();
      const overridesById = new Map(overrides.map((model) => [model.id, model]));
      setModels(INITIAL_MODELS.map((model) => ({ ...model, ...(overridesById.get(model.id) ?? {}) })));
    } catch (error) {
      console.warn('Gespeicherte Modelländerungen konnten nicht geladen werden.', error);
    }
  }, []);

  const reloadReferences = useCallback(async () => {
    if (!isSupabaseConfigured) return;

    setReferencesLoading(true);
    setReferencesError(null);

    try {
      const remoteReferences = await fetchReferencesFromSupabase(await isCurrentUserAdmin());
      setReferences(remoteReferences);
    } catch (error) {
      setReferencesError(getErrorMessage(error));
    } finally {
      setReferencesLoading(false);
    }
  }, []);

  const reloadContactRequests = useCallback(async () => {
    if (!isSupabaseConfigured || !(await isCurrentUserAdmin())) {
      setContactRequests([]);
      return;
    }

    setContactRequestsLoading(true);
    setContactRequestsError(null);

    try {
      const remoteContactRequests = await fetchContactRequestsFromSupabase();
      setContactRequests(remoteContactRequests);
    } catch (error) {
      setContactRequestsError(getErrorMessage(error));
    } finally {
      setContactRequestsLoading(false);
    }
  }, []);

  const reloadCustomers = useCallback(async () => {
    if (!isSupabaseConfigured || !(await isCurrentUserAdmin())) {
      setCustomers([]);
      return;
    }

    setCustomersLoading(true);
    setCustomersError(null);

    try {
      const remoteCustomers = await fetchCustomersFromSupabase();
      setCustomers(remoteCustomers);
    } catch (error) {
      setCustomersError(getErrorMessage(error));
    } finally {
      setCustomersLoading(false);
    }
  }, []);

  useEffect(() => {
    void reloadModels();
    void reloadReferences();

    if (!isSupabaseConfigured || !supabase) return;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      void reloadModels();
      void reloadReferences();
      void reloadContactRequests();
      void reloadCustomers();
    });

    return () => subscription.unsubscribe();
  }, [reloadModels, reloadReferences, reloadContactRequests, reloadCustomers]);

  const saveModel = async (model: AdminModel) => {
    if (isSupabaseConfigured) {
      const savedModel = await saveModelOverrideInSupabase(model);
      setModels((prev) => prev.map((item) => (item.id === savedModel.id ? savedModel : item)));
      return savedModel;
    }

    setModels((prev) => prev.map((item) => (item.id === model.id ? model : item)));
    return model;
  };

  const createReference = async (reference: Omit<AdminReference, 'id'>) => {
    if (isSupabaseConfigured) {
      const savedReference = await createReferenceInSupabase(reference);
      setReferences((prev) => [savedReference, ...prev]);
      return savedReference;
    }

    const localReference = { ...reference, id: nextLocalReferenceId(references) };
    setReferences((prev) => [localReference, ...prev]);
    return localReference;
  };

  const submitReference = async (reference: Omit<AdminReference, 'id' | 'sichtbar' | 'status'>) => {
    const pendingReference: Omit<AdminReference, 'id'> = {
      ...reference,
      sichtbar: false,
      status: 'pending',
    };

    if (isSupabaseConfigured) {
      await submitReferenceToSupabase(pendingReference);
      return;
    }

    const localReference = { ...pendingReference, id: nextLocalReferenceId(references) };
    setReferences((prev) => [localReference, ...prev]);
  };

  const updateReference = async (id: number, changes: Partial<AdminReference>) => {
    if (isSupabaseConfigured) {
      const savedReference = await updateReferenceInSupabase(id, changes);
      setReferences((prev) => prev.map((reference) => (reference.id === id ? savedReference : reference)));
      return savedReference;
    }

    let updatedReference: AdminReference | null = null;

    setReferences((prev) =>
      prev.map((reference) => {
        if (reference.id !== id) return reference;
        updatedReference = { ...reference, ...changes };
        return updatedReference;
      }),
    );

    if (!updatedReference) throw new Error('Referenz wurde nicht gefunden.');
    return updatedReference;
  };

  const deleteReference = async (id: number) => {
    if (isSupabaseConfigured) {
      await deleteReferenceFromSupabase(id);
    }

    setReferences((prev) => prev.filter((reference) => reference.id !== id));
  };

  const submitContactRequest = async (request: ContactRequestInput) => {
    await submitContactRequestToSupabase(request);
  };

  const updateContactRequest = async (
    id: number,
    changes: Partial<Pick<ContactRequest, 'status' | 'isRead'>>,
  ) => {
    const savedContactRequest = await updateContactRequestInSupabase(id, changes);
    setContactRequests((prev) =>
      prev.map((request) => (request.id === id ? savedContactRequest : request)),
    );
    return savedContactRequest;
  };

  const createCustomer = async (customer: CustomerInput) => {
    const savedCustomer = await createCustomerInSupabase(customer);
    setCustomers((prev) => [savedCustomer, ...prev]);
    return savedCustomer;
  };

  const updateCustomer = async (id: number, changes: CustomerUpdateInput) => {
    const savedCustomer = await updateCustomerInSupabase(id, changes);
    setCustomers((prev) =>
      prev.map((customer) => (customer.id === id ? savedCustomer : customer)),
    );
    return savedCustomer;
  };

  const resetFailedCustomerReminder = async (id: number, stage: ReminderStage) => {
    const savedCustomer = await resetFailedCustomerReminderInSupabase(id, stage);
    setCustomers((prev) =>
      prev.map((customer) => (customer.id === id ? savedCustomer : customer)),
    );
    return savedCustomer;
  };

  const deleteCustomer = async (id: number) => {
    await deleteCustomerFromSupabase(id);
    setCustomers((prev) => prev.filter((customer) => customer.id !== id));
  };

  return (
    <AdminDataContext.Provider
      value={{
        models,
        setModels,
        saveModel,
        equipment,
        setEquipment,
        references,
        setReferences,
        referencesLoading,
        referencesError,
        contactRequests,
        contactRequestsLoading,
        contactRequestsError,
        customers,
        customersLoading,
        customersError,
        reloadReferences,
        reloadContactRequests,
        reloadCustomers,
        createReference,
        submitReference,
        updateReference,
        deleteReference,
        submitContactRequest,
        updateContactRequest,
        createCustomer,
        updateCustomer,
        resetFailedCustomerReminder,
        deleteCustomer,
      }}
    >
      {children}
    </AdminDataContext.Provider>
  );
}

export function useAdminData(): AdminDataContextType {
  const ctx = useContext(AdminDataContext);
  if (!ctx) throw new Error('useAdminData must be used inside <AdminDataProvider>');
  return ctx;
}
