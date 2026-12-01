import { useState } from 'react';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { Button } from '../ui/button';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import { useLanguage } from '../../context/LanguageContext';
import { useAdminData } from '../../context/AdminDataContext';
import { ReferenceCard } from '../references/ReferenceCard';
import { getApprovedReferencesForModel } from '../../lib/referenceUtils';
import { getModelCategoryInfo, getModelCategoryPath, type PublicModel } from '../../data/modelCatalog';

interface ModelDetailPageProps {
  model: PublicModel;
  onNavigate: (page: string, data?: any) => void;
}

export function ModelDetailPage({ model, onNavigate }: ModelDetailPageProps) {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const { lang, t } = useLanguage();
  const { references } = useAdminData();

  const images = model.images.length ? model.images : [model.image];
  const modelReferences = getApprovedReferencesForModel(references, model.referenceModelName ?? model.name, 2);
  const categoryInfo = getModelCategoryInfo(model.category);
  const categoryName = categoryInfo?.translations[lang].name ?? model.referenceModelName;
  const categoryPath = getModelCategoryPath(model.category, lang);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f8f7f3] to-white">
      <div className="glass border-b border-[#b08a57]/20 sticky top-[92px] z-40 backdrop-blur-xl">
        <div className="container mx-auto px-6 md:px-8 lg:px-12 xl:px-24 py-3">
          <nav aria-label={t('models_breadcrumb_label')} className="mb-2 flex flex-wrap items-center gap-2 text-xs text-[#77756f] sm:text-sm">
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
            <ChevronRight size={13} aria-hidden="true" />
            <a
              href={categoryPath}
              onClick={(event) => {
                event.preventDefault();
                onNavigate('model-category', { category: model.category });
              }}
              className="hover:text-[#2f2f2d]"
            >
              {categoryName}
            </a>
            <ChevronRight size={13} aria-hidden="true" />
            <span className="font-medium text-[#2f2f2d]" aria-current="page">{model.name}</span>
          </nav>
          <a
            href={categoryPath}
            onClick={(event) => {
              event.preventDefault();
              onNavigate('model-category', { category: model.category });
            }}
            className="inline-flex items-center gap-2 text-sm text-[#77756f] transition-colors hover:text-[#2f2f2d]"
          >
            <ArrowLeft size={17} aria-hidden="true" />
            <span className="font-medium">{t('detail_back')}</span>
          </a>
        </div>
      </div>

      <div className="container mx-auto px-6 md:px-8 lg:px-12 xl:px-24 py-12">
        <div className="grid lg:grid-cols-2 gap-12 mb-16">
          {/* Left Column - Images */}
          <div>
            <div className="glass rounded-3xl overflow-hidden shadow-2xl border border-[#b08a57]/20 mb-6">
              <div className="relative aspect-[4/3] bg-[#f8f7f3]">
                <ImageWithFallback
                  src={images[selectedImageIndex]}
                  alt={model.imageAlts[selectedImageIndex] ?? `${model.name} - ${selectedImageIndex + 1}`}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2 sm:gap-4">
              {images.map((img, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImageIndex(index)}
                  className={`glass rounded-xl overflow-hidden border-2 transition-all duration-300 ${
                    selectedImageIndex === index
                      ? 'border-[#b08a57] shadow-md'
                      : 'border-transparent hover:border-[#b08a57]/50'
                  }`}
                >
                  <div className="aspect-[4/3] bg-[#f8f7f3]">
                    <ImageWithFallback
                      src={img}
                      alt={model.imageAlts[index] ?? `${model.name} - ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Right Column - Product Info */}
          <div>
            <div className="mb-8">
              <h1 className="text-4xl lg:text-5xl text-[#2f2f2d] mb-3 font-bold">{model.name}</h1>
              <p className="text-xl text-[#77756f] mb-6">{model.shortDescription}</p>
              {model.price && (
                <div className="gradient-primary inline-block px-8 py-4 rounded-2xl shadow-xl border border-[#b08a57]/30">
                  <div className="text-sm font-semibold text-[#77756f] mb-1 uppercase tracking-wider">{t('detail_price_from')}</div>
                  <div className="text-3xl text-[#2f2f2d] font-bold">{model.price}</div>
                </div>
              )}
            </div>

            {/* Technical Details */}
            <div className="glass rounded-2xl p-6 mb-6 border border-[#b08a57]/20">
              <h3 className="text-xl text-[#2f2f2d] font-bold mb-4">{t('detail_technical_title')}</h3>
              <div className="space-y-3">
                {model.specs.map((spec, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center py-2 border-b border-[#b08a57]/20 last:border-0"
                  >
                    <span className="text-[#77756f] font-medium">{spec.label}</span>
                    <span className="text-[#2f2f2d] font-bold">{spec.value}</span>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[#77756f]">{t('detail_specs_note')}</p>
            </div>

            {model.features.length > 0 && (
              <div className="glass rounded-2xl p-6 mb-6 border border-[#b08a57]/20">
                <h3 className="text-xl text-[#2f2f2d] font-bold mb-4">{t('detail_features_title')}</h3>
                <ul className="space-y-3">
                  {model.features.map((feature, index) => (
                    <li key={`${feature}-${index}`} className="flex items-start gap-3 text-[#77756f]">
                      <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#b08a57] flex-shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 mb-8">
              <Button
                size="lg"
                onClick={() => onNavigate('contact', { model: model.name })}
                className="flex-1 gradient-secondary text-white hover:shadow-xl transition-all duration-300 text-lg py-6"
              >
                {t('detail_enquire')}
              </Button>
              {model.category === 'sales' && (
                <Button
                  size="lg"
                  onClick={() => onNavigate('configurator')}
                  className="flex-1 gradient-primary text-[#2f2f2d] hover:shadow-xl transition-all duration-300 text-lg py-6 border-2 border-[#b08a57]"
                >
                  {t('detail_configure')}
                </Button>
              )}
            </div>

          </div>
        </div>

        {/* Description Section */}
        <div className="mb-12">
          <div className="glass rounded-3xl p-8 md:p-12 border border-[#b08a57]/20">
            <h2 className="text-3xl text-[#2f2f2d] font-bold mb-6">{t('detail_description_title')}</h2>
            <p className="text-[#77756f] leading-relaxed text-lg">{model.description}</p>
          </div>
        </div>

        {/* Base Equipment & Construction */}
        {(model.baseEquipment.length > 0 || model.construction.length > 0) && (
        <div className="grid lg:grid-cols-2 gap-8">
          {model.baseEquipment.length > 0 && <div>
            <div className="glass rounded-3xl p-8 border border-[#b08a57]/20 h-full">
              <h3 className="text-2xl text-[#2f2f2d] font-bold mb-6">{t('detail_base_equip_title')}</h3>
              <div className="space-y-3">
                {model.baseEquipment.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3"
                  >
                    <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#b08a57] flex-shrink-0" />
                    <span className="text-[#77756f]">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>}

          {model.construction.length > 0 && <div>
            <div className="glass rounded-3xl p-8 border border-[#b08a57]/20 h-full">
              <h3 className="text-2xl text-[#2f2f2d] font-bold mb-6">{t('detail_construction_title')}</h3>
              <div className="space-y-3">
                {model.construction.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3"
                  >
                    <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#b08a57] flex-shrink-0" />
                    <span className="text-[#77756f]">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>}
        </div>
        )}

        {modelReferences.length > 0 && (
          <section className="mt-12 md:mt-16">
            <h2 className="text-2xl md:text-3xl text-[#2f2f2d] font-bold mb-5 md:mb-6">
              {t('detail_model_refs_title')}
            </h2>
            <div className="grid md:grid-cols-2 gap-4 md:gap-6">
              {modelReferences.map((reference) => (
                <ReferenceCard key={reference.id} reference={reference} compact />
              ))}
            </div>
          </section>
        )}

        {/* Bottom CTA */}
        <div className="mt-16 bg-[#c8a96e] p-8 md:p-12 rounded-3xl shadow-2xl relative overflow-hidden border border-[#9a7445]/25">
          <div className="absolute inset-0 bg-gradient-to-br from-[#d8bf8c] via-[#c8a96e] to-[#b08a57]" />
          <div className="relative z-10 text-center">
            <h3 className="text-3xl md:text-4xl text-[#1c1c1a] mb-4 font-bold">{t('detail_cta_title')}</h3>
            <p className="text-[#2f2f2d] text-lg mb-8 max-w-2xl mx-auto">
              {model.category === 'sales'
                ? t('detail_cta_desc_sales')
                : t('detail_cta_desc_other')}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                onClick={() => onNavigate('contact', { model: model.name })}
                className="bg-[#1c1c1a] text-white hover:bg-[#2f2f2d] hover:shadow-xl transition-all duration-300 text-lg px-10 py-6 border border-[#1c1c1a]"
              >
                {t('detail_contact_btn')}
              </Button>
                {model.category === 'sales' && (
                  <Button
                    size="lg"
                    onClick={() => onNavigate('configurator')}
                    className="bg-white text-[#1c1c1a] hover:bg-[#f8f7f3] hover:shadow-xl transition-all duration-300 text-lg px-10 py-6 border border-white"
                  >
                  {t('detail_configure_now')}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
