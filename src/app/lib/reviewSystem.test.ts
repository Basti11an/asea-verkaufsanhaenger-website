import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { AdminReference } from '../context/AdminDataContext';
import {
  CUSTOMER_REVIEW_RPC_NAME,
  CUSTOMER_REVIEW_RPC_PARAM_NAMES,
  createCustomerReviewRpcPayload,
  createSafeReviewRpcErrorLog,
} from './customerReviewRpc';
import { getHomepagePreviewReferences, getLatestApprovedReferences, isApprovedVisibleReference } from './referenceUtils';

const ROOT = process.cwd();
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

const baseReview: AdminReference = {
  id: 1,
  kundenname: 'ASEA Kunde',
  ort: 'Linz',
  modell: 'Verkaufsanhänger',
  jahr: 2026,
  beschreibung: 'Sehr gute Erfahrung mit dem Anhänger.',
  bildUrl: '',
  rating: 5,
  publicConsent: true,
  sichtbar: true,
  status: 'approved',
  kontaktEmail: '',
  kontaktTelefon: '',
};

describe('central review system', () => {
  it('shows only approved, visible and publicly consented reviews', () => {
    const approved = { ...baseReview, id: 1 };
    const pending = { ...baseReview, id: 2, status: 'pending' as const };
    const hidden = { ...baseReview, id: 3, sichtbar: false };
    const privateReview = { ...baseReview, id: 4, publicConsent: false };
    const oldReviewWithoutRating = { ...baseReview, id: 5, rating: null };

    expect(isApprovedVisibleReference(approved)).toBe(true);
    expect(isApprovedVisibleReference(oldReviewWithoutRating)).toBe(true);
    expect(isApprovedVisibleReference(pending)).toBe(false);
    expect(isApprovedVisibleReference(hidden)).toBe(false);
    expect(isApprovedVisibleReference(privateReview)).toBe(false);

    expect(getLatestApprovedReferences([approved, pending, hidden, privateReview, oldReviewWithoutRating], 10).map((review) => review.id))
      .toEqual([5, 1]);
  });

  it('limits the homepage review wall to the latest eight public reviews', () => {
    const manyApprovedReviews = Array.from({ length: 10 }, (_, index) => ({
      ...baseReview,
      id: index + 1,
    }));

    expect(getLatestApprovedReferences(manyApprovedReviews, 8).map((review) => review.id))
      .toEqual([10, 9, 8, 7, 6, 5, 4, 3]);
  });

  it('uses only four and five star reviews for the responsive homepage preview', () => {
    const reviews: AdminReference[] = [
      { ...baseReview, id: 1, rating: 3 },
      { ...baseReview, id: 2, rating: 4 },
      { ...baseReview, id: 3, rating: 5 },
      { ...baseReview, id: 4, rating: 4 },
      { ...baseReview, id: 5, rating: null },
      { ...baseReview, id: 6, rating: 5 },
    ];

    expect(getHomepagePreviewReferences(reviews, 1).map((review) => review.id))
      .toEqual([6]);
    expect(getHomepagePreviewReferences(reviews, 2).map((review) => review.id))
      .toEqual([6, 3]);
  });

  it('uses one shared star and review form system across public and admin review surfaces', () => {
    expect(read('src/app/components/pages/CustomerReviewPage.tsx')).toContain("import { ReviewForm }");
    expect(read('src/app/components/references/ReferenceSubmitPanel.tsx')).toContain("import { ReviewForm }");
    expect(read('src/app/components/admin/ReferenzenTab.tsx')).toContain("import { StarRating }");
    expect(read('src/app/components/admin/EingaengeTab.tsx')).toContain("import { StarRating }");
    expect(read('src/app/components/reviews/ReviewCard.tsx')).toContain("import { StarRating }");
  });

  it('keeps the contact review form stable when returning from the native image picker', () => {
    const submitPanel = read('src/app/components/references/ReferenceSubmitPanel.tsx');
    const imageUpload = read('src/app/components/ImageUploadField.tsx');
    const globalStyles = read('src/styles/globals.css');

    expect(submitPanel).not.toContain("from 'motion/react'");
    expect(submitPanel).not.toContain("height: 'auto'");
    expect(submitPanel).toContain('className="border-t border-[#dfd9cf] p-6 md:p-8"');
    expect(imageUpload).toContain('restoreScrollAfterFilePicker');
    expect(globalStyles).toContain('overflow-x: clip;');
  });

  it('renders public reviews as shared polaroid cards without the old homepage carousel', () => {
    const homePage = read('src/app/components/pages/HomePage.tsx');
    const reviewsPage = read('src/app/components/pages/ReviewsPage.tsx');
    const reviewCard = read('src/app/components/reviews/ReviewCard.tsx');

    expect(homePage).toContain('getLatestApprovedReferences(references, 8)');
    expect(homePage).toContain('getHomepagePreviewReferences(references, 1)');
    expect(homePage).toContain('getHomepagePreviewReferences(references, 2)');
    expect(homePage).not.toContain('ReferenceCarousel');
    expect(homePage).toContain('lg:grid-cols-4');
    expect(homePage).toContain('md:hidden');
    expect(homePage).toContain('md:grid lg:hidden');
    expect(homePage).toContain('variant="polaroid"');
    expect(reviewsPage).toContain('lg:grid-cols-4');
    expect(reviewsPage).toContain('variant="polaroid"');
    expect(reviewCard).toContain('polaroid-review-card');
    expect(reviewCard).toContain('--review-rotation');
  });

  it('exposes the public reviews page and keeps public fallback reads consent-filtered', () => {
    const referencesRepository = read('src/app/lib/referencesRepository.ts');
    const referencesSql = read('supabase/references.sql');

    expect(read('src/app/App.tsx')).toContain("reviews: '/bewertungen'");
    expect(read('src/app/App.tsx')).toContain("'/bewertungen': 'reviews'");
    expect(referencesRepository).toContain("publicResult.error.code === '42501'");
    expect(referencesRepository).toContain('RLS-filtered table read');
    expect(referencesSql).toContain('public_consent,\n  sichtbar,\n  status,\n  created_at');
    expect(referencesSql).toContain('using (status = \'approved\' and sichtbar = true and public_consent = true)');
  });

  it('keeps scroll restoration centralized and instant for internal page changes', () => {
    const app = read('src/app/App.tsx');

    expect(app).toContain('function scrollPageToTop()');
    expect(app).toContain("window.history.scrollRestoration = 'manual'");
    expect(app).toContain("window.scrollTo({ top: 0, left: 0, behavior: 'auto' })");
    expect(app).toContain('root.scrollTop = 0');
    expect(app).toContain('useLayoutEffect(() => {\n    scrollPageToTop();\n  }, [currentPage, navigationTick]);');
  });

  it('defines public SEO metadata, canonicals and Open Graph tags centrally', () => {
    const app = read('src/app/App.tsx');
    const index = read('index.html');

    expect(index).toContain('<title>Verkaufsanhänger kaufen | ASEA Oberösterreich</title>');
    expect(index).toContain('<link rel="canonical" href="https://asea-anhaenger.com/" />');
    expect(index).toContain('property="og:url" content="https://asea-anhaenger.com/"');
    expect(app).toContain('const SEO_CONFIG');
    expect(app).toContain("models: {\n    title: 'Verkaufsanhänger & Modelle | ASEA'");
    expect(app).toContain("reviews: {\n    title: 'Kundenbewertungen & Erfahrungen | ASEA'");
    expect(app).toContain("robots: 'noindex,nofollow'");
    expect(app).toContain("upsertCanonical(canonicalUrl)");
    expect(app).toContain("upsertMetaByProperty('og:url', canonicalUrl)");
    expect(app).toContain("getSeoForPage(page: string, lang: Lang, navData?: any)");
    expect(app).toContain('title: navData.model.seoTitle');
    expect(app).toContain('path: getModelPath(navData.model.slug, lang)');
    expect(app).toContain("'@type': 'Product'");
    expect(app).toContain("function upsertJsonLd");
    expect(app).toContain("'@type': ['Organization', 'LocalBusiness']");
    expect(app).toContain("'@type': 'WebSite'");
    expect(app).toContain("'@type': 'BreadcrumbList'");
    expect(app).toContain("telephone: '+43 664 410 5 007'");
    expect(app).toContain("streetAddress: 'Lahrndorf 34'");
  });

  it('generates crawlable HTML entry pages for the priority public routes', () => {
    const packageJson = read('package.json');
    const generator = read('scripts/generate-seo-pages.mjs');
    const vercel = read('vercel.json');

    expect(packageJson).toContain('vite build && node scripts/generate-seo-pages.mjs');
    for (const [route, output] of [
      ['ausstattung', 'equipment'],
      ['kontakt', 'contact'],
      ['konfigurator', 'configurator'],
      ['bewertungen', 'reviews'],
    ]) {
      expect(generator).toContain(`${output}: [`);
      expect(vercel).toContain(`"source": "/${route}"`);
      expect(vercel).toContain(`"destination": "/seo/de/${output}.html"`);
    }
    expect(generator).toContain("const languageCodes = { de: 'de-AT', en: 'en', sk: 'sk' }");
    expect(vercel).toContain('"source": "/en/ausstattung"');
    expect(vercel).toContain('"source": "/sk/ausstattung"');
    expect(generator).toContain('<div id="root"><main');
    expect(generator).toContain('rel="canonical"');
  });

  it('uses crawlable href links for the public site navigation', () => {
    const header = read('src/app/components/Header.tsx');
    const footer = read('src/app/components/Footer.tsx');

    expect(header).toContain("getLocalizedPath('contact', lang)");
    expect(header).toContain('href={item.href}');
    expect(footer).toContain("getLocalizedPath('equipment', lang)");
    expect(footer).toContain("getLocalizedPath('configurator', lang)");
    expect(footer).toContain("getLocalizedPath('reviews', lang)");
    expect(footer).toContain('href={item.href}');
  });

  it('shows a noindex client 404 for unknown SPA routes instead of silently rendering home', () => {
    const app = read('src/app/App.tsx');
    const notFound = read('src/app/components/pages/NotFoundPage.tsx');

    expect(app).toContain("return PATH_PAGES[normalizedPath] ?? 'notFound';");
    expect(app).toContain("notFound: {\n    title: 'Seite nicht gefunden | ASEA'");
    expect(app).toContain("case 'notFound':\n        return <NotFoundPage onNavigate={handleNavigate} />;");
    expect(notFound).toContain('<h1');
    expect(notFound).toContain("t('not_found_title')");
  });

  it('keeps every main public page with a clear h1 source', () => {
    expect(read('src/app/components/pages/HomePage.tsx')).toContain('<h1');
    expect(read('src/app/components/pages/ModelsPage.tsx')).toContain('<h1');
    expect(read('src/app/components/pages/ModelCategoryPage.tsx')).toContain('<h1');
    expect(read('src/app/components/pages/EquipmentPage.tsx')).toContain('<h1');
    expect(read('src/app/components/pages/AboutPage.tsx')).toContain('<h1');
    expect(read('src/app/components/pages/ContactPage.tsx')).toContain('<h1');
    expect(read('src/app/components/pages/ReviewsPage.tsx')).toContain('<h1');
    expect(read('src/app/components/pages/ImprintPage.tsx')).toContain('<h1');
    expect(read('src/app/components/pages/PrivacyPage.tsx')).toContain('<h1');
  });

  it('links each homepage trailer card to its matching category and omits the removed models intro', () => {
    const homePage = read('src/app/components/pages/HomePage.tsx');
    const modelsPage = read('src/app/components/pages/ModelsPage.tsx');

    expect(homePage).toContain("['sales', 'cooling', 'exhibition'] as ModelCategory[]");
    expect(homePage).toContain('entry.translations[lang].name');
    expect(homePage).toContain('entry.translations[lang].description');
    expect(homePage).toContain('/images/models/th-523t-01/homepage-preview.webp');
    expect(homePage).toContain("onNavigate('model-category', { category })");
    expect(modelsPage).not.toContain("t('models_hero_desc')");
  });

  it('persists admin model changes in Supabase and exposes them through the shared public model state', () => {
    const context = read('src/app/context/AdminDataContext.tsx');
    const adminModels = read('src/app/components/admin/ModelleTab.tsx');
    const repository = read('src/app/lib/modelsRepository.ts');
    const schema = read('supabase/models.sql');

    expect(context).toContain('fetchModelOverridesFromSupabase');
    expect(context).toContain('saveModelOverrideInSupabase');
    expect(adminModels).toContain('await saveModel({ ...model, ...draft })');
    expect(repository).toContain(".from('model_overrides')");
    expect(repository).toContain(".upsert(toModelOverridePayload(model), { onConflict: 'model_id' })");
    expect(schema).toContain('alter table public.model_overrides enable row level security');
    expect(schema).toContain('to anon, authenticated');
    expect(schema).toContain('with check ((select public.is_admin()))');
  });

  it('uses lazy async image defaults while keeping the homepage hero eager', () => {
    const imageWithFallback = read('src/app/components/figma/ImageWithFallback.tsx');
    const homePage = read('src/app/components/pages/HomePage.tsx');

    expect(imageWithFallback).toContain("loading={loading ?? 'lazy'}");
    expect(imageWithFallback).toContain("decoding={decoding ?? 'async'}");
    expect(homePage).toContain('loading="eager"');
  });

  it('publishes robots.txt and a sitemap with only real public routes', () => {
    const robots = read('public/robots.txt');
    const sitemap = read('public/sitemap.xml');

    expect(robots).toContain('Sitemap: https://asea-anhaenger.com/sitemap.xml');
    expect(robots).toContain('Disallow: /admin');
    expect(robots).toContain('Disallow: /bewertung');
    expect(sitemap).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"');
    expect(sitemap).toContain('<loc>https://asea-anhaenger.com/</loc>');
    expect(sitemap).toContain('<loc>https://asea-anhaenger.com/modelle</loc>');
    expect(sitemap).toContain('<loc>https://asea-anhaenger.com/modelle/kategorie/verkaufsanhaenger</loc>');
    expect(sitemap).toContain('<loc>https://asea-anhaenger.com/modelle/kategorie/praesentationsanhaenger</loc>');
    expect(sitemap).toContain('<loc>https://asea-anhaenger.com/modelle/kategorie/kuehlanhaenger</loc>');
    expect(sitemap).toContain('<loc>https://asea-anhaenger.com/ausstattung</loc>');
    expect(sitemap).toContain('<loc>https://asea-anhaenger.com/ueber-uns</loc>');
    expect(sitemap).toContain('<loc>https://asea-anhaenger.com/kontakt</loc>');
    expect(sitemap).toContain('<loc>https://asea-anhaenger.com/bewertungen</loc>');
    expect(sitemap).toContain('<loc>https://asea-anhaenger.com/impressum</loc>');
    expect(sitemap).toContain('<loc>https://asea-anhaenger.com/datenschutz</loc>');
    expect(sitemap).not.toContain('/admin');
    expect(sitemap).not.toContain('/bewertung?');
    expect(sitemap).not.toContain('/bewertung-abmelden');
  });

  it('calls the customer review RPC with the exact public SQL signature', () => {
    expect(CUSTOMER_REVIEW_RPC_NAME).toBe('submit_customer_review_with_token');
    expect(CUSTOMER_REVIEW_RPC_PARAM_NAMES).toEqual([
      'p_token',
      'p_rating',
      'p_beschreibung',
      'p_ort',
      'p_public_consent',
    ]);
  });

  it('normalizes review RPC payload types for rating, empty location and consent', () => {
    expect(createCustomerReviewRpcPayload({
      token: 'review-token',
      rating: 1,
      description: 'Eine gute Bewertung.',
      location: '',
      publicConsent: true,
    })).toEqual({
      p_token: 'review-token',
      p_rating: 1,
      p_beschreibung: 'Eine gute Bewertung.',
      p_ort: '',
      p_public_consent: true,
    });

    expect(createCustomerReviewRpcPayload({
      token: 'review-token',
      rating: 5.8,
      description: 'Noch eine Bewertung.',
      location: null,
      publicConsent: false,
    })).toMatchObject({
      p_rating: 5,
      p_ort: '',
      p_public_consent: false,
    });
  });

  it('logs safe 42883 RPC diagnostics without exposing the review token', () => {
    const safeLog = createSafeReviewRpcErrorLog({
      code: '42883',
      message: 'function digest(text, unknown) does not exist',
      details: 'No function matches the given name and argument types.',
      hint: 'You might need to add explicit type casts.',
    });

    expect(safeLog).toMatchObject({
      provider: 'supabase',
      rpc: 'submit_customer_review_with_token',
      code: '42883',
      param_names: CUSTOMER_REVIEW_RPC_PARAM_NAMES,
    });
    expect(JSON.stringify(safeLog)).not.toContain('review-token');
  });
});
