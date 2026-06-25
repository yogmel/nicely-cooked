import { describe, expect, it } from 'vitest'
import { convertUnit, formatQuantity, toCanonical } from './convert.ts'

describe('toCanonical', () => {
  it('converts cups to ml', () => {
    const result = toCanonical(1, 'cup')
    expect(result.unit).toBe('ml')
    expect(result.quantity).toBeCloseTo(236.588, 1)
  })

  it('converts kg to g', () => {
    const result = toCanonical(1, 'kg')
    expect(result.unit).toBe('g')
    expect(result.quantity).toBe(1000)
  })

  it('ml stays ml', () => {
    const result = toCanonical(500, 'ml')
    expect(result.unit).toBe('ml')
    expect(result.quantity).toBe(500)
  })

  it('lb converts to g', () => {
    const result = toCanonical(1, 'lb')
    expect(result.unit).toBe('g')
    expect(result.quantity).toBeCloseTo(453.592, 1)
  })
})

describe('convertUnit', () => {
  it('converts tsp to tbsp', () => {
    const result = convertUnit(3, 'tsp', 'tbsp')
    expect(result.ok).toBe(true)
    if (result.ok) expect(result.value.quantity).toBeCloseTo(1, 1)
  })

  it('converts g to kg', () => {
    const result = convertUnit(1000, 'g', 'kg')
    expect(result.ok).toBe(true)
    if (result.ok) expect(result.value.quantity).toBeCloseTo(1, 5)
  })

  it('converts oz to lb', () => {
    const result = convertUnit(16, 'oz', 'lb')
    expect(result.ok).toBe(true)
    if (result.ok) expect(result.value.quantity).toBeCloseTo(1, 2)
  })

  it('returns err for incompatible dimensions (volume to weight)', () => {
    const result = convertUnit(1, 'cup', 'g')
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.error.kind).toBe('IncompatibleUnitsError')
  })

  it('returns err for count to volume', () => {
    const result = convertUnit(1, 'each', 'ml')
    expect(result.ok).toBe(false)
  })

  it('same unit returns same quantity', () => {
    const result = convertUnit(5, 'ml', 'ml')
    expect(result.ok).toBe(true)
    if (result.ok) expect(result.value.quantity).toBe(5)
  })
})

describe('formatQuantity', () => {
  it('formats metric volume in ml', () => {
    const result = formatQuantity(236.588, 'ml', 'metric')
    expect(result).toBe('236.59 ml')
  })

  it('formats imperial weight in oz', () => {
    const result = formatQuantity(100, 'g', 'imperial')
    expect(result).toContain('oz')
  })

  it('formats count units directly', () => {
    const result = formatQuantity(3, 'each', 'metric')
    expect(result).toBe('3 each')
  })
})
