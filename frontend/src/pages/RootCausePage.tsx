import { useMemo, useState, type CSSProperties } from 'react'
import { REFERENCES } from '../data/demo'
import type { Alert } from '../types'
import MaskedText from '../components/MaskedText'

interface RootCausePageProps {
  alert: Alert
  onNavigate: (page: 3) => void
}

interface Claim {
  section: 0 | 1 | 2
  text: string
  reference: number
  similarity: number
}

const sectionTitles = ['Root cause', 'Threat explanation', 'Mitigation recommendations']

function buildClaims(alert: Alert): Claim[] {
  const weakClaim = alert.sev === 'Low' || alert.sev === 'Medium'
  return [
    { section: 0, text: `The pattern is consistent with automated credential guessing against ${alert.src} from a single masked origin.`, reference: 0, similarity: 0.91 },
    { section: 1, text: 'Repeated attempts inside a short window match the brute-force behaviour described in the ATT&CK knowledge base.', reference: 1, similarity: weakClaim ? 0.41 : 0.87 },
    { section: 1, text: `The origin ${alert.ip} has no prior history in the baseline, which makes routine traffic unlikely.`, reference: 0, similarity: 0.84 },
    { section: 2, text: 'Block the source temporarily with automatic expiry, then review the targeted account.', reference: 2, similarity: 0.93 },
    { section: 2, text: 'Enforce an account lockout policy and keep critical hosts on the allowlist.', reference: 2, similarity: 0.88 },
  ]
}

export default function RootCausePage({ alert, onNavigate }: RootCausePageProps) {
  const [highlightedReference, setHighlightedReference] = useState<number | null>(null)
  const claims = useMemo(() => buildClaims(alert), [alert])
  const warning = claims.some((claim) => claim.similarity < 0.6)
  const passedCount = claims.filter((claim) => claim.similarity >= 0.6).length
  const reportId = `ALR-${1040 + alert.id}`

  function renderClaim(claim: Claim, index: number) {
    const isWeak = claim.similarity < 0.6
    return (
      <button
        className={`cl ${isWeak ? 'bad' : ''} ${highlightedReference === claim.reference ? 'hl' : ''}`}
        data-r={claim.reference}
        key={`${claim.section}-${index}`}
        type="button"
        title={`Similarity ${claim.similarity.toFixed(2)}`}
        onClick={() => setHighlightedReference(
          highlightedReference === claim.reference ? null : claim.reference,
        )}
      >
        <MaskedText text={claim.text} />
        <sup>[{claim.reference + 1}]</sup>
        {isWeak && ' ⚠'}
      </button>
    )
  }

  return (
    <div className="rep">
      <article className="card paper">
        <div className="flex items-center justify-between gap-2">
          <span className="lab">Incident report · {reportId} · local demo · <MaskedText text={alert.ip} /></span>
          <span className="stamp" style={{ '--st': warning ? 'var(--med)' : 'var(--ok)' } as CSSProperties}>
            {warning ? 'REVIEW NEEDED' : 'VERIFIED'}
          </span>
        </div>
        <h2 className="sg">Root Cause Analysis</h2>
        <div>
          <span className={`sev ${alert.sev}`}>{alert.sev}</span>
          <span className="text-[var(--mu)]"> <MaskedText text={alert.msg} /></span>
        </div>
        {warning && (
          <div className="warn">
            ⚠ <b>Verification warning:</b> one statement is only loosely supported by its cited source. Review it before acting.
          </div>
        )}
        {sectionTitles.map((title, section) => {
          const sectionClaims = claims
            .map((claim, index) => ({ claim, index }))
            .filter(({ claim }) => claim.section === section)
          return (
            <section key={title}>
              <h3>{title}</h3>
              {section === 2 ? (
                <ol>{sectionClaims.map(({ claim, index }) => <li key={index}>{renderClaim(claim, index)}</li>)}</ol>
              ) : (
                <p>{sectionClaims.map(({ claim, index }) => renderClaim(claim, index))}</p>
              )}
            </section>
          )
        })}
        <div className="acts mt-5">
          <button className="btn pri" type="button" onClick={() => onNavigate(3)}>Continue to response ›</button>
        </div>
      </article>

      <aside>
        <section className="card mb-3">
          <h3>Recommendation verification</h3>
          <p className="mb-2 text-[var(--mu)]">
            <b className="sg text-[22px]" style={{ color: warning ? 'var(--med)' : 'var(--ok)' }}>
              {passedCount} of {claims.length}
            </b>
            {' '}statements passed citation and semantic checks (pass mark 0.60).
          </p>
          <table>
            <thead><tr><th>Statement</th><th>Cites</th><th>Similarity</th><th /></tr></thead>
            <tbody>
              {claims.map((claim, index) => (
                <tr key={index}>
                  <td>#{index + 1}</td>
                  <td><span className="tok">{REFERENCES[claim.reference].id}</span></td>
                  <td style={{ width: 90 }}>
                    <div className="gt">
                      <i
                        style={{
                          width: `${claim.similarity * 100}%`,
                          background: claim.similarity < 0.6 ? 'var(--med)' : 'var(--ok)',
                        }}
                      />
                    </div>
                  </td>
                  <td>{claim.similarity < 0.6 ? '⚠' : '✓'} {claim.similarity.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {warning
            ? <div className="warn">Statement #2 could not be matched closely to <span className="tok">ATT-T1110</span>. Treat it as unverified.</div>
            : <p className="mt-2 text-[var(--ok)]">No verification warnings.</p>}
        </section>
        <section className="card">
          <h3>Reference sources</h3>
          {REFERENCES.map((reference, index) => {
            const supportedClaims = claims
              .map((claim, claimIndex) => claim.reference === index ? `#${claimIndex + 1}` : '')
              .filter(Boolean)
            return (
              <div className={`rc ${highlightedReference === index ? 'hl' : ''}`} key={reference.id}>
                <b>[{index + 1}] {reference.id}</b> · {reference.t}
                <p>{reference.x}</p>
                <p className="lab">Supports {supportedClaims.join(', ') || 'no statements'}</p>
              </div>
            )
          })}
        </section>
      </aside>
    </div>
  )
}
