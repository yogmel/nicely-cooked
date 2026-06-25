import { IncompatibleUnitsError } from './errors.ts'
import type { Result } from './result.ts'
import { err, ok } from './result.ts'
import {
  type Unit,
  type VolumeUnit,
  type WeightUnit,
  UNIT_DIMENSION,
  TO_BASE,
} from './units.ts'

export const toCanonical = (
  quantity: number,
  unit: VolumeUnit | WeightUnit,
): { quantity: number; unit: 'ml' | 'g' } => {
  const factor = TO_BASE[unit]
  const canonical = UNIT_DIMENSION[unit] === 'volume' ? 'ml' : 'g'
  return { quantity: quantity * factor, unit: canonical }
}

export const convertUnit = (
  quantity: number,
  from: Unit,
  to: Unit,
): Result<{ quantity: number; unit: Unit }, IncompatibleUnitsError> => {
  const fromDim = UNIT_DIMENSION[from]
  const toDim = UNIT_DIMENSION[to]

  if (fromDim !== toDim) {
    return err(new IncompatibleUnitsError(from, to))
  }

  if (fromDim === 'count') {
    // count units are not convertible between each other in a meaningful way
    if (from !== to) {
      return err(new IncompatibleUnitsError(from, to))
    }
    return ok({ quantity, unit: to })
  }

  const fromFactor = TO_BASE[from as VolumeUnit | WeightUnit]
  const toFactor = TO_BASE[to as VolumeUnit | WeightUnit]
  return ok({ quantity: (quantity * fromFactor) / toFactor, unit: to })
}

export type DisplaySystem = 'metric' | 'imperial'

const pickDisplayUnit = (unit: VolumeUnit | WeightUnit, system: DisplaySystem): VolumeUnit | WeightUnit => {
  const dim = UNIT_DIMENSION[unit]
  if (system === 'metric') {
    return dim === 'volume' ? 'ml' : 'g'
  }
  return dim === 'volume' ? 'cup' : 'oz'
}

export const formatQuantity = (
  quantity: number,
  unit: Unit,
  system: DisplaySystem,
): string => {
  const dim = UNIT_DIMENSION[unit]
  if (dim === 'count') {
    return `${roundQuantity(quantity)} ${unit}`
  }

  const displayUnit = pickDisplayUnit(unit as VolumeUnit | WeightUnit, system)
  const converted = convertUnit(quantity, unit, displayUnit)
  if (!converted.ok) return `${roundQuantity(quantity)} ${unit}`

  return `${roundQuantity(converted.value.quantity)} ${converted.value.unit}`
}

const roundQuantity = (n: number): string => {
  if (Number.isInteger(n)) return String(n)
  // Round to at most 2 decimal places and strip trailing zeros
  return parseFloat(n.toFixed(2)).toString()
}
