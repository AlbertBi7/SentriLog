import { useMemo, useState, type CSSProperties } from 'react'
import { INITIAL_LOGS } from '../data/demo'
import { formatTime, getRiskScore } from '../lib/scoring'
import type { Alert, LogEntry } from '../types'
import MaskedText from '../components/MaskedText'

interface InvestigationPageProps {
  alerts: Alert[]
  selectedAlert: Alert
  onSelectAlert: (alert: Alert) => void
  onNavigate: (page: 2) => void
}

export default function InvestigationPage({
  alerts,
  selectedAlert,
  onSelectAlert,
  onNavigate,
}: InvestigationPageProps) {
  const [suspiciousOnly, setSuspiciousOnly] = useState(false)
  const [selectedLogIndex, setSelectedLogIndex] = useState<number | null>(null)
  const [logs] = useState<LogEntry[]>(INITIAL_LOGS)

  const visibleLogs = useMemo(
    () => logs
      .map((log, index) => ({ log, index }))
      .filter(({ log }) => !suspiciousOnly || Boolean(log.a)),
    [logs, suspiciousOnly],
  )
  const matchingIndex = logs.findIndex((log) => log.a === selectedAlert.id)
  const activeLogIndex = selectedLogIndex ?? (matchingIndex >= 0 ? matchingIndex : 0)
  const selectedLog = visibleLogs.find(({ index }) => index === activeLogIndex)?.log ?? visibleLogs[0]?.log
  const logAlert = selectedLog?.a
    ? alerts.find((alert) => alert.id === selectedLog.a)
    : undefined

  return (
    <div className="tri">
      <aside className="card">
        <h3>Log sources</h3>
        {[
          ['auth.log', '21 ev/s'],
          ['Access.log', '38 ev/s'],
        ].map(([name, rate]) => (
          <div className="src" key={name}>
            <i className="dot" />
            <div><b>{name}</b><small>online · {rate}</small></div>
          </div>
        ))}
        <div className="fb">
          <button className={!suspiciousOnly ? 'on' : ''} type="button" onClick={() => setSuspiciousOnly(false)}>All</button>
          <button className={suspiciousOnly ? 'on' : ''} type="button" onClick={() => setSuspiciousOnly(true)}>Suspicious</button>
        </div>
        <div className="lab" style={{ margin: '14px 0 6px' }}>PII masking</div>
        <div className="text-[13px] text-[var(--mu)]">
          IP address → <span className="tok">[IP_n]</span> <b className="float-right">214</b><br />
          Email → <span className="tok">[EMAIL_n]</span> <b className="float-right">37</b><br />
          UUID → <span className="tok">[UUID_n]</span> <b className="float-right">58</b>
        </div>
        <p className="mt-3 text-[12px] text-[var(--mu)]">Masking runs in memory before any log line is scored.</p>
      </aside>

      <section className="card">
        <div className="tool justify-between">
          <h3 style={{ margin: 0 }}>Live log stream</h3>
          <span className="lab"><span className="dot" /> demo stream · PII masked</span>
        </div>
        <div className="ll">
          {visibleLogs.map(({ log, index }) => {
            const linkedAlert = log.a ? alerts.find((alert) => alert.id === log.a) : undefined
            return (
              <button
                className={`lr ${activeLogIndex === index ? 'on' : ''}`}
                data-i={index}
                key={`${log.m}-${log.s}-${log.x}-${index}`}
                type="button"
                onClick={() => {
                  setSelectedLogIndex(index)
                  if (linkedAlert) onSelectAlert(linkedAlert)
                }}
              >
                <span className="t mono">{formatTime(log.m)}</span>
                <i className={`dot ${log.a ? 'sus' : ''}`} title={log.a ? 'Suspicious' : 'Normal'} />
                <span className="s">{log.s}</span>
                <span className="mono text-[12px]"><MaskedText text={log.x} /></span>
                <span>
                  {linkedAlert && (
                    <b style={{ color: `var(--${linkedAlert.sev === 'Medium' ? 'med' : linkedAlert.sev.toLowerCase()})` }}>
                      {getRiskScore(linkedAlert).toFixed(2)}
                    </b>
                  )}
                </span>
              </button>
            )
          })}
        </div>
      </section>

      <aside className="card">
        {!selectedLog || !logAlert ? (
          <>
            <h3>Detection status</h3>
            <span className="sev Low" style={{ '--s': 'var(--ok)' } as CSSProperties}>Normal</span>
            <p className="text-[var(--mu)]">
              This line matches a known log template and normal event rate, so no alert was raised.
              Select a row with an orange dot to inspect its score.
            </p>
            <ScoreBar label="Anomaly (statistical)" score={0.12} />
            <ScoreBar label="Novelty (structural)" score={0.08} />
          </>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <h3 style={{ margin: 0 }}>Detection result</h3>
              <span className={`sev ${logAlert.sev}`}>Suspicious</span>
            </div>
            <div className="lab mt-3">Final risk score</div>
            <div className="big text-[44px]" style={{ color: `var(--${logAlert.sev.toLowerCase() === 'medium' ? 'med' : logAlert.sev.toLowerCase()})` }}>
              {getRiskScore(logAlert).toFixed(2)}
            </div>
            <div className="lab">Severity classification</div>
            <div className="lad">
              {(['Low', 'Medium', 'High', 'Critical'] as const).map((severity) => (
                <i className={`${severity} ${severity === logAlert.sev ? 'on' : ''}`} key={severity}>{severity}</i>
              ))}
            </div>
            <h3 className="mt-4">Score fusion</h3>
            <ScoreBar label="Anomaly score · statistical engine" score={logAlert.st} />
            <ScoreBar label="Structural novelty · log template" score={logAlert.tp} />
            <div className="acts mt-3">
              <button className="btn pri" type="button" onClick={() => onNavigate(2)}>Explain with AI ›</button>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}

function ScoreBar({ label, score }: { label: string; score: number }) {
  return (
    <div className="gm">
      <div><span>{label}</span><b>{score.toFixed(2)}</b></div>
      <div className="gt"><i style={{ width: `${score * 100}%` }} /></div>
    </div>
  )
}
