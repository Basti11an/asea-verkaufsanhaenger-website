import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { getModelCategoryPath, MODEL_CATALOG, MODEL_CATEGORIES } from './modelCatalog';
import { getModelCategoryFromPath } from '../lib/siteRoutes';

describe('model catalog', () => {
  it('contains the required nine models in the correct categories', () => {
    expect(MODEL_CATALOG).toHaveLength(9);
    expect(MODEL_CATALOG.filter((model) => model.category === 'sales')).toHaveLength(2);
    expect(MODEL_CATALOG.filter((model) => model.category === 'exhibition')).toHaveLength(4);
    expect(MODEL_CATALOG.filter((model) => model.category === 'cooling')).toHaveLength(3);
    expect(new Set(MODEL_CATALOG.map((model) => model.slug)).size).toBe(9);
  });

  it('provides exactly three category pages without changing the model URLs', () => {
    expect(MODEL_CATEGORIES.map((category) => category.id)).toEqual(['sales', 'exhibition', 'cooling']);
    expect(getModelCategoryPath('sales', 'de')).toBe('/modelle/kategorie/verkaufsanhaenger');
    expect(getModelCategoryPath('exhibition', 'en')).toBe('/en/modelle/kategorie/praesentationsanhaenger');
    expect(getModelCategoryPath('cooling', 'sk')).toBe('/sk/modelle/kategorie/kuehlanhaenger');
    expect(getModelCategoryFromPath('/modelle/kategorie/verkaufsanhaenger')).toBe('sales');
    expect(getModelCategoryFromPath('/en/modelle/kategorie/praesentationsanhaenger')).toBe('exhibition');
    expect(getModelCategoryFromPath('/sk/modelle/kategorie/kuehlanhaenger')).toBe('cooling');
  });

  it('only enables the configurator for the established sales trailer and keeps its four admin images', () => {
    const salesModels = MODEL_CATALOG.filter((model) => model.category === 'sales');
    const establishedModel = salesModels.find((model) => model.slug === 'verkaufsanhaenger');
    const newModel = salesModels.find((model) => model.slug === 'th-523t-01');

    expect(establishedModel?.configurable).toBe(true);
    expect(establishedModel?.images).toHaveLength(4);
    expect(newModel?.configurable).toBe(false);
  });

  it('provides complete translations, specifications and local images', () => {
    for (const model of MODEL_CATALOG) {
      expect(model.specs.length).toBeGreaterThanOrEqual(6);
      expect(model.images.length).toBeGreaterThanOrEqual(4);

      for (const language of ['de', 'en', 'sk'] as const) {
        const translation = model.translations[language];
        expect(translation.name).toBeTruthy();
        expect(translation.description).toBeTruthy();
        expect(translation.features.length).toBeGreaterThanOrEqual(3);
        expect(translation.imageAlts).toHaveLength(model.images.length);
        expect(translation.seoTitle).toBeTruthy();
        expect(translation.seoDescription).toBeTruthy();
      }

      for (const image of model.images) {
        expect(image.startsWith('/images/models/')).toBe(true);
        expect(existsSync(join(process.cwd(), 'public', image))).toBe(true);
      }
    }
  });
});
