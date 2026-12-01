import { ArrowLeft, ArrowRight, ChevronRight } from 'lucide-react';
import { Button } from '../ui/button';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import { useAdminData } from '../../context/AdminDataContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  buildPublicModels,
  getModelCategoryInfo,
  getModelPath,
  type ModelCategory,
} from '../../data/modelCatalog';

interface ModelCategoryPageProps {
  category: ModelCategory;
  onNavigate: (page: string, data?: any) => void;
}

export function ModelCategoryPage({ category, onNavigate }: ModelCategoryPageProps) {
  const { models: adminModels } = useAdminData();
  const { lang, t } = useLanguage();
  const categoryInfo = getModelCategoryInfo(category);
  const models = buildPublicModels(adminModels, lang, t).filter((model) => model.category === category);

  if (!categoryInfo) return null;

  const content = categoryInfo.translations[lang];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f8f7f3] to-white">
      <div className="border-b border-[#b08a57]/20 bg-white/90">
        <div className="container mx-auto px-6 py-4 md:px-8 lg:px-12 xl:px-24">
          <nav aria-label={t('models_breadcrumb_label')} className="flex flex-wrap items-center gap-2 text-sm text-[#77756f]">
            <a
              href={lang === 'de' ? '/modelle' : `/${lang}/modelle`}
              onClick={(event) => {
                event.preventDefault();
                onNavigate('models');
              }}
              className="hover:text-[#2f2f2d]"
            >
              {t('models_hero_title')}
            </a>
            <ChevronRight size={14} aria-hidden="true" />
            <span className="font-medium text-[#2f2f2d]" aria-current="page">{content.name}</span>
          </nav>
        </div>
      </div>

      <section className="container mx-auto px-6 py-10 md:px-8 md:py-14 lg:px-12 xl:px-24">
        <a
          href={lang === 'de' ? '/modelle' : `/${lang}/modelle`}
          onClick={(event) => {
            event.preventDefault();
            onNavigate('models');
          }}
          className="mb-7 inline-flex items-center gap-2 text-sm font-medium text-[#77756f] transition-colors hover:text-[#2f2f2d]"
        >
          <ArrowLeft size={17} aria-hidden="true" />
          {t('models_back_overview')}
        </a>

        <header className="mb-9 max-w-3xl border-l-2 border-[#b08a57] pl-5 md:mb-12 md:pl-7">
          <h1 className="mb-3 text-3xl font-bold text-[#2f2f2d] md:text-5xl">{content.name}</h1>
          <p className="text-base leading-relaxed text-[#77756f] md:text-lg">{content.description}</p>
        </header>

        {models.length === 0 ? (
          <p className="py-16 text-center text-[#77756f]">{t('models_no_models')}</p>
        ) : (
          <div className="grid items-stretch gap-6 md:grid-cols-2 md:gap-8 lg:grid-cols-3">
            {models.map((model) => (
              <article key={model.id} className="flex h-full flex-col overflow-hidden rounded-xl border border-[#b08a57]/20 bg-white shadow-sm">
                <div className="h-56 overflow-hidden bg-[#f8f7f3] md:h-60">
                  <ImageWithFallback
                    src={model.image}
                    alt={model.imageAlts[0] ?? model.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5 md:p-6">
                  <h2 className="mb-4 text-2xl font-semibold leading-tight text-[#2f2f2d]">{model.name}</h2>
                  <dl className="mb-6 space-y-2 border-y border-[#b08a57]/20 py-4 text-sm">
                    {model.specs.slice(0, 3).map((spec) => (
                      <div key={spec.label} className="flex items-baseline justify-between gap-4">
                        <dt className="text-[#77756f]">{spec.label}</dt>
                        <dd className="font-semibold text-[#2f2f2d]">{spec.value}</dd>
                      </div>
                    ))}
                  </dl>
                  <Button asChild className="mt-auto w-full gradient-secondary text-white hover:shadow-lg">
                    <a
                      href={getModelPath(model.slug, lang)}
                      onClick={(event) => {
                        event.preventDefault();
                        onNavigate('model-detail', { model });
                      }}
                    >
                      {t('models_view_details')}
                      <ArrowRight className="ml-2" size={17} aria-hidden="true" />
                    </a>
                  </Button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
