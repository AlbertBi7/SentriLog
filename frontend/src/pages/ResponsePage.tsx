import { useState, type CSSProperties } from 'react'
import { formatDuration, getRiskScore } from '../lib/scoring'
import type { Alert, ResponseEvent, ResponseStatus, TemporaryBlock } from '../types'
import MaskedText from '../components/MaskedText'

interface ResponsePageProps {
  alert: Alert
  dryRun: boolean
  mitigated: boolean
  blocks: TemporaryBlock[]
  history: ResponseEvent[]
  onDryRunChange: (dryRun: boolean) => void
  onRun: (status: ResponseStatus) => void
}

export default function ResponsePage({
  alert,
  dryRun,
  mitigated,
  blocks,
  history,
  onDryRunChange,
  onRun,
}: ResponsePageProps) {
  const [confirmOpen, setConfirmOpen] = useState(false)
  const highRisk = alert.sev === 'High' || alert.sev === 'Critical'
  const gates = [
    ['Allowlist', 'Not a gateway, loopback or internal host', alert.ip !== '[IP_5]'],
    ['Two-window confirmation', 'Both detection windows flagged this source', highRisk && alert.id !== 2],
    ['Debounce lock', 'No other action running for this source', !mitigated],
    ['Rate limit', '3 of 10 actions used this minute', true],
  ] as const
  const gatesOpen = gates.filter((gate) => gate[2]).length
  const canRun = gatesOpen === gates.length
  const circumference = 2 * Math.PI * 30

  function runDemo() {
    setConfirmOpen(false)
    onRun('Simulated')
  }

  return (
    <>
      <section className="card">
        <div className="flex items-center justify-between gap-2">
          <h3 style={{ margin: 0 }}>Safety gates</h3>
          <span className="lab">{gatesOpen} of 4 open · {canRun ? 'execution available' : 'execution blocked'}</span>
        </div>
        <div className="gates">
          {gates.map(([title, detail, open], index) => (
            <div className={`gate ${open ? '' : 'f'}`} key={title}>
              <div className="ic">{open ? '✓' : '✕'}</div>
              <b>{index + 1}. {title}</b><br />
              <small>{detail}</small>
            </div>
          ))}
        </div>
      </section>

      <div className="rw">
        <section className="card">
          <h3>Proposed mitigation</h3>
          <div className="sg mb-1 text-[24px]">Block <MaskedText text={alert.ip} /> for 30 minutes</div>
          <p className="text-[var(--mu)]"><MaskedText text={alert.msg} /> <span className={`sev ${alert.sev}`}>{alert.sev}</span></p>
          <div className="lab mt-4">Mode</div>
          <div className="seg my-1">
            <button className={dryRun ? 'on' : ''} type="button" aria-pressed={dryRun} onClick={() => onDryRunChange(true)}>Dry-run</button>
            <button className={!dryRun ? 'on live' : ''} type="button" aria-pressed={!dryRun} onClick={() => onDryRunChange(false)}>Live (demo)</button>
          </div>
          <p className="text-[13px] text-[var(--mu)]">
            {dryRun
              ? 'Simulation only. No firewall rule is changed.'
              : 'Demo confirmation only. No firewall integration is connected; no live rule will be created.'}
          </p>
          <div className="xst Simulated">
            {mitigated ? '◌ Simulated · no firewall change made' : `Status: ${canRun ? 'ready, waiting for you' : 'blocked by a failed safety gate'}`}
          </div>
          <button
            className={`btn ${dryRun ? 'pri' : 'dan'}`}
            id="ex"
            style={{ width: '100%', padding: 13, fontSize: 15 }}
            type="button"
            disabled={!canRun}
            onClick={() => dryRun ? runDemo() : setConfirmOpen(true)}
          >
            {dryRun ? 'Run dry-run simulation' : 'Confirm demo simulation'}
          </button>
          <p className="mt-2 text-[12px] text-[var(--mu)]">Risk score: {getRiskScore(alert).toFixed(2)} · All actions are simulated in this prototype.</p>
        </section>

        <section className="card">
          <h3>Temporary blocks</h3>
          <div className="bk">
            {blocks.length ? blocks.map((block, index) => (
              <div className="bc" key={`${block.ip}-${index}`}>
                <svg viewBox="0 0 76 76" width="76" role="img" aria-label={`Block expires in ${formatDuration(block.left)}`}>
                  <circle cx="38" cy="38" r="30" fill="none" stroke="var(--line)" strokeWidth="6" />
                  <circle
                    cx="38"
                    cy="38"
                    r="30"
                    fill="none"
                    stroke="var(--ac)"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={`${circumference * Math.min(1, block.left / 1800)} ${circumference}`}
                    transform="rotate(-90 38 38)"
                  />
                  <text x="38" y="42" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--tx)">{formatDuration(block.left)}</text>
                </svg>
                <div><MaskedText text={block.ip} /></div>
                <small>{block.why}</small>
              </div>
            )) : <p className="text-[var(--mu)]">No active blocks.</p>}
          </div>
        </section>
      </div>

      <section className="card mt-3">
        <h3>Response history</h3>
        <div className="tl">
          {history.map((event, index) => (
            <div className="te" key={`${event.t}-${index}`} style={{ '--c': `var(--${event.r === 'Executed' ? 'ok' : event.r === 'Failed' ? 'crit' : 'ac'})` } as CSSProperties}>
              <b>{event.r}</b> <span className="text-[var(--mu)]">{event.t}</span>
              <div><MaskedText text={event.a} /></div>
            </div>
          ))}
        </div>
      </section>

      <div className={`modal ${confirmOpen ? 'on' : ''}`} role="dialog" aria-modal="true">
        <div className="card">
          <h3>Confirm demo action</h3>
          <p>This prototype will record a simulated action for <MaskedText text={alert.ip} />. No firewall rule will be changed.</p>
          <div className="acts">
            <button className="btn dan" type="button" onClick={runDemo}>Confirm simulation</button>
            <button className="btn" type="button" onClick={() => setConfirmOpen(false)}>Cancel</button>
          </div>
        </div>
      </div>
    </>
  )
}
