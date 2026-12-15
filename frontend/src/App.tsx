import { useEffect, useRef, useState } from 'react'
import AlertDrawer from './components/AlertDrawer'
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import { ALERT_STREAM, INITIAL_ALERTS, INITIAL_BLOCKS, INITIAL_HISTORY } from './data/demo'
import DashboardPage from './pages/DashboardPage'
import InvestigationPage from './pages/InvestigationPage'
import ResponsePage from './pages/ResponsePage'
import RootCausePage from './pages/RootCausePage'
import type { Alert, ApiStatus, PageId, ResponseEvent, ResponseStatus, TemporaryBlock } from './types'

const initialAlerts = [...INITIAL_ALERTS].sort((a, b) => a.min - b.min)

function currentClockTime(): string {
  return new Date().toTimeString().slice(0, 5)
}

export default function App() {
  const [page, setPage] = useState<PageId>(0)
  const [alerts, setAlerts] = useState<Alert[]>(initialAlerts)
  const [selectedId, setSelectedId] = useState(initialAlerts[0].id)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [dryRun, setDryRun] = useState(true)
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')
  const [apiStatus, setApiStatus] = useState<ApiStatus>('checking')
  const [mitigatedIds, setMitigatedIds] = useState<Set<number>>(() => new Set())
  const [history, setHistory] = useState<ResponseEvent[]>(INITIAL_HISTORY)
  const [blocks, setBlocks] = useState<TemporaryBlock[]>(INITIAL_BLOCKS)
  const [toastMessage, setToastMessage] = useState('')
  const nextId = useRef(15)

  const selectedAlert = alerts.find((alert) => alert.id === selectedId) ?? alerts[0]

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    let active = true
    fetch('/api/health')
      .then((response) => {
        if (!response.ok) throw new Error(`API health check failed: ${response.status}`)
        return response.json()
      })
      .then(() => { if (active) setApiStatus('online') })
      .catch(() => { if (active) setApiStatus('offline') })
    return () => { active = false }
  }, [])

  useEffect(() => {
    const timer = window.setInterval(() => {
      const item = ALERT_STREAM[(nextId.current - 15) % ALERT_STREAM.length]
      const id = nextId.current++
      const [src, sev, ip, msg, st, tp] = item
      setAlerts((current) => [{
        id,
        min: 0,
        src,
        sev,
        ip,
        msg,
        st,
        tp,
        f: 0.5,
        sv: 0.6,
      }, ...current])
      setToastMessage(`New ${sev} alert from ${src}`)
    }, 12_000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    const timer = window.setInterval(() => {
      setBlocks((current) => current
        .map((block) => ({ ...block, left: block.left - 1 }))
        .filter((block) => block.left > 0))
    }, 1_000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    if (!toastMessage) return
    const timer = window.setTimeout(() => setToastMessage(''), 2_800)
    return () => window.clearTimeout(timer)
  }, [toastMessage])

  function navigate(nextPage: PageId) {
    setPage(nextPage)
    setDrawerOpen(false)
    document.getElementById('main')?.scrollTo({ top: 0 })
  }

  function handleSelectAlert(alert: Alert) {
    setSelectedId(alert.id)
    setDrawerOpen(true)
  }

  function handleRun(status: ResponseStatus) {
    const event: ResponseEvent = {
      t: currentClockTime(),
      a: `Block ${selectedAlert.ip} for 30 min`,
      r: status,
    }
    setHistory((current) => [event, ...current])
    setMitigatedIds((current) => new Set(current).add(selectedAlert.id))
    setToastMessage(`${status}: ${selectedAlert.ip}; no firewall change made`)
  }

  return (
    <div className="shell min-h-screen">
      <Sidebar currentPage={page} onSelect={navigate} />
      <div className="body">
        <Topbar
          page={page}
          apiStatus={apiStatus}
          dryRun={dryRun}
          onModeToggle={() => setDryRun((current) => !current)}
          onThemeToggle={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')}
        />
        <main id="main">
          {page === 0 && (
            <section className="pg on">
              <DashboardPage
                alerts={alerts}
                selectedId={selectedId}
                mitigatedIds={mitigatedIds}
                onSelectAlert={handleSelectAlert}
              />
            </section>
          )}
          {page === 1 && (
            <section className="pg on">
              <InvestigationPage
                alerts={alerts}
                selectedAlert={selectedAlert}
                onSelectAlert={(alert) => setSelectedId(alert.id)}
                onNavigate={(nextPage) => navigate(nextPage)}
              />
            </section>
          )}
          {page === 2 && (
            <section className="pg on">
              <RootCausePage
                alert={selectedAlert}
                onNavigate={(nextPage) => navigate(nextPage)}
              />
            </section>
          )}
          {page === 3 && (
            <section className="pg on">
              <ResponsePage
                alert={selectedAlert}
                dryRun={dryRun}
                mitigated={mitigatedIds.has(selectedAlert.id)}
                blocks={blocks}
                history={history}
                onDryRunChange={setDryRun}
                onRun={handleRun}
              />
            </section>
          )}
        </main>
      </div>
      <AlertDrawer
        alert={selectedAlert}
        open={page === 0 && drawerOpen}
        mitigated={mitigatedIds.has(selectedAlert.id)}
        onClose={() => setDrawerOpen(false)}
        onNavigate={navigate}
      />
      {toastMessage && <div className="toast" role="status">{toastMessage}</div>}
    </div>
  )
}
