import type { EquipmentSide } from "../types";
import { trailerConfiguration } from "./defaultConfiguration";

export type ConfigurableProductId =
  | "fryer"
  | "double-fryer"
  | "extractor-hood"
  | "gas-griddle"
  | "contact-grill"
  | "electric-griddle"
  | "induction"
  | "bottle-fridge"
  | "cooling-top"
  | "undercounter-fridge"
  | "double-sink"
  | "hygiene-area"
  | "worktable"
  | "wall-cabinet"
  | "splash-guard"
  | "kebab-spit";

export type EquipmentPlacementType = "side" | "corner" | "cross" | "fixed";
export type EquipmentCorner = "front-left" | "front-right" | "rear-right";
export type EquipmentSpecialPosition = "trailer-end" | "rear-right";

export type EquipmentPlacementAnchor = {
  side: EquipmentSide;
  centerCm: number;
  rotationDeg: number;
};

export type AutomaticAccessoryId = "splash-guard" | "extractor-hood";
export type AccessoryRequirement = "required" | "optional";
export type AccessoryRule = {
  id: AutomaticAccessoryId;
  requirement: AccessoryRequirement;
  defaultEnabled: boolean;
};

export type AccessorySetting = {
  enabled: boolean;
  lengthCm?: number;
};

type CollisionChannel = "floor" | "counter" | "wall" | "wall-mounted" | "backsplash";

export type EquipmentPlacement = {
  id: string;
  productId: ConfigurableProductId;
  side: EquipmentSide;
  centerCm: number;
  widthCm?: number;
  placementKey?: EquipmentCorner | EquipmentSpecialPosition;
  parentEquipmentId?: string;
  automaticAccessory?: AutomaticAccessoryId;
  accessorySettings?: Partial<Record<AutomaticAccessoryId, AccessorySetting>>;
  standard?: boolean;
};

export type EquipmentConfigurationState = {
  items: EquipmentPlacement[];
};

export type EquipmentPlacementDefinition = {
  productId: ConfigurableProductId;
  placementType: EquipmentPlacementType;
  allowedSides: readonly EquipmentSide[];
  allowedCorners?: readonly EquipmentCorner[];
  cornerPlacements?: Readonly<Record<EquipmentCorner, EquipmentPlacementAnchor>>;
  defaultCorner?: EquipmentCorner;
  fixedPlacement?: EquipmentPlacementAnchor & { id: EquipmentSpecialPosition };
  crossPlacement?: EquipmentPlacementAnchor & { id: EquipmentSpecialPosition };
  crossPlacementWidthCm?: number;
  defaultCenterCm: Readonly<Record<EquipmentSide, number>>;
  minCenterCm: number;
  maxCenterCm: number;
  widthCm: number;
  displayWidthCm?: number;
  maxInstances?: number;
  placementConstraints?: {
    vertical?: "top";
    topMinYCm?: number;
    minDistanceToSideWallsCm?: number;
  };
  accessoryRules?: Partial<Record<EquipmentSide, readonly AccessoryRule[]>>;
  countertopCutoutWidthCm?: number;
  canStandOnGasCabinet?: boolean;
  canBridgeGasCabinet?: boolean;
  canBridgeGasCabinetAtTrailerEnd?: boolean;
  minDistanceToSinkCm?: number;
  collisionChannels: readonly CollisionChannel[];
  blocksCountertop: boolean;
  avoidsWheelArch: boolean;
};

const allSides: readonly EquipmentSide[] = ["closed-wall", "sales-hatch"];
const rearOnly: readonly EquipmentSide[] = ["closed-wall"];
const frontOnly: readonly EquipmentSide[] = ["sales-hatch"];
const extractorHoodSideClearanceCm = 28;
const extractorHoodWidthCm = 60;
export const splashGuardMinimumLengthCm = 130;
const required = (id: AutomaticAccessoryId): AccessoryRule => ({ id, requirement: "required", defaultEnabled: true });
const optional = (id: AutomaticAccessoryId): AccessoryRule => ({ id, requirement: "optional", defaultEnabled: true });
const undercounterCorners: Readonly<Record<EquipmentCorner, EquipmentPlacementAnchor>> = {
  "front-left": { side: "sales-hatch", centerCm: 35, rotationDeg: 90 },
  "front-right": { side: "sales-hatch", centerCm: 325, rotationDeg: 90 },
  "rear-right": { side: "closed-wall", centerCm: 330, rotationDeg: -90 },
};

export const equipmentPlacementDefinitions: Record<ConfigurableProductId, EquipmentPlacementDefinition> = {
  fryer: {
    productId: "fryer",
    placementType: "side",
    allowedSides: rearOnly,
    defaultCenterCm: { "closed-wall": 155, "sales-hatch": 155 },
    minCenterCm: 15,
    maxCenterCm: 345,
    widthCm: 30,
    collisionChannels: ["floor", "counter"],
    blocksCountertop: true,
    avoidsWheelArch: false,
    minDistanceToSinkCm: 38,
    accessoryRules: { "closed-wall": [optional("extractor-hood")] },
  },
  "double-fryer": {
    productId: "double-fryer",
    placementType: "side",
    allowedSides: rearOnly,
    defaultCenterCm: { "closed-wall": 100.5, "sales-hatch": 100.5 },
    minCenterCm: 30,
    maxCenterCm: 330,
    widthCm: 60,
    collisionChannels: ["floor", "counter"],
    blocksCountertop: true,
    avoidsWheelArch: false,
    minDistanceToSinkCm: 38,
    accessoryRules: { "closed-wall": [required("extractor-hood")] },
  },
  "extractor-hood": {
    productId: "extractor-hood",
    placementType: "side",
    allowedSides: rearOnly,
    defaultCenterCm: { "closed-wall": 100.5, "sales-hatch": 100.5 },
    minCenterCm: extractorHoodSideClearanceCm + extractorHoodWidthCm / 2,
    maxCenterCm: trailerConfiguration.planReference.interiorLengthCm - extractorHoodSideClearanceCm - extractorHoodWidthCm / 2,
    widthCm: extractorHoodWidthCm,
    placementConstraints: {
      vertical: "top",
      topMinYCm: trailerConfiguration.planReference.interiorHeightCm - 28,
      minDistanceToSideWallsCm: extractorHoodSideClearanceCm,
    },
    collisionChannels: ["wall"],
    blocksCountertop: false,
    avoidsWheelArch: false,
  },
  "gas-griddle": {
    productId: "gas-griddle",
    placementType: "side",
    allowedSides: allSides,
    defaultCenterCm: { "closed-wall": 180, "sales-hatch": 180 },
    minCenterCm: 50,
    maxCenterCm: 310,
    widthCm: 100,
    countertopCutoutWidthCm: 72.05,
    collisionChannels: ["floor", "counter", "backsplash"],
    blocksCountertop: true,
    avoidsWheelArch: false,
    accessoryRules: {
      "sales-hatch": [required("splash-guard")],
      "closed-wall": [optional("extractor-hood")],
    },
  },
  "contact-grill": {
    productId: "contact-grill",
    placementType: "side",
    allowedSides: allSides,
    defaultCenterCm: { "closed-wall": 180, "sales-hatch": 180 },
    minCenterCm: 21,
    maxCenterCm: 339,
    widthCm: 41,
    collisionChannels: ["counter"],
    blocksCountertop: false,
    avoidsWheelArch: false,
    canStandOnGasCabinet: true,
    accessoryRules: { "sales-hatch": [optional("splash-guard")] },
  },
  "electric-griddle": {
    productId: "electric-griddle",
    placementType: "side",
    allowedSides: frontOnly,
    defaultCenterCm: { "closed-wall": 180, "sales-hatch": 180 },
    minCenterCm: 33,
    maxCenterCm: 327,
    widthCm: 66,
    countertopCutoutWidthCm: 72.04,
    collisionChannels: ["floor", "counter"],
    blocksCountertop: true,
    avoidsWheelArch: false,
    accessoryRules: { "sales-hatch": [required("splash-guard")] },
  },
  induction: {
    productId: "induction",
    placementType: "side",
    allowedSides: allSides,
    defaultCenterCm: { "closed-wall": 180, "sales-hatch": 180 },
    minCenterCm: 16.5,
    maxCenterCm: 343.5,
    widthCm: 33,
    collisionChannels: ["counter"],
    blocksCountertop: false,
    avoidsWheelArch: false,
    canStandOnGasCabinet: true,
    accessoryRules: {
      "sales-hatch": [optional("splash-guard")],
      "closed-wall": [optional("extractor-hood")],
    },
  },
  "bottle-fridge": {
    productId: "bottle-fridge",
    placementType: "fixed",
    allowedSides: rearOnly,
    fixedPlacement: { id: "rear-right", side: "closed-wall", centerCm: 329, rotationDeg: -90 },
    defaultCenterCm: { "closed-wall": 330, "sales-hatch": 330 },
    minCenterCm: 31,
    maxCenterCm: 329,
    widthCm: 61,
    collisionChannels: ["floor", "counter", "wall"],
    blocksCountertop: true,
    avoidsWheelArch: true,
  },
  "cooling-top": {
    productId: "cooling-top",
    placementType: "side",
    allowedSides: frontOnly,
    // The front-facing model uses 90 degrees. Rotating it by another quarter
    // turn places it crosswise while its open display still faces the interior.
    crossPlacement: { id: "trailer-end", side: "closed-wall", centerCm: 35.5, rotationDeg: 0 },
    crossPlacementWidthCm: 40,
    defaultCenterCm: { "closed-wall": 180, "sales-hatch": 180 },
    minCenterCm: 60,
    maxCenterCm: 300,
    widthCm: 120,
    displayWidthCm: 120,
    collisionChannels: ["counter"],
    blocksCountertop: false,
    avoidsWheelArch: false,
    // The crosswise end position rests on the fixed base. In the normal front
    // position it must never be placed above the gas cabinet or another device.
    canBridgeGasCabinetAtTrailerEnd: true,
  },
  "undercounter-fridge": {
    productId: "undercounter-fridge",
    placementType: "corner",
    allowedSides: allSides,
    allowedCorners: ["front-left", "front-right", "rear-right"],
    cornerPlacements: undercounterCorners,
    defaultCorner: "rear-right",
    defaultCenterCm: { "closed-wall": 330, "sales-hatch": 330 },
    minCenterCm: 31,
    maxCenterCm: 329,
    widthCm: 60,
    collisionChannels: ["floor"],
    blocksCountertop: false,
    avoidsWheelArch: true,
  },
  "double-sink": {
    productId: "double-sink",
    placementType: "side",
    allowedSides: rearOnly,
    defaultCenterCm: { "closed-wall": 245, "sales-hatch": 245 },
    minCenterCm: 50,
    maxCenterCm: 310,
    widthCm: 100,
    collisionChannels: ["floor", "counter", "wall"],
    blocksCountertop: true,
    avoidsWheelArch: false,
  },
  "hygiene-area": {
    productId: "hygiene-area",
    placementType: "side",
    allowedSides: rearOnly,
    defaultCenterCm: { "closed-wall": 245, "sales-hatch": 245 },
    minCenterCm: 50,
    maxCenterCm: 310,
    widthCm: 100,
    collisionChannels: ["floor", "counter"],
    blocksCountertop: true,
    avoidsWheelArch: false,
  },
  worktable: {
    productId: "worktable",
    placementType: "side",
    allowedSides: allSides,
    defaultCenterCm: { "closed-wall": 180, "sales-hatch": 180 },
    minCenterCm: 60,
    maxCenterCm: 300,
    widthCm: 120,
    collisionChannels: ["floor", "counter"],
    blocksCountertop: true,
    avoidsWheelArch: false,
  },
  "wall-cabinet": {
    productId: "wall-cabinet",
    placementType: "side",
    allowedSides: rearOnly,
    defaultCenterCm: { "closed-wall": 245, "sales-hatch": 245 },
    minCenterCm: 78,
    maxCenterCm: 282,
    widthCm: 100,
    collisionChannels: ["wall-mounted"],
    blocksCountertop: false,
    avoidsWheelArch: false,
  },
  "splash-guard": {
    productId: "splash-guard",
    placementType: "side",
    allowedSides: frontOnly,
    defaultCenterCm: { "closed-wall": 180, "sales-hatch": 180 },
    minCenterCm: 65,
    maxCenterCm: 295,
    widthCm: splashGuardMinimumLengthCm,
    collisionChannels: ["backsplash"],
    blocksCountertop: false,
    avoidsWheelArch: false,
  },
  "kebab-spit": {
    productId: "kebab-spit",
    placementType: "side",
    allowedSides: rearOnly,
    defaultCenterCm: { "closed-wall": 165, "sales-hatch": 165 },
    minCenterCm: 30.5,
    maxCenterCm: 329.5,
    widthCm: 61,
    collisionChannels: ["counter"],
    blocksCountertop: false,
    avoidsWheelArch: false,
    canStandOnGasCabinet: false,
    accessoryRules: { "closed-wall": [optional("extractor-hood")] },
  },
};

const wheelArchIntervals = trailerConfiguration.wheelArchesFromModelCm.map((arch) => ({
  startCm: arch.longitudinalStart,
  endCm: arch.longitudinalEnd,
}));

export const fixedGasCabinet = {
  placementType: "fixed" as const,
  side: "closed-wall" as const,
  startCm: 0,
  endCm: 71,
  collisionChannels: ["floor", "counter"] as const,
};

function makeId(productId: ConfigurableProductId) {
  const randomId = globalThis.crypto?.randomUUID?.()
    ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  return `${productId}-${randomId}`;
}

export function createDefaultEquipmentConfiguration(): EquipmentConfigurationState {
  return synchronizeAutomaticAccessories({
    items: [
      { id: "standard-double-fryer", productId: "double-fryer", side: "closed-wall", centerCm: 100.5, standard: true },
      { id: "standard-hygiene", productId: "hygiene-area", side: "closed-wall", centerCm: 245, standard: true },
      { id: "standard-wall-cabinet", productId: "wall-cabinet", side: "closed-wall", centerCm: 245, standard: true },
      { id: "standard-gas-griddles", productId: "gas-griddle", side: "sales-hatch", centerCm: 180, standard: true },
      { id: "standard-undercounter-fridge", productId: "undercounter-fridge", side: "closed-wall", centerCm: 330, placementKey: "rear-right", standard: true },
    ],
  });
}

function automaticAccessoryId(parentId: string, productId: AutomaticAccessoryId) {
  return `automatic-${parentId}-${productId}`;
}

export function getAccessoryRules(item: EquipmentPlacement) {
  return equipmentPlacementDefinitions[item.productId].accessoryRules?.[item.side] ?? [];
}

function getAccessorySetting(item: EquipmentPlacement, rule: AccessoryRule): AccessorySetting {
  const stored = item.accessorySettings?.[rule.id];
  return {
    enabled: rule.requirement === "required" ? true : stored?.enabled ?? rule.defaultEnabled,
    ...(rule.id === "splash-guard"
      ? { lengthCm: Math.max(splashGuardMinimumLengthCm, stored?.lengthCm ?? splashGuardMinimumLengthCm) }
      : {}),
  };
}

function availableHoodSegment(
  desiredCenterCm: number,
  desiredWidthCm: number,
  wallCabinets: readonly EquipmentPlacement[],
) {
  const trailerLengthCm = trailerConfiguration.planReference.interiorLengthCm;
  const clearStart = extractorHoodSideClearanceCm;
  const clearEnd = trailerLengthCm - extractorHoodSideClearanceCm;
  const clampedCenter = Math.min(clearEnd - desiredWidthCm / 2, Math.max(clearStart + desiredWidthCm / 2, desiredCenterCm));
  const desired = interval(clampedCenter, desiredWidthCm);
  let segments = [{ startCm: Math.max(clearStart, desired.startCm), endCm: Math.min(clearEnd, desired.endCm) }];

  wallCabinets.forEach((cabinet) => {
    const blocked = interval(cabinet.centerCm, cabinet.widthCm ?? equipmentPlacementDefinitions[cabinet.productId].widthCm);
    segments = segments.flatMap((segment) => {
      if (!intervalsOverlap(segment.startCm, segment.endCm, blocked.startCm, blocked.endCm)) return [segment];
      return [
        { startCm: segment.startCm, endCm: Math.min(segment.endCm, blocked.startCm) },
        { startCm: Math.max(segment.startCm, blocked.endCm), endCm: segment.endCm },
      ].filter((part) => part.endCm - part.startCm > 0.5);
    });
  });

  if (segments.length === 0) return null;
  const selected = [...segments].sort((a, b) => {
    const aContainsParent = desiredCenterCm >= a.startCm && desiredCenterCm <= a.endCm ? 1 : 0;
    const bContainsParent = desiredCenterCm >= b.startCm && desiredCenterCm <= b.endCm ? 1 : 0;
    return bContainsParent - aContainsParent || (b.endCm - b.startCm) - (a.endCm - a.startCm);
  })[0];
  return {
    centerCm: (selected.startCm + selected.endCm) / 2,
    widthCm: selected.endCm - selected.startCm,
  };
}

export function synchronizeAutomaticAccessories(state: EquipmentConfigurationState): EquipmentConfigurationState {
  const mainItems = state.items.filter((item) => !item.automaticAccessory);
  const wallCabinets = mainItems.filter((item) => item.productId === "wall-cabinet" && item.side === "closed-wall");
  const accessories = mainItems.flatMap((item) => {
    return getAccessoryRules(item).flatMap((rule) => {
      const setting = getAccessorySetting(item, rule);
      if (!setting.enabled) return [];
      const desiredWidthCm = rule.id === "extractor-hood"
        ? equipmentPlacementDefinitions[item.productId].widthCm
        : setting.lengthCm ?? splashGuardMinimumLengthCm;
      const placement = rule.id === "extractor-hood"
        ? availableHoodSegment(item.centerCm, desiredWidthCm, wallCabinets)
        : {
            centerCm: Math.min(
              trailerConfiguration.planReference.interiorLengthCm - desiredWidthCm / 2,
              Math.max(desiredWidthCm / 2, item.centerCm),
            ),
            widthCm: desiredWidthCm,
          };
      if (!placement) return [];
      return {
        id: automaticAccessoryId(item.id, rule.id),
        productId: rule.id,
        side: item.side,
        centerCm: placement.centerCm,
        widthCm: placement.widthCm,
        parentEquipmentId: item.id,
        automaticAccessory: rule.id,
      } satisfies EquipmentPlacement;
    });
  });
  return { items: [...mainItems, ...accessories] };
}

export function setEquipmentAccessoryEnabled(
  state: EquipmentConfigurationState,
  id: string,
  accessoryId: AutomaticAccessoryId,
  enabled: boolean,
) {
  const items = state.items.map((item) => {
    if (item.id !== id || item.automaticAccessory) return item;
    const rule = getAccessoryRules(item).find((entry) => entry.id === accessoryId);
    if (!rule || rule.requirement === "required") return item;
    return {
      ...item,
      accessorySettings: {
        ...item.accessorySettings,
        [accessoryId]: { ...getAccessorySetting(item, rule), enabled },
      },
    };
  });
  return synchronizeAutomaticAccessories({ items });
}

export function setEquipmentAccessoryLength(
  state: EquipmentConfigurationState,
  id: string,
  accessoryId: "splash-guard",
  requestedLengthCm: number,
) {
  const lengthCm = Math.max(splashGuardMinimumLengthCm, Math.min(
    trailerConfiguration.planReference.interiorLengthCm,
    Number.isFinite(requestedLengthCm) ? Math.round(requestedLengthCm) : splashGuardMinimumLengthCm,
  ));
  const items = state.items.map((item) => {
    if (item.id !== id || item.automaticAccessory) return item;
    const rule = getAccessoryRules(item).find((entry) => entry.id === accessoryId);
    if (!rule) return item;
    return {
      ...item,
      accessorySettings: {
        ...item.accessorySettings,
        [accessoryId]: { ...getAccessorySetting(item, rule), lengthCm },
      },
    };
  });
  return synchronizeAutomaticAccessories({ items });
}

export function clampEquipmentCenter(productId: ConfigurableProductId, value: number) {
  const definition = equipmentPlacementDefinitions[productId];
  const numericValue = Number.isFinite(value) ? value : definition.defaultCenterCm[definition.allowedSides[0]];
  const steppedValue = Math.round(numericValue * 2) / 2;
  return Math.min(definition.maxCenterCm, Math.max(definition.minCenterCm, steppedValue));
}

function intervalsOverlap(startA: number, endA: number, startB: number, endB: number) {
  return startA < endB && endA > startB;
}

function channelsOverlap(a: readonly CollisionChannel[], b: readonly CollisionChannel[]) {
  return a.some((channel) => b.includes(channel));
}

function interval(centerCm: number, widthCm: number) {
  return { startCm: centerCm - widthCm / 2, endCm: centerCm + widthCm / 2 };
}

function collisionWidthCm(item: EquipmentPlacement, definition: EquipmentPlacementDefinition) {
  if (item.placementKey === "trailer-end" && definition.crossPlacementWidthCm !== undefined) {
    return definition.crossPlacementWidthCm;
  }
  return item.widthCm ?? definition.widthCm;
}

function intervalDistanceCm(a: { startCm: number; endCm: number }, b: { startCm: number; endCm: number }) {
  if (intervalsOverlap(a.startCm, a.endCm, b.startCm, b.endCm)) return 0;
  return Math.max(b.startCm - a.endCm, a.startCm - b.endCm, 0);
}

function overlapsWheelArch(centerCm: number, widthCm: number) {
  const itemInterval = interval(centerCm, widthCm);
  return wheelArchIntervals.some((arch) => intervalsOverlap(itemInterval.startCm, itemInterval.endCm, arch.startCm, arch.endCm));
}

function occupiedSides(item: EquipmentPlacement, definition: EquipmentPlacementDefinition, side: EquipmentSide) {
  return definition.placementType === "cross" || item.placementKey === "trailer-end" ? allSides : [side];
}

export function findConfigurationCollision(
  state: EquipmentConfigurationState,
  item: EquipmentPlacement,
  requestedCenterCm = item.centerCm,
  requestedSide = item.side,
) {
  if (item.automaticAccessory) return null;
  const definition = equipmentPlacementDefinitions[item.productId];
  const centerCm = item.placementKey === "trailer-end"
    ? requestedCenterCm
    : clampEquipmentCenter(item.productId, requestedCenterCm);
  const itemInterval = interval(centerCm, collisionWidthCm(item, definition));
  const requestedSides = occupiedSides(item, definition, requestedSide);

  if (requestedSide === "closed-wall" && (item.productId === "wall-cabinet" || item.productId === "extractor-hood")) {
    const blockingProduct = item.productId === "wall-cabinet" ? "extractor-hood" : "wall-cabinet";
    const blockedBy = state.items.find((other) => {
      if (other.id === item.id || other.productId !== blockingProduct || other.side !== "closed-wall") return false;
      const otherDefinition = equipmentPlacementDefinitions[other.productId];
      const otherInterval = interval(other.centerCm, collisionWidthCm(other, otherDefinition));
      return intervalsOverlap(itemInterval.startCm, itemInterval.endCm, otherInterval.startCm, otherInterval.endCm);
    });
    if (blockedBy) return "hood-cabinet";
  }

  if (definition.avoidsWheelArch && overlapsWheelArch(centerCm, definition.widthCm)) return "wheel-arch";

  if (requestedSides.includes(fixedGasCabinet.side)
    && channelsOverlap(definition.collisionChannels, fixedGasCabinet.collisionChannels)
    && !definition.canStandOnGasCabinet
    && !(definition.canBridgeGasCabinet || (definition.canBridgeGasCabinetAtTrailerEnd && item.placementKey === "trailer-end"))
    && intervalsOverlap(itemInterval.startCm, itemInterval.endCm, fixedGasCabinet.startCm, fixedGasCabinet.endCm)) {
    return "fixed-gas-cabinet";
  }

  const sinkDistance = definition.minDistanceToSinkCm;
  if (sinkDistance !== undefined) {
    const tooClose = state.items.some((other) => {
      if (other.id === item.id || other.automaticAccessory || other.side !== requestedSide) return false;
      if (other.productId !== "double-sink" && other.productId !== "hygiene-area") return false;
      const otherDefinition = equipmentPlacementDefinitions[other.productId];
      return intervalDistanceCm(itemInterval, interval(other.centerCm, other.widthCm ?? otherDefinition.widthCm)) < sinkDistance;
    });
    if (tooClose) return "sink-clearance";
  }

  return state.items.find((other) => {
    if (other.id === item.id || other.automaticAccessory) return false;
    const otherDefinition = equipmentPlacementDefinitions[other.productId];
    const otherSides = occupiedSides(other, otherDefinition, other.side);
    if (!requestedSides.some((side) => otherSides.includes(side))) return false;
    if (!channelsOverlap(definition.collisionChannels, otherDefinition.collisionChannels)) return false;
    if (otherDefinition.minDistanceToSinkCm !== undefined
      && (item.productId === "double-sink" || item.productId === "hygiene-area")
      && intervalDistanceCm(itemInterval, interval(other.centerCm, other.widthCm ?? otherDefinition.widthCm)) < otherDefinition.minDistanceToSinkCm) {
      return true;
    }
    const otherInterval = interval(other.centerCm, collisionWidthCm(other, otherDefinition));
    return intervalsOverlap(itemInterval.startCm, itemInterval.endCm, otherInterval.startCm, otherInterval.endCm);
  })?.id ?? null;
}

function candidateCenters(productId: ConfigurableProductId, side: EquipmentSide) {
  const definition = equipmentPlacementDefinitions[productId];
  const values = [definition.defaultCenterCm[side]];
  for (let distance = 1; distance <= 360; distance += 0.5) {
    values.push(definition.defaultCenterCm[side] - distance, definition.defaultCenterCm[side] + distance);
  }
  return values;
}

export function findFreeEquipmentCenter(
  state: EquipmentConfigurationState,
  productId: ConfigurableProductId,
  side: EquipmentSide,
) {
  const definition = equipmentPlacementDefinitions[productId];
  if (!definition.allowedSides.includes(side)) return null;
  const item: EquipmentPlacement = { id: "candidate", productId, side, centerCm: definition.defaultCenterCm[side] };
  for (const candidate of candidateCenters(productId, side)) {
    if (candidate < definition.minCenterCm || candidate > definition.maxCenterCm) continue;
    if (!findConfigurationCollision(state, item, candidate, side)) return clampEquipmentCenter(productId, candidate);
  }
  return null;
}

export function addEquipment(
  state: EquipmentConfigurationState,
  productId: ConfigurableProductId,
  preferredSide?: EquipmentSide,
) {
  const definition = equipmentPlacementDefinitions[productId];
  if (definition.maxInstances !== undefined
    && state.items.filter((item) => item.productId === productId).length >= definition.maxInstances) {
    return { state, item: null, collisionWith: "no-space" };
  }

  if (definition.placementType === "corner") {
    const defaultCorner = definition.defaultCorner;
    const corners = definition.allowedCorners ?? [];
    const orderedCorners = defaultCorner
      ? [defaultCorner, ...corners.filter((corner) => corner !== defaultCorner)]
      : [...corners];
    for (const corner of orderedCorners) {
      const anchor = definition.cornerPlacements?.[corner];
      if (!anchor) continue;
      const item: EquipmentPlacement = {
        id: makeId(productId),
        productId,
        side: anchor.side,
        centerCm: anchor.centerCm,
        placementKey: corner,
      };
      if (!findConfigurationCollision(state, item)) {
        return { state: synchronizeAutomaticAccessories({ items: [...state.items, item] }), item, collisionWith: null };
      }
    }
    return { state, item: null, collisionWith: "no-space" };
  }

  const anchoredPlacement = definition.placementType === "cross"
    ? definition.crossPlacement
    : definition.placementType === "fixed"
      ? definition.fixedPlacement
      : null;
  if (anchoredPlacement) {
    const item: EquipmentPlacement = {
      id: makeId(productId),
      productId,
      side: anchoredPlacement.side,
      centerCm: anchoredPlacement.centerCm,
      placementKey: anchoredPlacement.id,
    };
    if (findConfigurationCollision(state, item)) return { state, item: null, collisionWith: "no-space" };
    return { state: synchronizeAutomaticAccessories({ items: [...state.items, item] }), item, collisionWith: null };
  }

  const sides = preferredSide && definition.allowedSides.includes(preferredSide)
    ? [preferredSide, ...definition.allowedSides.filter((side) => side !== preferredSide)]
    : [...definition.allowedSides];

  for (const side of sides) {
    const centerCm = findFreeEquipmentCenter(state, productId, side);
    if (centerCm === null) continue;
    const item: EquipmentPlacement = { id: makeId(productId), productId, side, centerCm };
    return { state: synchronizeAutomaticAccessories({ items: [...state.items, item] }), item, collisionWith: null };
  }

  return { state, item: null, collisionWith: "no-space" };
}

export function moveEquipment(
  state: EquipmentConfigurationState,
  id: string,
  requestedCenterCm: number,
) {
  const item = state.items.find((entry) => entry.id === id);
  if (!item) return { state, collisionWith: "missing" };
  if (item.automaticAccessory) return { state, collisionWith: "position-locked" };
  if (item.placementKey === "trailer-end" || equipmentPlacementDefinitions[item.productId].placementType !== "side") {
    return { state, collisionWith: "position-locked" };
  }
  const centerCm = clampEquipmentCenter(item.productId, requestedCenterCm);
  const collisionWith = findConfigurationCollision(state, item, centerCm, item.side);
  if (collisionWith) return { state, collisionWith };
  return {
    state: synchronizeAutomaticAccessories({ items: state.items.map((entry) => entry.id === id ? { ...entry, centerCm } : entry) }),
    collisionWith: null,
  };
}

export function moveEquipmentSide(state: EquipmentConfigurationState, id: string, side: EquipmentSide) {
  const item = state.items.find((entry) => entry.id === id);
  if (!item) return { state, collisionWith: "missing" };
  if (item.automaticAccessory) return { state, collisionWith: "side-not-allowed" };
  const definition = equipmentPlacementDefinitions[item.productId];
  if (definition.placementType !== "side") return { state, collisionWith: "side-not-allowed" };
  if (!definition.allowedSides.includes(side)) return { state, collisionWith: "side-not-allowed" };
  const centerCm = findFreeEquipmentCenter(state, item.productId, side);
  if (centerCm === null) return { state, collisionWith: "no-space" };
  return {
    state: synchronizeAutomaticAccessories({ items: state.items.map((entry) => entry.id === id ? { ...entry, side, centerCm, placementKey: undefined } : entry) }),
    collisionWith: null,
  };
}

export function moveEquipmentToCrossPlacement(state: EquipmentConfigurationState, id: string) {
  const item = state.items.find((entry) => entry.id === id);
  if (!item) return { state, collisionWith: "missing" };
  const definition = equipmentPlacementDefinitions[item.productId];
  const crossPlacement = definition.crossPlacement;
  if (!crossPlacement) return { state, collisionWith: "side-not-allowed" };
  const candidate: EquipmentPlacement = {
    ...item,
    side: crossPlacement.side,
    centerCm: crossPlacement.centerCm,
    placementKey: crossPlacement.id,
  };
  const collisionWith = findConfigurationCollision(state, candidate, candidate.centerCm, candidate.side);
  if (collisionWith) return { state, collisionWith };
  return {
    state: synchronizeAutomaticAccessories({ items: state.items.map((entry) => entry.id === id ? candidate : entry) }),
    collisionWith: null,
  };
}

export function moveEquipmentCorner(
  state: EquipmentConfigurationState,
  id: string,
  corner: EquipmentCorner,
) {
  const item = state.items.find((entry) => entry.id === id);
  if (!item) return { state, collisionWith: "missing" };
  if (item.automaticAccessory) return { state, collisionWith: "corner-not-allowed" };
  const definition = equipmentPlacementDefinitions[item.productId];
  if (definition.placementType !== "corner" || !definition.allowedCorners?.includes(corner)) {
    return { state, collisionWith: "corner-not-allowed" };
  }
  const anchor = definition.cornerPlacements?.[corner];
  if (!anchor) return { state, collisionWith: "corner-not-allowed" };
  const candidate: EquipmentPlacement = {
    ...item,
    side: anchor.side,
    centerCm: anchor.centerCm,
    placementKey: corner,
  };
  const collisionWith = findConfigurationCollision(state, candidate, anchor.centerCm, anchor.side);
  if (collisionWith) return { state, collisionWith };
  return {
    state: synchronizeAutomaticAccessories({ items: state.items.map((entry) => entry.id === id ? candidate : entry) }),
    collisionWith: null,
  };
}

export function removeEquipment(state: EquipmentConfigurationState, id: string) {
  const item = state.items.find((entry) => entry.id === id);
  if (item?.automaticAccessory) return state;
  return synchronizeAutomaticAccessories({ items: state.items.filter((entry) => entry.id !== id) });
}

export function getEquipmentInterval(item: EquipmentPlacement) {
  const definition = equipmentPlacementDefinitions[item.productId];
  return interval(item.centerCm, collisionWidthCm(item, definition));
}

export function getCountertopCutoutInterval(item: EquipmentPlacement) {
  const definition = equipmentPlacementDefinitions[item.productId];
  return interval(item.centerCm, definition.countertopCutoutWidthCm ?? definition.widthCm);
}
