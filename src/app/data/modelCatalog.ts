import catalogData from './modelCatalog.json';
import type { AdminModel } from '../context/AdminDataContext';
import type { Lang, TranslationKey } from '../context/LanguageContext';

export type ModelCategory = 'sales' | 'cooling' | 'exhibition';

interface LocalizedValue {
  de: string;
  en: string;
  sk: string;
}

interface CatalogSpec {
  labelKey: string;
  value?: string;
  localizedValue?: LocalizedValue;
}

interface CatalogTranslation {
  name: string;
  description: string;
  shortDescription: string;
  features: string[];
  price: string;
  baseEquipment: string[];
  construction: string[];
  imageAlts: string[];
  seoTitle: string;
  seoDescription: string;
}

export interface ModelCatalogEntry {
  id: number;
  slug: string;
  category: ModelCategory;
  referenceModelName: string;
  images: string[];
  specs: CatalogSpec[];
  translations: Record<Lang, CatalogTranslation>;
}

export interface PublicModel {
  id: string;
  adminId: number;
  slug: string;
  category: ModelCategory;
  referenceModelName: string;
  name: string;
  description: string;
  shortDescription: string;
  image: string;
  images: string[];
  imageAlts: string[];
  features: string[];
  specs: { label: string; value: string }[];
  price: string;
  baseEquipment: string[];
  construction: string[];
  seoTitle: string;
  seoDescription: string;
}

export const MODEL_CATALOG = catalogData as ModelCatalogEntry[];

export function buildPublicModels(
  adminModels: AdminModel[],
  lang: Lang,
  t: (key: TranslationKey) => string,
) {
  return adminModels
    .filter((adminModel) => adminModel.active)
    .map((adminModel) => {
      const entry = MODEL_CATALOG.find((item) => item.id === adminModel.id);
      if (!entry) return null;

      const localized = entry.translations[lang];
      const images = adminModel.images?.length ? adminModel.images : entry.images;
      const specs = adminModel.specs?.length
        ? adminModel.specs
        : entry.specs.map((spec) => ({
            label: t(spec.labelKey as TranslationKey),
            value: spec.localizedValue?.[lang] ?? spec.value ?? '',
          }));

      return {
        id: String(entry.id),
        adminId: entry.id,
        slug: entry.slug,
        category: entry.category,
        referenceModelName: entry.referenceModelName,
        name: adminModel.name || localized.name,
        description: adminModel.description || localized.description,
        shortDescription: adminModel.shortDescription ?? localized.shortDescription,
        image: images[0] ?? adminModel.imageUrl,
        images,
        imageAlts: localized.imageAlts,
        features: adminModel.features?.length ? adminModel.features : localized.features,
        specs: specs.filter((spec) => spec.value.trim() && spec.value.trim() !== '…'),
        price: adminModel.price ?? localized.price,
        baseEquipment: adminModel.baseEquipment?.length ? adminModel.baseEquipment : localized.baseEquipment,
        construction: adminModel.construction?.length ? adminModel.construction : localized.construction,
        seoTitle: localized.seoTitle,
        seoDescription: localized.seoDescription,
      } satisfies PublicModel;
    })
    .filter((model): model is PublicModel => model !== null);
}

export function getCatalogEntry(id: number) {
  return MODEL_CATALOG.find((entry) => entry.id === id);
}

export function getModelPath(slug: string, lang: Lang) {
  const path = `/modelle/${slug}`;
  return lang === 'de' ? path : `/${lang}${path}`;
}

