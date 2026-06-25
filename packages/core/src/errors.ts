export class IncompatibleUnitsError extends Error {
  readonly kind = 'IncompatibleUnitsError' as const
  constructor(from: string, to: string) {
    super(`Cannot convert between incompatible dimensions: ${from} → ${to}`)
    this.name = 'IncompatibleUnitsError'
  }
}

export class UnknownUnitError extends Error {
  readonly kind = 'UnknownUnitError' as const
  constructor(unit: string) {
    super(`Unknown unit: ${unit}`)
    this.name = 'UnknownUnitError'
  }
}

export type DomainError = IncompatibleUnitsError | UnknownUnitError
