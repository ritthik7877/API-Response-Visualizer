import { useMemo, useState } from 'react'
import { Braces, Moon, Sun } from 'lucide-react'
import InputPanel from './components/InputPanel.jsx'
import RequestInfo from './components/RequestInfo.jsx'
import TableView from './components/TableView.jsx'
import ViewSwitcher from './components/ViewSwitcher.jsx'
import { detectShape } from './analyzers/detectShape.js'
import { sampleData } from './data/sampleData.js'
import './index.css'

function App() {
  const [payload, setPayload] = useState(sampleData.users.value)
  const [requestInfo, setRequestInfo] = useState(null)
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('response-theme') || 'light'
    } catch {
      return 'light'
    }
  })
  const shape = useMemo(() => detectShape(payload), [payload])
  const isTable = shape.kind === 'table' || shape.kind === 'chart'
  const [activeView, setActiveView] = useState(isTable ? 'table' : 'json')

  const handleData = (nextPayload, nextRequestInfo = null) => {
    setPayload(nextPayload)
    setRequestInfo(nextRequestInfo)
    const nextShape = detectShape(nextPayload)
    setActiveView(nextShape.kind === 'table' || nextShape.kind === 'chart' ? 'table' : 'json')
  }

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light'
    setTheme(nextTheme)
    try {
      localStorage.setItem('response-theme', nextTheme)
    } catch {
      // The visualizer remains usable when storage is disabled.
    }
  }

  return (
    <div className="app-shell" data-theme={theme}>
      <header className="topbar">
        <a className="brand" href="#" aria-label="Response visualizer home">
          <span className="brand-mark"><Braces size={19} strokeWidth={2.2} /></span>
          <span>response<span className="brand-dot">.</span></span>
          <span className="brand-tag">API VISUALIZER</span>
        </a>
        <div className="topbar-right">
          <span className="topbar-caption"><span className="status-dot" /> No backend · your data stays local</span>
          <button className="icon-button theme-toggle" type="button" onClick={toggleTheme} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}>
            {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
          </button>
        </div>
      </header>

      <main className="workspace">
        <div className="page-intro">
          <div>
            <div className="eyebrow"><span className="eyebrow-line" /> YOUR RESPONSE, UNDERSTOOD</div>
            <h1>Make sense of your <span>API data.</span></h1>
            <p>Drop in JSON or fetch an endpoint. We’ll find the shape and make it easy to explore.</p>
          </div>
          <div className="intro-note"><span className="sparkle">✳</span> Fast, private, in your browser</div>
        </div>

        <div className="main-grid">
          <aside className="input-column">
            <InputPanel onData={handleData} />
          </aside>
          <section className="results-column" aria-label="Response visualization">
            <div className="results-heading">
              <div>
                <div className="section-kicker">RESPONSE EXPLORER</div>
                <h2>Explore your data</h2>
              </div>
              <span className="recommended-badge"><span className="recommend-icon">✦</span> Recommended: {shape.recommendedView}</span>
            </div>
            <div className="detected-card">
              <span className="detected-label">DETECTED</span>
              <div className="detected-types">
                {shape.detectedTypes.map((type) => <span className="type-pill" key={type}>{type}</span>)}
              </div>
              <span className="detected-summary">{shape.summary}</span>
            </div>
            {requestInfo && <RequestInfo info={requestInfo} />}
            <ViewSwitcher activeView={activeView} onChange={setActiveView} tableAvailable={isTable} />
            <div className="view-panel">
              {activeView === 'table' && isTable
                ? <TableView rows={payload} />
                : <div className="raw-view">
                    <div className="raw-view-title">
                      <span className="raw-view-icon"><Braces size={16} /></span>
                      <div><strong>JSON response</strong><span>Formatted source data</span></div>
                    </div>
                    <pre className="json-preview">{JSON.stringify(payload, null, 2)}</pre>
                    {shape.kind !== 'table' && shape.kind !== 'chart' && (
                      <p className="fallback-note">This response doesn’t contain a flat list of records yet. You can still inspect the JSON here; nested-object and other views are coming next.</p>
                    )}
                  </div>}
            </div>
          </section>
        </div>
        <footer className="page-footer"><span>Made for curious data.</span><span>Responses are processed on your device <span className="footer-lock">⌑</span></span></footer>
      </main>
    </div>
  )
}

export default App
