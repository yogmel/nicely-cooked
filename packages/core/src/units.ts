import { z } from 'zod'

export const VOLUME_UNITS = [
  'ml', 'l', 'tsp', 'tbsp', 'fl_oz', 'cup', 'pint', 'quart', 'gallon',
] as const

export const WEIGHT_UNITS = [
  'g', 'kg', 'oz', 'lb',
] as const

export const COUNT_UNITS = [
  'each', 'piece', 'slice', 'clove', 'pinch', 'bunch', 'sprig',
] as const

export const ALL_UNITS = [...VOLUME_UNITS, ...WEIGHT_UNITS, ...COUNT_UNITS] as const

export type VolumeUnit = (typeof VOLUME_UNITS)[number]
export type WeightUnit = (typeof WEIGHT_UNITS)[number]
export type CountUnit = (typeof COUNT_UNITS)[number]
export type Unit = (typeof ALL_UNITS)[number]

export const UnitSchema = z.enum(ALL_UNITS)

export type Dimension = 'volume' | 'weight' | 'count'

export const UNIT_DIMENSION: Record<Unit, Dimension> = {
  ml: 'volume', l: 'volume', tsp: 'volume', tbsp: 'volume',
  fl_oz: 'volume', cup: 'volume', pint: 'volume', quart: 'volume', gallon: 'volume',
  g: 'weight', kg: 'weight', oz: 'weight', lb: 'weight',
  each: 'count', piece: 'count', slice: 'count', clove: 'count',
  pinch: 'count', bunch: 'count', sprig: 'count',
}

// Conversion factors to base units (ml for volume, g for weight)
export const TO_BASE: Record<VolumeUnit | WeightUnit, number> = {
  ml: 1, l: 1000, tsp: 4.92892, tbsp: 14.7868, fl_oz: 29.5735,
  cup: 236.588, pint: 473.176, quart: 946.353, gallon: 3785.41,
  g: 1, kg: 1000, oz: 28.3495, lb: 453.592,
}
