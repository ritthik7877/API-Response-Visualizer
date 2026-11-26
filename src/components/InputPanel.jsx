import { useRef, useState } from 'react'
import { Check, ChevronDown, Clock3, FileJson2, FileUp, Globe2, LoaderCircle, Play, Sparkles } from 'lucide-react'
import { sampleData } from '../data/sampleData.js'
import { useFetchApi } from '../hooks/useFetchApi.js'
import { useLocalHistory } from '../hooks/useLocalHistory.js'

function getJsonError(error, text) {
  const message = error instanceof Error ? error.message : 'The JSON could not be parsed.'
  const position = message.match(/position\s+(\d+)/i)
  const lineColumn = message.match(/line\s+(\d+)\s+column\s+(\d+)/i)
  let line
  let column
  if (lineColumn) {
    const cleanMessage = message.replace(/\s*\(line\s+\d+\s+column\s+\d+\)/i, '')
    return `${cleanMessage} (line ${lineColumn[1]}, column ${lineColumn[2]})`
  } else if (position) {
    const beforeError = text.slice(0, Number(position[1]))
    line = beforeError.split('\n').length
    column = beforeError.length - beforeError.lastIndexOf('\n')
  }
  return line ? `${message} (line ${line}, column ${column})` : message
}

function parseHeaders(rawHeaders) {
  const headers = {}
  for (const line of rawHeaders.split('\n')) {
    if (!line.trim()) continue
    const separator = line.indexOf(':')
    if (separator <= 0) throw new Error(`Invalid header: "${line}". Use the format Name: value.`)
    headers[line.slice(0, separator).trim()] = line.slice(separator + 1).trim()
  }
  return headers
}

function InputPanel({ onData }) {
  const [text, setText] = useState(() => JSON.stringify(sampleData.users.value, null, 2))
  const [error, setError] = useState('')
  const [fetchOpen, setFetchOpen] = useState(false)
  const [url, setUrl] = useState('')
  const [method, setMethod] = useState('GET')
  const [headers, setHeaders] = useState('')
  const [body, setBody] = useState('')
  const [sourceName, setSourceName] = useState('Users list')
  const fileRef = useRef(null)
  const { request, loading } = useFetchApi()
  const { history, addHistory } = useLocalHistory()

  const analyze = (nextText, label = 'Pasted JSON') => {
    setText(nextText)
    setSourceName(label)
    try {
      const payload = JSON.parse(nextText)
      setError('')
      onData(payload)
      addHistory({ text: nextText, label })
    } catch (parseError) {
      setError(getJsonError(parseError, nextText))
    }
  }

  const chooseSample = (sample) => analyze(JSON.stringify(sample.value, null, 2), sample.label)

  const uploadFile = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      analyze(await file.text(), file.name)
    } catch {
      setError('This file could not be read. Please choose another .json file.')
    }
    event.target.value = ''
  }

  const fetchUrl = async (event) => {
    event.preventDefault()
    setError('')
    try {
      if (method === 'POST' && body.trim()) JSON.parse(body)
      const result = await request({
        url: url.trim(),
        method,
        headers: parseHeaders(headers),
        body: method === 'POST' && body.trim() ? body : undefined,
      })
      const formatted = JSON.stringify(result.payload, null, 2)
      setText(formatted)
      setSourceName(url)
      onData(result.payload, result.info)
      addHistory({ text: formatted, label: url })
    } catch (requestError) {
      setError(requestError instanceof SyntaxError
        ? `Request body is not valid JSON: ${getJsonError(requestError, body)}`
        : requestError.message)
    }
  }

  return (
    <div className="input-card">
      <div className="card-heading">
        <div className="card-title-row">
          <span className="card-icon"><FileJson2 size={17} /></span>
          <div><h2>Bring your data</h2><p>Paste a response or load a source</p></div>
        </div>
        <span className="input-step">01 <span>/ 02</span></span>
      </div>

      <div className="samples-heading"><span>TRY A SAMPLE</span><Sparkles size={13} /></div>
      <div className="sample-list">
        {Object.entries(sampleData).map(([key, sample]) => (
          <button className={`sample-chip ${sourceName === sample.label ? 'sample-selected' : ''}`} key={key} type="button" onClick={() => chooseSample(sample)}>
            {sourceName === sample.label && <Check size={12} />}{sample.label}
          </button>
        ))}
      </div>

      <div className="editor-label-row"><label htmlFor="json-input">JSON RESPONSE</label><span>Ctrl + Enter to analyze</span></div>
      <div className={`editor-wrap ${error ? 'editor-error' : ''}`}>
        <div className="editor-gutter" aria-hidden="true">{Array.from({ length: Math.max(8, text.split('\n').length) }, (_, index) => <span key={index}>{index + 1}</span>)}</div>
        <textarea
          id="json-input"
          className="json-editor"
          value={text}
          spellCheck="false"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'json-error' : undefined}
          onChange={(event) => { setText(event.target.value); setError('') }}
          onKeyDown={(event) => {
            if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') analyze(text)
          }}
        />
      </div>
      {error && <div className="error-message" id="json-error" role="alert">{error}</div>}

      <div className="input-actions">
        <button className="upload-button" type="button" onClick={() => fileRef.current?.click()}><FileUp size={15} /> Upload .json</button>
        <input ref={fileRef} className="sr-only" type="file" accept=".json,application/json" onChange={uploadFile} aria-label="Upload a JSON file" />
        <button className="analyze-button" type="button" onClick={() => analyze(text)}><Play size={14} fill="currentColor" /> Analyze response</button>
      </div>

      <div className="divider"><span>OR</span></div>
      <button className={`fetch-toggle ${fetchOpen ? 'fetch-toggle-open' : ''}`} type="button" onClick={() => setFetchOpen(!fetchOpen)} aria-expanded={fetchOpen}>
        <span className="fetch-icon"><Globe2 size={16} /></span><span>Fetch from URL</span><ChevronDown size={16} className="fetch-chevron" />
      </button>
      {fetchOpen && (
        <form className="fetch-form" onSubmit={fetchUrl}>
          <label htmlFor="fetch-url">ENDPOINT URL</label>
          <input id="fetch-url" type="url" required placeholder="https://api.example.com/data" value={url} onChange={(event) => setUrl(event.target.value)} />
          <div className="fetch-method-row">
            <label htmlFor="fetch-method">METHOD</label>
            <select id="fetch-method" value={method} onChange={(event) => setMethod(event.target.value)}><option>GET</option><option>POST</option></select>
          </div>
          <label htmlFor="fetch-headers">HEADERS <span className="label-hint">one per line</span></label>
          <textarea id="fetch-headers" className="fetch-textarea" placeholder={'Accept: application/json\nAuthorization: Bearer …'} value={headers} onChange={(event) => setHeaders(event.target.value)} />
          {method === 'POST' && <><label htmlFor="fetch-body">REQUEST BODY <span className="label-hint">JSON</span></label><textarea id="fetch-body" className="fetch-textarea body-editor" placeholder='{"query":"..."}' value={body} onChange={(event) => setBody(event.target.value)} /></>}
          <button className="fetch-submit" type="submit" disabled={loading}>
            {loading ? <><LoaderCircle size={15} className="spin" /> Fetching…</> : <><Globe2 size={15} /> Fetch response</>}
          </button>
        </form>
      )}

      {history.length > 0 && (
        <div className="history-section">
          <div className="history-heading"><span>RECENT INPUTS</span><Clock3 size={13} /></div>
          {history.slice(0, 3).map((item) => (
            <button type="button" className="history-item" key={item.id} onClick={() => analyze(item.text, item.label)}>
              <span className="history-file"><FileJson2 size={14} /></span><span className="history-name">{item.label || 'JSON input'}</span><span className="history-arrow">↗</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default InputPanel
