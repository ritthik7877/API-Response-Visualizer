const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}(?:[Tt ][\d:.+-Zz]+)?$/

export function isDateLike(value) {
  return typeof value === 'string'
    && DATE_PATTERN.test(value)
    && !Number.isNaN(Date.parse(value))
}

export function findDateFields(records) {
  if (!Array.isArray(records)) return []
  const counts = new Map()
  for (const record of records) {
    if (!record || typeof record !== 'object' || Array.isArray(record)) continue
    for (const [key, value] of Object.entries(record)) {
      if (isDateLike(value)) counts.set(key, (counts.get(key) || 0) + 1)
    }
  }
  return [...counts.entries()]
    .filter(([, count]) => count / records.length >= 0.5)
    .map(([key]) => key)
}
