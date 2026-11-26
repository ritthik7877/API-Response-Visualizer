import { Clock3, Database, Globe2 } from 'lucide-react'

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`
  return `${(bytes / 1024).toFixed(1)} KB`
}

function RequestInfo({ info }) {
  return (
    <div className="request-info" aria-label="Request details">
      <div><Globe2 size={14} /><span className="request-info-label">STATUS</span><strong className={info.status < 400 ? 'status-success' : 'status-failure'}>{info.status}</strong></div>
      <div><Clock3 size={14} /><span className="request-info-label">TIME</span><strong>{info.duration} ms</strong></div>
      <div><Database size={14} /><span className="request-info-label">SIZE</span><strong>{formatBytes(info.size)}</strong></div>
      <details className="response-headers"><summary>{Object.keys(info.headers).length} headers</summary><pre>{JSON.stringify(info.headers, null, 2)}</pre></details>
    </div>
  )
}

export default RequestInfo
