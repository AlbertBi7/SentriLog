import type { PageId } from '../types'

interface SidebarProps {
  currentPage: PageId
  onSelect: (page: PageId) => void
}

const navigation: Array<{ id: PageId; icon: string; label: string; hint: string }> = [
  { id: 0, icon: '▦', label: 'Security Dashboard', hint: 'Overview and alerts' },
  { id: 1, icon: '⌕', label: 'Threat Investigation', hint: 'Inspect suspicious events' },
  { id: 2, icon: '✧', label: 'AI Root Cause', hint: 'Grounded AI analysis' },
  { id: 3, icon: '⬡', label: 'Threat Response', hint: 'Controlled response' },
]

export default function Sidebar({ currentPage, onSelect }: SidebarProps) {
  return (
    <nav className="side" aria-label="Main navigation">
      <div className="brand-row">
        <div className="brand-mark">S</div>
        <div className="brand-name">
          SentriLog
          <span>SECURITY OPERATIONS</span>
        </div>
      </div>
      <div className="nav-caption">WORKSPACE</div>
      <div className="tabs">
        {navigation.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`tab ${currentPage === item.id ? 'on' : ''}`}
            aria-label={item.label}
            aria-current={currentPage === item.id ? 'page' : undefined}
            onClick={() => onSelect(item.id)}
          >
            <span className="ti">{item.icon}</span>
            <span className="tab-copy">
              <b>{item.label}</b>
              <small>{item.hint}</small>
            </span>
          </button>
        ))}
      </div>
      <div className="side-footer">
        <span className="side-status-dot" />
        <span>Local monitoring console</span>
      </div>
    </nav>
  )
}
