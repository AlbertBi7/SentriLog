import type { Alert, PageId } from '../types'
import { formatTime, getRiskScore } from '../lib/scoring'
import MaskedText from './MaskedText'

interface AlertDrawerProps {
  alert: Alert | null
  open: boolean
  mitigated: boolean
  onClose: () => void
  onNavigate: (page: PageId) => void
}

export default function AlertDrawer({ alert, open, mitigated, onClose, onNavigate }: AlertDrawerProps) {
  return (
    <aside className={`drawer ${open && alert ? 'on' : ''}`} aria-label="Alert details">
      {alert && (
        <>
          <div className="flex items-center justify-between">
            <span className="lab">Alert details</span>
            <button className="ib" type="button" aria-label="Close details" onClick={onClose}>✕</button>
          </div>
          <h2 className="sg" style={{ margin: '10px 0 6px', fontSize: 21 }}>ALR-{1040 + alert.id}</h2>
          <span className={`sev ${alert.sev}`}>{alert.sev}</span>
          <p className="text-[15px]"><MaskedText text={alert.msg} /></p>
          <div className="kv">
            <span>Timestamp</span><span className="mono">{formatTime(alert.min)}</span>
            <span>Source</span><span>{alert.src}</span>
            <span>Severity</span><span>{alert.sev}</span>
            <span>Origin</span><span><MaskedText text={alert.ip} /></span>
            <span>Final risk</span><span>{getRiskScore(alert).toFixed(2)}</span>
            <span>Status</span><span>{mitigated ? 'Simulated mitigation' : 'Open'}</span>
          </div>
          <div className="lab">Related log lines</div>
          <pre>{`${formatTime(alert.min + 1)}  ${alert.src}  baseline traffic from ${alert.ip}\n${formatTime(alert.min)}  ${alert.src}  ${alert.msg}\n${formatTime(alert.min)}  detector flagged template T-${20 + alert.id}`}</pre>
          <div className="acts">
            <button className="btn pri" type="button" onClick={() => onNavigate(1)}>Investigate</button>
            <button className="btn" type="button" onClick={() => onNavigate(2)}>AI root cause</button>
            <button className="btn" type="button" onClick={() => onNavigate(3)}>Respond</button>
          </div>
        </>
      )}
    </aside>
  )
}
