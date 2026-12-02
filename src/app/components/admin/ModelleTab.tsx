import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Switch } from '../ui/switch';
import { Save, ImageIcon, Eye, EyeOff } from 'lucide-react';
import { useAdminData, AdminModel } from '../../context/AdminDataContext';
import { ImageUploadField } from '../ImageUploadField';
import { useLanguage, type TranslationKey } from '../../context/LanguageContext';
import { getCatalogEntry } from '../../data/modelCatalog';

export function ModelleTab() {
  const { models, saveModel } = useAdminData();
  const { lang, t } = useLanguage();

  // Local per-card draft state — changes only propagate to context (and public site) on save
  const [drafts, setDrafts] = useState<Record<number, Partial<AdminModel>>>({});
  const [savingModelId, setSavingModelId] = useState<number | null>(null);

  const getDraft = (model: AdminModel): AdminModel => {
    const details = getCatalogEntry(model.id);
    if (!details) return model;
    const localized = details.translations[lang];
    return {
      ...model,
      name: model.name || localized.name,
      description: model.description || localized.description,
      shortDescription: model.shortDescription ?? localized.shortDescription,
      images: model.images?.length ? model.images : details.images,
      features: model.features?.length ? model.features : localized.features,
      specs: model.specs?.length
        ? model.specs
        : details.specs.map((spec) => ({
            label: t(spec.labelKey as TranslationKey),
            value: spec.localizedValue?.[lang] ?? spec.value ?? '',
          })),
      price: model.price ?? localized.price,
      baseEquipment: model.baseEquipment?.length ? model.baseEquipment : localized.baseEquipment,
      construction: model.construction?.length ? model.construction : localized.construction,
      ...(drafts[model.id] ?? {}),
    };
  };

  const handleChange = (id: number, field: keyof AdminModel, value: any) => {
    setDrafts((prev) => ({
      ...prev,
      [id]: { ...(prev[id] ?? {}), [field]: value },
    }));
  };

  const handleSave = async (id: number) => {
    const draft = drafts[id];
    const model = models.find((item) => item.id === id);
    if (!draft || Object.keys(draft).length === 0 || !model) {
      toast.success('Bereits gespeichert', { duration: 1800 });
      return;
    }

    setSavingModelId(id);
    try {
      await saveModel({ ...model, ...draft });
      setDrafts((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
      toast.success('Gespeichert - Änderungen sind jetzt öffentlich sichtbar', { duration: 2500 });
    } catch (error) {
      console.error('Modell konnte nicht gespeichert werden.', error);
      toast.error('Speichern fehlgeschlagen. Bitte erneut versuchen.');
    } finally {
      setSavingModelId(null);
    }
  };

  const hasDraft = (id: number) => !!drafts[id] && Object.keys(drafts[id]).length > 0;

  const updateImage = (id: number, index: number, url: string) => {
    const model = models.find((item) => item.id === id);
    if (!model) return;
    const draft = getDraft(model);
    const images = [...(draft.images ?? [])];
    images[index] = url;
    handleChange(id, 'images', images);
    if (index === 0) handleChange(id, 'imageUrl', url);
  };

  const parseLines = (value: string) => value.split('\n').map((line) => line.trim()).filter(Boolean);
  const parseSpecs = (value: string) => parseLines(value).map((line) => {
    const separator = line.indexOf(':');
    return separator === -1
      ? { label: line, value: '' }
      : { label: line.slice(0, separator).trim(), value: line.slice(separator + 1).trim() };
  });

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between mb-5">
        <h2 className="text-lg font-semibold text-[#2f2f2d]">Anhänger-Modelle</h2>
        <p className="text-sm text-gray-400">Änderungen werden erst nach „Speichern" live</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {models.map((model) => {
          const draft = getDraft(model);
          const isDirty = hasDraft(model.id);

          return (
            <div
              key={model.id}
              className={`bg-white rounded-xl border shadow-sm overflow-hidden flex min-w-0 flex-col transition-all duration-200 ${
                isDirty ? 'border-amber-300 shadow-amber-100' : 'border-gray-200'
              } ${!draft.active ? 'opacity-60' : ''}`}
            >
              {/* Image Preview */}
              <div className="relative h-44 bg-gray-100 overflow-hidden">
                {(draft.images?.[0] ?? draft.imageUrl) ? (
                  <img
                    src={draft.images?.[0] ?? draft.imageUrl}
                    alt={draft.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-300">
                    <ImageIcon size={48} />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent pointer-events-none" />
                <div className="absolute top-2 right-2 bg-[#1e2a3a]/80 text-white text-[10px] px-2 py-0.5 rounded-full">
                  Modell {model.id}
                </div>
                {isDirty && (
                  <div className="absolute top-2 left-2 bg-amber-500 text-white text-[10px] px-2 py-0.5 rounded-full">
                    Ungespeichert
                  </div>
                )}
              </div>

              {/* Fields */}
              <div className="p-4 flex flex-col gap-3 flex-1">
                {/* Active toggle */}
                <div className="flex items-center justify-between py-1 px-3 bg-gray-50 rounded-lg">
                  <span className="text-xs font-medium text-gray-500 flex items-center gap-1.5">
                    {draft.active ? <Eye size={12} /> : <EyeOff size={12} />}
                    Auf Website sichtbar
                  </span>
                  <Switch
                    checked={draft.active}
                    onCheckedChange={(val) => handleChange(model.id, 'active', val)}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
                    Name
                  </label>
                  <Input
                    value={draft.name}
                    onChange={(e) => handleChange(model.id, 'name', e.target.value)}
                    className="h-8 text-sm border-gray-200 focus:border-[#b08a57]"
                  />
                </div>

                <div className="flex-1">
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
                    Beschreibung
                  </label>
                  <Textarea
                    value={draft.description}
                    onChange={(e) => handleChange(model.id, 'description', e.target.value)}
                    className="text-sm border-gray-200 focus:border-[#b08a57] min-h-[80px] resize-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
                    Kurzbeschreibung
                  </label>
                  <Textarea
                    value={draft.shortDescription ?? ''}
                    onChange={(e) => handleChange(model.id, 'shortDescription', e.target.value)}
                    className="text-sm border-gray-200 focus:border-[#b08a57] min-h-[70px] resize-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
                    Preis / Preistext
                  </label>
                  <Input
                    value={draft.price ?? ''}
                    onChange={(e) => handleChange(model.id, 'price', e.target.value)}
                    className="h-8 text-sm border-gray-200 focus:border-[#b08a57]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
                    Ausstattung (eine Zeile pro Punkt)
                  </label>
                  <Textarea
                    value={(draft.features ?? []).join('\n')}
                    onChange={(e) => handleChange(model.id, 'features', parseLines(e.target.value))}
                    className="text-sm border-gray-200 focus:border-[#b08a57] min-h-[80px] resize-y"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
                    Technische Daten (Format: Bezeichnung: Wert)
                  </label>
                  <Textarea
                    value={(draft.specs ?? []).map((spec) => `${spec.label}: ${spec.value}`).join('\n')}
                    onChange={(e) => handleChange(model.id, 'specs', parseSpecs(e.target.value))}
                    className="text-sm border-gray-200 focus:border-[#b08a57] min-h-[100px] resize-y"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
                    Grundausstattung (eine Zeile pro Punkt)
                  </label>
                  <Textarea
                    value={(draft.baseEquipment ?? []).join('\n')}
                    onChange={(e) => handleChange(model.id, 'baseEquipment', parseLines(e.target.value))}
                    className="text-sm border-gray-200 focus:border-[#b08a57] min-h-[70px] resize-y"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
                    Konstruktion (eine Zeile pro Punkt)
                  </label>
                  <Textarea
                    value={(draft.construction ?? []).join('\n')}
                    onChange={(e) => handleChange(model.id, 'construction', parseLines(e.target.value))}
                    className="text-sm border-gray-200 focus:border-[#b08a57] min-h-[70px] resize-y"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">
                    Modellfotos – jedes Bild einzeln ersetzen
                  </label>
                  <p className="mb-3 text-xs text-gray-500">Bild 1 ist das Hauptbild auf der Modellübersicht. Die Nummern entsprechen der Reihenfolge auf der Website.</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {Array.from({ length: 4 }, (_, index) => (
                      <div key={index} className="rounded-lg border border-gray-200 bg-gray-50/70 p-2.5">
                        <div className="mb-2 flex items-center justify-between">
                          <span className="text-xs font-semibold text-[#2f2f2d]">Bild {index + 1}</span>
                          {index === 0 && <span className="rounded-full bg-[#b08a57]/15 px-2 py-0.5 text-[10px] text-[#9a7445]">Hauptbild</span>}
                        </div>
                        <div className="mb-2 h-24 overflow-hidden rounded-md border border-gray-200 bg-white">
                          {draft.images?.[index] ? <img src={draft.images[index]} alt={`${draft.name} Bild ${index + 1}`} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-gray-300"><ImageIcon size={24} /></div>}
                        </div>
                        <ImageUploadField
                          label={index === 0 ? 'Hauptbild' : `Bild ${index + 1} ersetzen`}
                          value={draft.images?.[index] ?? ''}
                          onChange={(url) => updateImage(model.id, index, url)}
                          folder="models"
                          compact
                          showPreview={false}
                          previewAlt={`${draft.name} Bild ${index + 1}`}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <Button
                  onClick={() => void handleSave(model.id)}
                  disabled={savingModelId === model.id}
                  size="sm"
                  className={`mt-auto h-8 w-full text-xs transition-all duration-200 ${
                    isDirty
                      ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-md'
                      : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  }`}
                >
                  <Save size={13} className="mr-1.5" />
                  {savingModelId === model.id ? 'Wird gespeichert ...' : isDirty ? 'Änderungen speichern *' : 'Gespeichert'}
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
