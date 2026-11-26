import { Braces, Table2 } from 'lucide-react'

function ViewSwitcher({ activeView, onChange, tableAvailable }) {
  return (
    <div className="view-switcher" role="tablist" aria-label="Response view">
      <button className={`view-tab ${activeView === 'table' ? 'view-tab-active' : ''}`} type="button" role="tab" aria-selected={activeView === 'table'} disabled={!tableAvailable} onClick={() => onChange('table')}>
        <Table2 size={15} /> Table
      </button>
      <button className={`view-tab ${activeView === 'json' ? 'view-tab-active' : ''}`} type="button" role="tab" aria-selected={activeView === 'json'} onClick={() => onChange('json')}>
        <Braces size={15} /> JSON
      </button>
    </div>
  )
}

export default ViewSwitcher
