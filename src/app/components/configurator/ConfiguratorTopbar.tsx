import { ArrowLeft, BookOpen, Box, PanelTop, Store, Warehouse } from "lucide-react";
import type { ConfiguratorView } from "./types";
import { useConfiguratorCopy } from "./copy";

type ConfiguratorTopbarProps = {
  view: ConfiguratorView;
  disabled: boolean;
  onBack: () => void;
  onViewChange: (view: ConfiguratorView) => void;
  onTutorialStart: () => void;
};

const views = [
  { id: "three", icon: Box },
  { id: "top", icon: PanelTop },
  { id: "front", icon: Store },
  { id: "rear", icon: Warehouse },
] as const;

export function ConfiguratorTopbar({ view, disabled, onBack, onViewChange, onTutorialStart }: ConfiguratorTopbarProps) {
  const { text } = useConfiguratorCopy();

  return (
    <header className="asea-config-topbar">
      <div className="asea-config-topbar-left">
        <button type="button" className="asea-config-back" onClick={onBack} aria-label={text("backToModels")}>
          <ArrowLeft size={17} aria-hidden="true" />
          <span>{text("backToModels")}</span>
        </button>
        <div className="asea-config-brand">
          <img src="/asea-logo.png" alt="ASEA" />
          <span>{text("title")}</span>
        </div>
      </div>
      <div className="asea-view-switcher" role="group" aria-label={text("viewSelector")} data-tour="view-switcher">
        {views.map(({ id, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-pressed={view === id}
            disabled={disabled}
            title={text(id)}
            onClick={() => onViewChange(id)}
          >
            <Icon size={16} aria-hidden="true" />
            <span>{text(id)}</span>
          </button>
        ))}
      </div>
      <button type="button" className="asea-config-tutorial-start" onClick={onTutorialStart} disabled={disabled}>
        <BookOpen size={16} aria-hidden="true" />
        <span>{text("tutorialStart")}</span>
      </button>
    </header>
  );
}
