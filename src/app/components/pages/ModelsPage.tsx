import { ArrowRight } from 'lucide-react';
import { Button } from '../ui/button';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import { useAdminData } from '../../context/AdminDataContext';
import { useLanguage } from '../../context/LanguageContext';
import { buildPublicModels, getModelCategoryPath, MODEL_CATEGORIES } from '../../data/modelCatalog';

interface ModelsPageProps {
  onNavigate: (page: string, data?: any) => void;
}

export function ModelsPage({ onNavigate }: ModelsPageProps) {
  const { models: adminModels } = useAdminData();
  const { lang, t } = useLanguage();
  const models = buildPublicModels(adminModels, lang, t);

  return (
    <div>
      <section className="gradient-accent pt-10 pb-16 md:pt-14 md:pb-20">
        <div className="container mx-auto px-6 md:px-8 lg:px-12 xl:px-24">
          <header className="mx-auto mb-9 max-w-3xl text-center md:mb-12">
            <h1 className="mb-3 text-3xl font-bold text-[#2f2f2d] md:text-5xl">{t('models_hero_title')}</h1>
            <p className="text-base leading-relaxed text-[#77756f] md:text-lg">{t('models_hero_desc')}</p>
          </header>

          <div className="grid items-stretch gap-6 md:grid-cols-2 md:gap-8 lg:grid-cols-3">
            {MODEL_CATEGORIES.map((category) => {
              const content = category.translations[lang];
              const modelCount = models.filter((model) => model.category === category.id).length;

              return (
                <article key={category.id} className="flex h-full flex-col overflow-hidden rounded-xl border border-[#b08a57]/20 bg-white shadow-lg">
                  <div className="h-64 overflow-hidden bg-[#f8f7f3]">
                    <ImageWithFallback src={category.image} alt={category.imageAlt[lang]} className="h-full w-full object-cover" />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h2 className="mb-3 text-2xl font-semibold text-[#2f2f2d]">{content.name}</h2>
                    <p className="mb-5 flex-1 leading-relaxed text-[#77756f]">{content.description}</p>
                    <p className="mb-5 border-t border-[#b08a57]/20 pt-4 text-sm font-medium text-[#5f5c56]">
                      {modelCount} {modelCount === 1 ? t('models_available_singular') : t('models_available_plural')}
                    </p>
                    <Button asChild className="w-full gradient-secondary text-white hover:shadow-lg">
                      <a
                        href={getModelCategoryPath(category.id, lang)}
                        onClick={(event) => {
                          event.preventDefault();
                          onNavigate('model-category', { category: category.id });
                        }}
                      >
                        {t('models_discover')}
                        <ArrowRight className="ml-2" size={17} aria-hidden="true" />
                      </a>
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-[#1c1c1a] text-white relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-[#b08a57]" />
        <div className="container mx-auto px-6 md:px-8 lg:px-12 xl:px-24 relative z-10">
          <div className="grid lg:grid-cols-[1fr_auto] gap-8 md:gap-12 items-center">
            <div className="border-l-2 border-[#b08a57] pl-5 md:pl-7">
              <h2 className="text-2xl md:text-4xl lg:text-5xl mb-4 md:mb-5 font-bold">{t('models_cta_title')}</h2>
              <p className="text-base md:text-xl text-white/72 leading-relaxed max-w-3xl">{t('models_cta_desc')}</p>
            </div>
            <Button size="lg" onClick={() => onNavigate('contact')} className="bg-[#b08a57] text-white hover:bg-[#9a7445] hover:shadow-xl transition-all duration-300 justify-self-start lg:justify-self-end">
              {t('models_cta_button')}
              <ArrowRight className="ml-2" size={20} />
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
