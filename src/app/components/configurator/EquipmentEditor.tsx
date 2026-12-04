import { ChevronLeft, ChevronRight, Check, MoveHorizontal, RotateCcw, Trash2, X } from "lucide-react";
import { useRef } from "react";
import { useConfiguratorCopy } from "./copy";
import { productById } from "./data/products";
import { productDescriptions } from "./data/productDescriptions";
import { doorSideCoordinateCm } from "./data/positionReference";
import {
  equipmentPlacementDefinitions,
  getAccessoryRules,
  splashGuardMinimumLengthCm,
  type AutomaticAccessoryId,
  type EquipmentCorner,
  type EquipmentConfigurationState,
} from "./data/equipmentConfiguration";
import type { EquipmentSide } from "./types";

type EquipmentEditorProps = {
  selectedEquipmentId: string | null;
  equipmentState: EquipmentConfigurationState;
  onEquipmentCenterChange: (equipmentId: string, value: number, notifyCollision?: boolean) => void;
  onEquipmentSideChange: (equipmentId: string, side: EquipmentSide) => void;
  onEquipmentCornerChange: (equipmentId: string, corner: EquipmentCorner) => void;
  onEquipmentCrossPositionChange: (equipmentId: string) => void;
  onAccessoryEnabledChange: (equipmentId: string, accessoryId: AutomaticAccessoryId, enabled: boolean) => void;
  onAccessoryLengthChange: (equipmentId: string, lengthCm: number) => void;
  onEquipmentRemove: (equipmentId: string) => void;
  onCancel: () => void;
  onConfirm: () => void;
};

const cornerLabels: Record<EquipmentCorner, "frontLeftCorner" | "frontRightCorner" | "rearRightCorner"> = {
  "front-left": "frontLeftCorner",
  "front-right": "frontRightCorner",
  "rear-right": "rearRightCorner",
};

export function EquipmentEditor({
  selectedEquipmentId,
  equipmentState,
  onEquipmentCenterChange,
  onEquipmentSideChange,
  onEquipmentCornerChange,
  onEquipmentCrossPositionChange,
  onAccessoryEnabledChange,
  onAccessoryLengthChange,
  onEquipmentRemove,
  onCancel,
  onConfirm,
}: EquipmentEditorProps) {
  const { text, name } = useConfiguratorCopy();
  const pendingRangeValue = useRef<number | null>(null);
  const placement = equipmentState.items.find((item) => item.id === selectedEquipmentId);
  if (!placement) return null;

  const definition = equipmentPlacementDefinitions[placement.productId];
  const product = productById.get(placement.productId);
  if (!product) return null;

  const defaultCenter = definition.defaultCenterCm[placement.side];
  const accessoryRules = getAccessoryRules(placement).filter((rule) => rule.requirement !== "required");
  const supportsCrossPlacement = Boolean(definition.crossPlacement);
  const isCrossPlacement = placement.placementKey === "trailer-end";
  const canMoveAlongSide = definition.placementType === "side" && !isCrossPlacement;
  const doorSideCenterCm = doorSideCoordinateCm(placement.centerCm);

  return (
    <section className="asea-equipment-editor" aria-label={text("editEquipment")} data-tour="product-editor">
      <div className="asea-editor-identity">
        <MoveHorizontal size={18} aria-hidden="true" />
        <div>
          <strong>{name(product.name)}</strong>
        </div>
      </div>
      <p className="asea-editor-description">{name(productDescriptions[placement.productId])}</p>
      {accessoryRules.length > 0 && (
        <div className="asea-editor-accessories">
          <div className="asea-editor-field-label">{text("accessories")}</div>
          {accessoryRules.map((rule) => {
            const setting = placement.accessorySettings?.[rule.id];
            const enabled = rule.requirement === "required" ? true : setting?.enabled ?? rule.defaultEnabled;
            const label = text(rule.id === "splash-guard" ? "splashGuard" : "extractorHood");
            return (
              <div key={rule.id} className="asea-editor-accessory">
                <label>
                  <input
                    type="checkbox"
                    checked={enabled}
                    disabled={rule.requirement === "required"}
                    onChange={(event) => onAccessoryEnabledChange(placement.id, rule.id, event.target.checked)}
                  />
                  <span>{label}</span>
                  <small>{text(rule.requirement === "required" ? "requiredAccessory" : "optionalAccessory")}</small>
                </label>
                {rule.id === "splash-guard" && enabled && (
                  <label className="asea-accessory-length">
                    <span>{text("accessoryLength")}</span>
                    <div>
                      <input
                        type="number"
                        min={splashGuardMinimumLengthCm}
                        max={360}
                        step={1}
                        value={Math.max(splashGuardMinimumLengthCm, setting?.lengthCm ?? splashGuardMinimumLengthCm)}
                        onChange={(event) => onAccessoryLengthChange(placement.id, Number(event.target.value))}
                      />
                      <span>cm</span>
                    </div>
                  </label>
                )}
              </div>
            );
          })}
        </div>
      )}
      {supportsCrossPlacement ? (
        <>
          <div className="asea-editor-field-label">{text("position")}</div>
          <div className="asea-editor-side" role="group" aria-label={text("position")}>
            <button
              type="button"
              aria-pressed={!isCrossPlacement}
              onClick={() => onEquipmentSideChange(placement.id, "sales-hatch")}
            >
              {text("salesHatch")}
            </button>
            <button
              type="button"
              aria-pressed={isCrossPlacement}
              onClick={() => onEquipmentCrossPositionChange(placement.id)}
            >
              {text("crossTrailerEnd")}
            </button>
          </div>
        </>
      ) : definition.placementType === "side" && (
        <>
          <div className="asea-editor-field-label">{text("position")}</div>
          <div className="asea-editor-side" role="group" aria-label={text("position")}>
            {definition.allowedSides.map((side) => (
              <button
                key={side}
                type="button"
                aria-pressed={placement.side === side}
                onClick={() => onEquipmentSideChange(placement.id, side)}
              >
                {text(side === "closed-wall" ? "closedWall" : "salesHatch")}
              </button>
            ))}
          </div>
        </>
      )}
      {definition.placementType === "corner" && (
        <>
          <div className="asea-editor-field-label">{text("installationPosition")}</div>
          <div className="asea-editor-side" role="group" aria-label={text("installationPosition")}>
            {definition.allowedCorners?.map((corner) => (
              <button
                key={corner}
                type="button"
                aria-pressed={placement.placementKey === corner}
                onClick={() => onEquipmentCornerChange(placement.id, corner)}
              >
                {text(cornerLabels[corner])}
              </button>
            ))}
          </div>
        </>
      )}
      {canMoveAlongSide && (
        <>
          <div className="asea-editor-field-label">{text("centerFromDoorSide")}</div>
          <label className="asea-editor-slider" htmlFor="equipment-position" data-tour="position-slider">
        <input
          id="equipment-position"
          type="range"
          aria-label={text("centerFromDoorSide")}
          dir="rtl"
          min={doorSideCoordinateCm(definition.maxCenterCm)}
          max={doorSideCoordinateCm(definition.minCenterCm)}
          step={0.5}
          value={doorSideCenterCm}
          onChange={(event) => {
            const nextValue = doorSideCoordinateCm(Number(event.target.value));
            pendingRangeValue.current = nextValue;
            onEquipmentCenterChange(placement.id, nextValue, false);
          }}
          onPointerUp={() => {
            if (pendingRangeValue.current === null) return;
            onEquipmentCenterChange(placement.id, pendingRangeValue.current, true);
            pendingRangeValue.current = null;
          }}
          onKeyUp={() => {
            if (pendingRangeValue.current === null) return;
            onEquipmentCenterChange(placement.id, pendingRangeValue.current, true);
            pendingRangeValue.current = null;
          }}
        />
          </label>
          <div className="asea-centimeter-control">
        <button
          type="button"
          title={text("moveLeft")}
          aria-label={text("moveLeft")}
          disabled={placement.centerCm <= definition.minCenterCm}
          onClick={() => onEquipmentCenterChange(placement.id, placement.centerCm - 1)}
        >
          <ChevronLeft size={18} aria-hidden="true" />
        </button>
        <div>
          <input
            type="number"
            min={doorSideCoordinateCm(definition.maxCenterCm)}
            max={doorSideCoordinateCm(definition.minCenterCm)}
            step={0.5}
            value={doorSideCenterCm}
            aria-label={text("centerFromDoorSide")}
            onChange={(event) => {
              const nextValue = doorSideCoordinateCm(Number(event.target.value));
              pendingRangeValue.current = nextValue;
              onEquipmentCenterChange(placement.id, nextValue, false);
            }}
            onBlur={() => {
              if (pendingRangeValue.current === null) return;
              onEquipmentCenterChange(placement.id, pendingRangeValue.current, true);
              pendingRangeValue.current = null;
            }}
            onKeyDown={(event) => {
              if (event.key !== "Enter" || pendingRangeValue.current === null) return;
              onEquipmentCenterChange(placement.id, pendingRangeValue.current, true);
              pendingRangeValue.current = null;
              event.currentTarget.blur();
            }}
          />
          <span>cm</span>
        </div>
        <button
          type="button"
          title={text("moveRight")}
          aria-label={text("moveRight")}
          disabled={placement.centerCm >= definition.maxCenterCm}
          onClick={() => onEquipmentCenterChange(placement.id, placement.centerCm + 1)}
        >
          <ChevronRight size={18} aria-hidden="true" />
        </button>
          </div>
        </>
      )}
      <div className="asea-editor-actions">
        {canMoveAlongSide && (
          <button
            type="button"
            className="asea-reset-position"
            title={text("resetPosition")}
            aria-label={text("resetPosition")}
            disabled={placement.centerCm === defaultCenter}
            onClick={() => onEquipmentCenterChange(placement.id, defaultCenter)}
          >
            <RotateCcw size={17} aria-hidden="true" />
          </button>
        )}
        <button
          type="button"
          className="asea-remove-equipment"
          title={text("removeEquipment")}
          aria-label={text("removeEquipment")}
          onClick={() => onEquipmentRemove(placement.id)}
        >
          <Trash2 size={17} aria-hidden="true" />
        </button>
      </div>
      <button type="button" className="asea-editor-confirm" onClick={onConfirm}>
        <Check size={15} aria-hidden="true" />
        {text("confirmPosition")}
      </button>
      <button type="button" className="asea-editor-cancel" onClick={onCancel}>
        <X size={15} aria-hidden="true" />
        {text("cancelEditing")}
      </button>
    </section>
  );
}
