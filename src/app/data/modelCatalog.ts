import catalogData from './modelCatalog.json';
import type { AdminModel } from '../context/AdminDataContext';
import type { Lang, TranslationKey } from '../context/LanguageContext';

export type ModelCategory = 'sales' | 'cooling' | 'exhibition';

interface ModelCategoryTranslation {
  name: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
}

export interface ModelCategoryInfo {
  id: ModelCategory;
  slug: string;
  image: string;
  imageAlt: Record<Lang, string>;
  translations: Record<Lang, ModelCategoryTranslation>;
}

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
  configurable?: boolean;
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
  configurable: boolean;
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

export const MODEL_CATEGORIES: ModelCategoryInfo[] = [
  {
    id: 'sales',
    slug: 'verkaufsanhaenger',
    image: '/images/models/verkaufsanhaenger/20240717_120015.jpg',
    imageAlt: {
      de: 'ASEA Verkaufsanhänger in vollständiger Außenansicht',
      en: 'ASEA sales trailer in a complete exterior view',
      sk: 'Predajný príves ASEA v celkovom vonkajšom pohľade',
    },
    translations: {
      de: {
        name: 'Verkaufsanhänger',
        description: 'Verkaufsanhänger für Gastronomie und Verkauf, persönlich beraten und passend zum geplanten Einsatz abgestimmt.',
        seoTitle: 'Verkaufsanhänger Modelle | ASEA',
        seoDescription: 'Entdecken Sie die Verkaufsanhänger von ASEA mit Originalfotos, technischen Daten und persönlicher Beratung.',
      },
      en: {
        name: 'Sales trailers',
        description: 'Sales trailers for catering and retail, with personal advice and equipment coordinated for the intended use.',
        seoTitle: 'Sales trailer models | ASEA',
        seoDescription: 'Discover ASEA sales trailers with original photos, technical details and personal advice.',
      },
      sk: {
        name: 'Predajné prívesy',
        description: 'Predajné prívesy pre gastronómiu a predaj s osobným poradenstvom a vybavením podľa plánovaného použitia.',
        seoTitle: 'Modely predajných prívesov | ASEA',
        seoDescription: 'Objavte predajné prívesy ASEA s originálnymi fotografiami, technickými údajmi a osobným poradenstvom.',
      },
    },
  },
  {
    id: 'exhibition',
    slug: 'praesentationsanhaenger',
    image: '/images/models/twsp-470t/01-main.jpg',
    imageAlt: {
      de: 'ASEA Präsentationsanhänger mit geöffneter Seitenfläche',
      en: 'ASEA presentation trailer with an open side',
      sk: 'Prezentačný príves ASEA s otvorenou bočnou stranou',
    },
    translations: {
      de: {
        name: 'Präsentationsanhänger',
        description: 'Mobile Präsentationslösungen für Messen, Veranstaltungen und professionelle Auftritte vor Ort.',
        seoTitle: 'Präsentationsanhänger Modelle | ASEA',
        seoDescription: 'Entdecken Sie Präsentationsanhänger von ASEA für Messen und Veranstaltungen mit Originalfotos und technischen Daten.',
      },
      en: {
        name: 'Presentation trailers',
        description: 'Mobile presentation solutions for trade fairs, events and a professional appearance on site.',
        seoTitle: 'Presentation trailer models | ASEA',
        seoDescription: 'Discover ASEA presentation trailers for trade fairs and events with original photos and technical details.',
      },
      sk: {
        name: 'Prezentačné prívesy',
        description: 'Mobilné prezentačné riešenia pre veľtrhy, podujatia a profesionálne vystupovanie priamo na mieste.',
        seoTitle: 'Modely prezentačných prívesov | ASEA',
        seoDescription: 'Objavte prezentačné prívesy ASEA pre veľtrhy a podujatia s originálnymi fotografiami a technickými údajmi.',
      },
    },
  },
  {
    id: 'cooling',
    slug: 'kuehlanhaenger',
    image: '/images/models/tfi-300/01-main.jpg',
    imageAlt: {
      de: 'ASEA TFI Kühlanhänger in vollständiger Außenansicht',
      en: 'ASEA TFI refrigerated trailer in a complete exterior view',
      sk: 'Chladiaci príves ASEA TFI v celkovom vonkajšom pohľade',
    },
    translations: {
      de: {
        name: 'Kühlanhänger',
        description: 'Kühlanhänger für den gekühlten Transport und die sichere Aufbewahrung temperaturempfindlicher Waren.',
        seoTitle: 'Kühlanhänger Modelle | ASEA',
        seoDescription: 'Entdecken Sie die TFI Kühlanhänger von ASEA mit Originalfotos, technischen Daten und unterschiedlichen Größen.',
      },
      en: {
        name: 'Refrigerated trailers',
        description: 'Refrigerated trailers for temperature-controlled transport and the safe storage of sensitive goods.',
        seoTitle: 'Refrigerated trailer models | ASEA',
        seoDescription: 'Discover ASEA TFI refrigerated trailers with original photos, technical details and different sizes.',
      },
      sk: {
        name: 'Chladiace prívesy',
        description: 'Chladiace prívesy na prepravu v chlade a bezpečné skladovanie tovaru citlivého na teplotu.',
        seoTitle: 'Modely chladiacich prívesov | ASEA',
        seoDescription: 'Objavte chladiace prívesy ASEA TFI s originálnymi fotografiami, technickými údajmi a rôznymi veľkosťami.',
      },
    },
  },
];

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
        configurable: entry.configurable === true,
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

export function getModelCategoryInfo(category: ModelCategory) {
  return MODEL_CATEGORIES.find((item) => item.id === category);
}

export function getModelCategoryPath(category: ModelCategory, lang: Lang) {
  const info = getModelCategoryInfo(category);
  if (!info) return lang === 'de' ? '/modelle' : `/${lang}/modelle`;
  const path = `/modelle/kategorie/${info.slug}`;
  return lang === 'de' ? path : `/${lang}${path}`;
}

export function getModelPath(slug: string, lang: Lang) {
  const path = `/modelle/${slug}`;
  return lang === 'de' ? path : `/${lang}${path}`;
}

