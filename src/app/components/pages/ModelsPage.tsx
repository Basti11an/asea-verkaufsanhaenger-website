import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Button } from '../ui/button';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import { useAdminData } from '../../context/AdminDataContext';
import { useLanguage } from '../../context/LanguageContext';
import { buildPublicModels, getModelPath, type ModelCategory } from '../../data/modelCatalog';

interface ModelsPageProps {
  onNavigate: (page: string, data?: any) => void;
}

type CategoryFilter = 'all' | ModelCategory;

export function ModelsPage({ onNavigate }: ModelsPageProps) {
  const { models: adminModels } = useAdminData();
  const { lang, t } = useLanguage();
  const [category, setCategory] = useState<CategoryFilter>('all');
  const models = buildPublicModels(adminModels, lang, t);
  const visibleModels = category === 'all' ? models : models.filter((model) => model.category === category);
  const filters: { value: CategoryFilter; label: string }[] = [
    { value: 'all', label: t('models_filter_all') },
    { value: 'sales', label: t('models_filter_sales') },
    { value: 'exhibition', label: t('models_filter_exhibition') },
    { value: 'cooling', label: t('models_filter_cooling') },
  ];

  return (
    <div>
      <section className="gradient-accent pt-10 pb-16 md:pt-14 md:pb-20">
        <div className="container mx-auto px-6 md:px-8 lg:px-12 xl:px-24">
          <h1 className="sr-only">{t('models_hero_title')}</h1>
          <div className="mb-8 flex flex-wrap justify-center gap-2 md:mb-10" aria-label={t('models_filter_label')}>
            {filters.map((filter) => (
              <button
                key={filter.value}
                type="button"
                onClick={() => setCategory(filter.value)}
                aria-pressed={category === filter.value}
                className={`border px-4 py-2 text-sm font-medium transition-colors ${
                  category === filter.value
                    ? 'border-[#2f2f2d] bg-[#2f2f2d] text-white'
                    : 'border-[#b08a57]/35 bg-white/75 text-[#5f5c56] hover:border-[#b08a57]'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>

          {visibleModels.length === 0 ? (
            <p className="text-center text-[#77756f] py-16 md:py-20">{t('models_no_models')}</p>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 items-stretch">
              {visibleModels.map((model) => (
                <article key={model.id} className="group glass rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-200 relative h-full flex flex-col">
                  <div className="relative h-64 overflow-hidden bg-white">
                    <div className="absolute inset-0 bg-gradient-to-t from-[#2f2f2d]/55 to-transparent z-10" />
                    <ImageWithFallback
                      src={model.image}
                      alt={model.imageAlts[0] ?? model.name}
                      className="w-full h-full object-cover group-hover:scale-[1.01] transition-transform duration-200"
                    />
                  </div>
                  <div className="p-6 bg-white/85 backdrop-blur-sm flex flex-1 flex-col">
                    <h2 className="text-2xl text-[#2f2f2d] mb-2 leading-tight min-h-[3.5rem]">{model.name}</h2>
                    <p className="text-[#77756f] mb-5 leading-relaxed min-h-[4.5rem] line-clamp-3">{model.shortDescription}</p>
                    <Button asChild className="mt-auto w-full gradient-secondary text-white hover:shadow-lg transition-all duration-200 group/btn">
                      <a
                        href={getModelPath(model.slug, lang)}
                        onClick={(event) => {
                          event.preventDefault();
                          onNavigate('model-detail', { model });
                        }}
                      >
                        {t('models_view_details')}
                        <ArrowRight className="ml-2 group-hover/btn:translate-x-0.5 transition-transform" size={16} />
                      </a>
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          )}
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
