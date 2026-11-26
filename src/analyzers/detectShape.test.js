import { describe, expect, it } from 'vitest'
import { detectShape } from './detectShape.js'

describe('detectShape', () => {
  it('recommends a table for an array of records without numeric values', () => {
    const result = detectShape([{ name: 'Ada' }, { name: 'Lin' }])
    expect(result.kind).toBe('table')
    expect(result.recommendedView).toBe('Table')
    expect(result.detectedTypes).toContain('Objects · 2')
  })

  it('recommends a chart for records with numeric fields', () => {
    const result = detectShape([{ month: 'Jan', sales: 12 }, { month: 'Feb', sales: 18 }])
    expect(result.kind).toBe('chart')
    expect(result.recommendedView).toBe('Chart')
    expect(result.numericFields).toEqual(['sales'])
  })

  it('identifies date fields in record arrays', () => {
    const result = detectShape([{ at: '2026-01-02T10:00:00Z', value: 4 }, { at: '2026-01-03T10:00:00Z', value: 5 }])
    expect(result.recommendedView).toBe('Time series')
    expect(result.dateFields).toEqual(['at'])
  })

  it('reports nested values and mixed types without throwing', () => {
    const nested = detectShape({ profile: { name: 'Ada' }, tags: ['admin'], active: true })
    const mixed = detectShape([{ id: 1 }, null, 'unexpected'])
    expect(nested.kind).toBe('tree')
    expect(nested.detectedTypes).toContain('Nested objects')
    expect(mixed.kind).toBe('raw')
    expect(mixed.detectedTypes).toContain('Mixed types')
    expect(mixed.detectedTypes).toContain('Nullable values')
  })

  it('handles nulls, empty arrays, and empty objects', () => {
    expect(detectShape([]).summary).toBe('Empty array')
    expect(detectShape({}).detectedTypes).toContain('Object · 0 fields')
    expect(detectShape(null).recommendedView).toBe('JSON')
  })
})
