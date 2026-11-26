import { findDateFields } from './detectDates.js'

const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)

function inspectValues(value, state, depth = 0) {
  if (depth > 8 || value === null) return
  if (Array.isArray(value)) {
    state.hasArray = true
    for (const item of value.slice(0, 30)) {
      if (item === null) state.hasNull = true
      inspectValues(item, state, depth + 1)
    }
    return
  }
  if (isRecord(value)) {
    const entries = Object.entries(value)
    if (depth > 0) state.hasNestedObject = true
    for (const [key, item] of entries) {
      if (item === null) state.hasNull = true
      if (typeof item === 'number' && Number.isFinite(item)) state.hasNumber = true
      if (typeof item === 'string' && findDateFields([{ [key]: item }]).length) state.hasDate = true
      inspectValues(item, state, depth + 1)
    }
    return
  }
  if (typeof value === 'number' && Number.isFinite(value)) state.hasNumber = true
}

export function detectShape(value) {
  const state = { hasArray: false, hasNestedObject: false, hasNull: false, hasNumber: false, hasDate: false }
  inspectValues(value, state)

  if (Array.isArray(value)) {
    const records = value.filter(isRecord)
    const numericFields = [...new Set(records.flatMap((record) =>
      Object.entries(record).filter(([, item]) => typeof item === 'number' && Number.isFinite(item)).map(([key]) => key),
    ))]
    const dateFields = findDateFields(records)
    const locationFields = records.length > 0 && records.some((record) =>
      ('lat' in record || 'latitude' in record) && ('lng' in record || 'lon' in record || 'longitude' in record),
    )
    const mixed = new Set(value.map((item) => item === null ? 'null' : Array.isArray(item) ? 'array' : typeof item)).size > 1
    const detectedTypes = [`Array · ${value.length} ${value.length === 1 ? 'item' : 'items'}`]
    if (records.length) detectedTypes.push(`Objects · ${records.length}`)
    if (numericFields.length) detectedTypes.push(`Numbers · ${numericFields.length} fields`)
    if (dateFields.length) detectedTypes.push(`Dates · ${dateFields.join(', ')}`)
    if (state.hasNestedObject) detectedTypes.push('Nested objects')
    if (state.hasNull) detectedTypes.push('Nullable values')
    if (mixed) detectedTypes.push('Mixed types')

    let kind = 'raw'
    let recommendedView = 'JSON'
    let summary = value.length ? `${records.length} record${records.length === 1 ? '' : 's'} detected` : 'Empty array'
    if (records.length === value.length && records.length > 0) {
      kind = numericFields.length ? 'chart' : 'table'
      recommendedView = dateFields.length ? 'Time series' : numericFields.length ? 'Chart' : 'Table'
      if (locationFields) {
        recommendedView = 'Map'
        summary = `${records.length} locations detected`
      } else if (dateFields.length) {
        summary = `${dateFields.join(', ')} looks like a date field`
      } else {
        summary = `${records.length} records · ${new Set(records.flatMap(Object.keys)).size} fields`
      }
    } else if (records.length > 0) {
      summary = `${records.length} object${records.length === 1 ? '' : 's'} in a mixed array`
    }
    return { kind, recommendedView, detectedTypes, summary, numericFields, dateFields }
  }

  const detectedTypes = []
  if (isRecord(value)) {
    detectedTypes.push(`Object · ${Object.keys(value).length} fields`)
    if (state.hasNestedObject) detectedTypes.push('Nested objects')
    if (state.hasArray) detectedTypes.push('Arrays')
    if (state.hasNumber) detectedTypes.push('Numbers')
    if (state.hasDate) detectedTypes.push('Dates')
    if (state.hasNull) detectedTypes.push('Nullable values')
    return {
      kind: state.hasNestedObject ? 'tree' : 'raw',
      recommendedView: state.hasNestedObject ? 'Tree' : state.hasDate ? 'Time series' : 'JSON',
      detectedTypes,
      summary: state.hasNestedObject ? 'Nested object structure detected' : 'Single JSON object',
      numericFields: [],
      dateFields: [],
    }
  }

  const typeName = value === null ? 'Null' : Array.isArray(value) ? 'Array' : typeof value
  return {
    kind: 'raw',
    recommendedView: 'JSON',
    detectedTypes: [`${typeName.charAt(0).toUpperCase()}${typeName.slice(1)} value`],
    summary: 'Single JSON value',
    numericFields: [],
    dateFields: [],
  }
}
