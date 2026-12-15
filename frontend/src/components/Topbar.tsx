import type { ApiStatus, PageId } from '../types'

interface TopbarProps {
  page: PageId
  apiStatus: ApiStatus
  dryRun: boolean
  onModeToggle: () => void
  onThemeToggle: () => void
}

const pageCopy: Record<PageId, { title: string; subtitle: string }> = {
  0: { title: 'Security Monitoring Dashboard', subtitle: 'Live alerts, severity trends and system health' },
  1: { title: 'Threat Detection & Investigation', subtitle: 'Log monitoring, detection scores and explainability' },
  2: { title: 'AI Root Cause Analysis', subtitle: 'Evidence-grounded explanations and verified recommendations' },
  3: { title: 'Automated Threat Response', subtitle: 'Safety checks, supervised mitigation and audit history' },
}

export default function Topbar({ page, apiStatus, dryRun, onModeToggle, onThemeToggle }: TopbarProps) {
  const copy = pageCopy[page]

  return (
    <header className="hd">
      <div className="ctx">
        <div className="eyebrow">SENTRILOG / SECURITY OPERATIONS</div>
        <h1>
          {copy.title}
          <small>{copy.subtitle}</small>
        </h1>
      </div>
      <div className="top">
        <span className="monitor-chip" title="FastAPI health status">
          <i className={`dot ${apiStatus === 'offline' ? 'off' : apiStatus === 'checking' ? 'sus' : ''}`} />
          <span>{apiStatus === 'online' ? 'API ONLINE' : apiStatus === 'offline' ? 'DEMO MODE · API OFFLINE' : 'CONNECTING API'}</span>
        </span>
        <button
          className={`mode ${dryRun ? '' : 'live'}`}
          type="button"
          title="Actions remain simulated until a response integration is configured."
          onClick={onModeToggle}
        >
          {dryRun ? 'DRY-RUN' : 'LIVE · DEMO'}
        </button>
        <button
          className="ib"
          type="button"
          aria-label="Toggle light or dark theme"
          title="Toggle theme"
          onClick={onThemeToggle}
        >
          ◐
        </button>
      </div>
    </header>
  )
}
