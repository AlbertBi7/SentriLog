import { useMemo, useState } from 'react'
import { SEVERITIES } from '../data/demo'
import { formatTime, getRiskScore } from '../lib/scoring'
import type { Alert, Severity } from '../types'
import MaskedText from '../components/MaskedText'

interface DashboardPageProps {
  alerts: Alert[]
  selectedId: number
  mitigatedIds: Set<number>
  onSelectAlert: (alert: Alert) => void
}

const severityColors: Record<Severity, string> = {
  Critical: 'var(--crit)',
  High: 'var(--high)',
  Medium: 'var(--med)',
  Low: 'var(--low)',
}

const activityGroups = [
  {
    name: 'Failed authentication',
    test: (alert: Alert) => /failed.*(login|ssh|password)|brute.force/i.test(alert.msg),
  },
  {
    name: 'Suspicious HTTP requests',
    test: (alert: Alert) => /requests to|401 responses|distinct paths|HTTP method|query string/i.test(alert.msg),
  },
  {
    name: 'Unusual login / account activity',
    test: (alert: Alert) => /login success|new device|password change|sudo used/i.test(alert.msg),
  },
  {
    name: 'Request metadata anomalies',
    test: (alert: Alert) => /user agent/i.test(alert.msg),
  },
]

export default function DashboardPage({
  alerts,
  selectedId,
  mitigatedIds,
  onSelectAlert,
}: DashboardPageProps) {
  const [query, setQuery] = useState('')
  const [severity, setSeverity] = useState<Severity | ''>('')
  const [severityTile, setSeverityTile] = useState<Severity | ''>('')
  const [source, setSource] = useState('')
  const [timeLimit, setTimeLimit] = useState(999)

  const counts = useMemo(() => {
    const result: Record<Severity, number> = { Critical: 0, High: 0, Medium: 0, Low: 0 }
    alerts.forEach((alert) => { result[alert.sev] += 1 })
    return result
  }, [alerts])

  const filteredAlerts = useMemo(() => {
    const search = query.toLowerCase()
    const selectedSeverity = severityTile || severity
    return alerts.filter((alert) => (
      (!search || `${alert.msg} ${alert.ip} ${alert.src}`.toLowerCase().includes(search))
      && (!selectedSeverity || alert.sev === selectedSeverity)
      && (!source || alert.src === source)
      && alert.min <= timeLimit
    ))
  }, [alerts, query, severity, severityTile, source, timeLimit])

  const total = alerts.length
  const radius = 62
  const circumference = 2 * Math.PI * radius

  return (
    <div className="bento">
      <section className="card t-post" aria-label="Alert distribution">
        <div className="lab">Alert distribution</div>
        <div className="dist-wrap">
          <svg viewBox="0 0 184 184" role="img" aria-label="Alert severity distribution donut chart">
            {SEVERITIES.map((item, index) => {
              const length = total ? circumference * counts[item] / total : 0
              const offset = SEVERITIES
                .slice(0, index)
                .reduce((sum, severityName) => sum + circumference * counts[severityName] / (total || 1), 0)
              return (
                <circle
                  key={item}
                  cx="92"
                  cy="91"
                  r={radius}
                  fill="none"
                  stroke={severityColors[item]}
                  strokeWidth="17"
                  strokeDasharray={`${length} ${circumference - length}`}
                  strokeDashoffset={-offset}
                  transform="rotate(-90 92 91)"
                />
              )
            })}
            <text x="92" y="87" textAnchor="middle" fontSize="27" fontWeight="700" fill="var(--tx)">{total}</text>
            <text x="92" y="108" textAnchor="middle" fontSize="10" fill="var(--mu)">TOTAL ALERTS</text>
          </svg>
          <div className="dist-legend">
            {SEVERITIES.map((item) => (
              <div className="dist-row" key={item}>
                <span><i style={{ background: severityColors[item] }} />{item}</span>
                <b>{counts[item]}</b>
              </div>
            ))}
          </div>
        </div>
        <p className="dist-note">Current alert count by severity</p>
      </section>

      <div className="sevs">
        {SEVERITIES.map((item) => (
          <button
            className={`sv ${item} ${severityTile === item ? 'on' : ''}`}
            data-s={item}
            key={item}
            type="button"
            aria-pressed={severityTile === item}
            onClick={() => {
              setSeverityTile(severityTile === item ? '' : item)
              setSeverity('')
            }}
          >
            <span className="sv-label">{item}</span>
            <b>{counts[item]}</b>
            <small>Detected alerts</small>
            <div className="shr"><i style={{ width: `${total ? counts[item] / total * 100 : 0}%` }} /></div>
          </button>
        ))}
      </div>

      <section className="card t-trend">
        <div className="tool" style={{ margin: '0 0 8px' }}>
          <h3 style={{ margin: 0 }}>Detection activity breakdown</h3>
          <span className="lab">Alert count by detected activity</span>
        </div>
        <svg viewBox="0 0 780 258" role="img" aria-label="Horizontal bar chart showing alert counts by detected activity category">
          {activityGroups.map((group, index) => {
            const value = alerts.filter(group.test).length
            const maxValue = Math.max(1, ...activityGroups.map((item) => alerts.filter(item.test).length))
            const left = 206
            const width = 514 * value / maxValue
            const y = 38 + index * 48
            return (
              <g key={group.name}>
                <text x={left - 12} y={y + 15} textAnchor="end" fontSize="12" fill="var(--mu)">{group.name}</text>
                <rect x={left} y={y} width="514" height="19" rx="5" fill="var(--line)" />
                <rect x={left} y={y} width={width} height="19" rx="5" fill="var(--ac)" />
                <text x={left + width + 9} y={y + 15} fontSize="12" fontWeight="700" fill="var(--tx)">{value}</text>
              </g>
            )
          })}
        </svg>
        <p className="text-[11px] text-[var(--mu)]">
          Categories are assigned from demo alert descriptions; connect them to detector labels in the live pipeline.
        </p>
      </section>

      <section className="card t-feed">
        <div className="tool">
          <h3 style={{ margin: '0 12px 0 0' }}>Live alert feed</h3>
          <input
            type="search"
            value={query}
            placeholder="Search alerts by keyword"
            aria-label="Search alerts"
            onChange={(event) => setQuery(event.target.value)}
          />
          <select
            aria-label="Severity"
            value={severity}
            onChange={(event) => {
              setSeverity(event.target.value as Severity | '')
              setSeverityTile('')
            }}
          >
            <option value="">All severities</option>
            {SEVERITIES.map((item) => <option key={item}>{item}</option>)}
          </select>
          <select aria-label="Source" value={source} onChange={(event) => setSource(event.target.value)}>
            <option value="">All sources</option>
            <option>Access.log</option>
            <option>auth.log</option>
          </select>
          <select aria-label="Time" value={timeLimit} onChange={(event) => setTimeLimit(Number(event.target.value))}>
            <option value={999}>Any time</option>
            <option value={5}>Last 5 min</option>
            <option value={15}>Last 15 min</option>
          </select>
          <span className="lab">{`Showing ${filteredAlerts.length} of ${alerts.length}`}</span>
        </div>
        <div className="fr h">
          <span>Time</span><span>Severity</span><span>Alert description</span><span>Source</span><span>Origin</span><span>Risk</span><span>Status</span>
        </div>
        <div className="fl">
          {filteredAlerts.length ? filteredAlerts.map((alert) => (
            <button
              className={`fr ${alert.sev} ${selectedId === alert.id ? 'on' : ''}`}
              data-id={alert.id}
              key={alert.id}
              type="button"
              onClick={() => onSelectAlert(alert)}
            >
              <span className="mono time-cell">{formatTime(alert.min)}</span>
              <span className={`sev ${alert.sev}`}>{alert.sev}</span>
              <span className="m"><MaskedText text={alert.msg} /></span>
              <span className="source-cell">{alert.src}</span>
              <span><MaskedText text={alert.ip} /></span>
              <b className="risk-cell">{(getRiskScore(alert) * 100).toFixed(0)}</b>
              <span className="status-cell">{mitigatedIds.has(alert.id) ? 'Mitigated' : 'Open'}</span>
            </button>
          )) : (
            <p className="text-[var(--mu)] p-3">No alerts match these filters. Clear a filter to see more.</p>
          )}
        </div>
      </section>
    </div>
  )
}
