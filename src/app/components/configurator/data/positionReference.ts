import { trailerConfiguration } from "./defaultConfiguration";

// Reversing the longitudinal coordinate is the same operation in both directions.
export function doorSideCoordinateCm(valueCm: number) {
  return trailerConfiguration.planReference.interiorLengthCm - valueCm;
}
