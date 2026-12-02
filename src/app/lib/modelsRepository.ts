import type { AdminModel } from '../context/AdminDataContext';
import { isSupabaseConfigured, supabase } from './supabase';

type ModelOverrideRow = {
  model_id: number;
  name: string;
  description: string;
  image_url: string;
  active: boolean;
  short_description: string | null;
  images: string[] | null;
  features: string[] | null;
  specs: { label: string; value: string }[] | null;
  price: string | null;
  base_equipment: string[] | null;
  construction: string[] | null;
};

function getClient() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase ist noch nicht konfiguriert.');
  }

  return supabase;
}

function toAdminModel(row: ModelOverrideRow): AdminModel {
  return {
    id: row.model_id,
    name: row.name ?? '',
    description: row.description ?? '',
    imageUrl: row.image_url ?? '',
    active: row.active,
    ...(row.short_description !== null ? { shortDescription: row.short_description } : {}),
    ...(row.images !== null ? { images: row.images } : {}),
    ...(row.features !== null ? { features: row.features } : {}),
    ...(row.specs !== null ? { specs: row.specs } : {}),
    ...(row.price !== null ? { price: row.price } : {}),
    ...(row.base_equipment !== null ? { baseEquipment: row.base_equipment } : {}),
    ...(row.construction !== null ? { construction: row.construction } : {}),
  };
}

function toModelOverridePayload(model: AdminModel) {
  return {
    model_id: model.id,
    name: model.name,
    description: model.description,
    image_url: model.imageUrl,
    active: model.active,
    short_description: model.shortDescription ?? null,
    images: model.images ?? null,
    features: model.features ?? null,
    specs: model.specs ?? null,
    price: model.price ?? null,
    base_equipment: model.baseEquipment ?? null,
    construction: model.construction ?? null,
    updated_at: new Date().toISOString(),
  };
}

export async function fetchModelOverridesFromSupabase(): Promise<AdminModel[]> {
  const { data, error } = await getClient()
    .from('model_overrides')
    .select('*')
    .order('model_id', { ascending: true });

  if (error) throw error;
  return (data ?? []).map((row) => toAdminModel(row as ModelOverrideRow));
}

export async function saveModelOverrideInSupabase(model: AdminModel): Promise<AdminModel> {
  const { data, error } = await getClient()
    .from('model_overrides')
    .upsert(toModelOverridePayload(model), { onConflict: 'model_id' })
    .select('*')
    .single();

  if (error) throw error;
  return toAdminModel(data as ModelOverrideRow);
}
