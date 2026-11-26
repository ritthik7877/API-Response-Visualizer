import { useMemo, useState } from 'react'
import { FixedSizeList } from 'react-window'
import { ArrowDown, ArrowUp, ChevronDown, ChevronLeft, ChevronRight, Columns3, Search, X } from 'lucide-react'

const PAGE_SIZE = 100
const ROW_HEIGHT = 54

function formatValue(value) {
  if (value === null || value === undefined) return { text: '—', className: 'cell-muted' }
  if (typeof value === 'boolean') return { text: value ? 'true' : 'false', className: value ? 'cell-boolean-true' : 'cell-boolean-false' }
  if (typeof value === 'number') return { text: new Intl.NumberFormat(undefined, { maximumFractionDigits: 3 }).format(value), className: 'cell-number' }
  if (typeof value === 'string') {
    const date = /^\d{4}-\d{2}-\d{2}(?:[Tt ][\d:.+-Zz]+)?$/.test(value) ? Date.parse(value) : NaN
    if (!Number.isNaN(date)) return { text: new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', ...(value.includes(':') ? { timeStyle: 'short' } : {}) }).format(date), className: 'cell-date' }
    return { text: value, className: 'cell-text' }
  }
  return null
}

function CellValue({ value }) {
  const [open, setOpen] = useState(false)
  const formatted = formatValue(value)
  if (formatted) return <span className={`cell-value ${formatted.className}`} title={formatted.text}>{formatted.text}</span>
  return (
    <details className="nested-cell" open={open} onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary aria-label={`Expand ${Array.isArray(value) ? 'array' : 'object'} value`}>
        <span className="nested-chip">{Array.isArray(value) ? `Array · ${value.length}` : `Object · ${Object.keys(value).length}`}<ChevronDown size={11} /></span>
      </summary>
      <pre className="nested-popover">{JSON.stringify(value, null, 2)}</pre>
    </details>
  )
}

function TableView({ rows }) {
  const records = useMemo(
    () => Array.isArray(rows) ? rows.filter((row) => row !== null && typeof row === 'object' && !Array.isArray(row)) : [],
    [rows],
  )
  const columns = useMemo(() => [...new Set(records.flatMap((row) => Object.keys(row)))], [records])
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState({ key: '', direction: 'asc' })
  const [page, setPage] = useState(0)
  const [visibleColumns, setVisibleColumns] = useState(null)
  const [columnsOpen, setColumnsOpen] = useState(false)

  const visible = visibleColumns || columns
  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    const result = normalized
      ? records.filter((row) => visible.some((key) => {
          const value = row[key]
          return String(typeof value === 'object' && value !== null ? JSON.stringify(value) : value ?? '').toLowerCase().includes(normalized)
        }))
      : records
    if (sort.key) {
      result.sort((left, right) => {
        const a = left[sort.key]
        const b = right[sort.key]
        const compared = typeof a === 'number' && typeof b === 'number'
          ? a - b
          : String(a ?? '').localeCompare(String(b ?? ''), undefined, { numeric: true, sensitivity: 'base' })
        return sort.direction === 'asc' ? compared : -compared
      })
    }
    return result
  }, [records, query, sort, visible])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount - 1)
  const pageRows = filtered.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE)
  const toggleColumn = (key) => {
    const next = new Set(visible)
    if (next.has(key)) {
      if (next.size === 1) return
      next.delete(key)
    } else next.add(key)
    setVisibleColumns(columns.filter((column) => next.has(column)))
  }

  const rowData = { rows: pageRows, columns: visible }
  const Row = ({ index, style, data }) => (
    <div className="table-grid-row" style={style} role="row">
      {data.columns.map((column) => <div className="table-cell" role="cell" key={column}><CellValue value={data.rows[index]?.[column]} /></div>)}
    </div>
  )

  if (!records.length) return <div className="empty-table">This response has no object records to display in a table.</div>

  return (
    <div className="table-view">
      <div className="table-toolbar">
        <label className="table-search">
          <Search size={15} /><input type="search" value={query} placeholder="Search records…" onChange={(event) => { setQuery(event.target.value); setPage(0) }} aria-label="Search records" />
          {query && <button type="button" aria-label="Clear search" onClick={() => setQuery('')}><X size={14} /></button>}
        </label>
        <div className="column-control">
          <button className="column-toggle" type="button" onClick={() => setColumnsOpen(!columnsOpen)} aria-expanded={columnsOpen}><Columns3 size={15} /> Columns <ChevronDown size={13} /></button>
          {columnsOpen && <div className="column-menu" role="group" aria-label="Show or hide columns">
            <div className="column-menu-heading">VISIBLE COLUMNS <button type="button" onClick={() => setColumnsOpen(false)} aria-label="Close column menu"><X size={13} /></button></div>
            {columns.map((column) => <label key={column}><input type="checkbox" checked={visible.includes(column)} onChange={() => toggleColumn(column)} />{column}</label>)}
          </div>}
        </div>
      </div>
      <div className="table-scroll">
        <div className="table-grid" style={{ '--column-count': Math.max(1, visible.length) }} role="table" aria-label="JSON records">
          <div className="table-grid-header" role="row">
            {visible.map((column) => <button className="table-header-cell" type="button" role="columnheader" key={column} onClick={() => { setSort({ key: column, direction: sort.key === column && sort.direction === 'asc' ? 'desc' : 'asc' }); setPage(0) }}>
              <span>{column}</span>{sort.key === column ? sort.direction === 'asc' ? <ArrowUp size={13} /> : <ArrowDown size={13} /> : <span className="sort-hint">↕</span>}
            </button>)}
          </div>
          <FixedSizeList
            height={Math.min(ROW_HEIGHT * Math.max(pageRows.length, 1), 432)}
            itemCount={pageRows.length}
            itemSize={ROW_HEIGHT}
            width="100%"
            itemData={rowData}
          >
            {Row}
          </FixedSizeList>
        </div>
      </div>
      <div className="table-footer">
        <span>{filtered.length ? <>{(currentPage * PAGE_SIZE) + 1}–{Math.min((currentPage + 1) * PAGE_SIZE, filtered.length)} <span className="footer-of">of</span> {filtered.length} records</> : 'No matching records'}</span>
        <div className="pagination">
          <button type="button" aria-label="Previous page" disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)}><ChevronLeft size={16} /></button>
          <span>{currentPage + 1} <span className="footer-of">/</span> {pageCount}</span>
          <button type="button" aria-label="Next page" disabled={currentPage + 1 >= pageCount} onClick={() => setPage(currentPage + 1)}><ChevronRight size={16} /></button>
        </div>
      </div>
    </div>
  )
}

export default TableView
