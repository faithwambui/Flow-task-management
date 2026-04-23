import { motion, AnimatePresence } from 'framer-motion'
import { useTaskStore, useUIStore, selectStats } from '@/store'
import { ASSIGNEES, PRIORITY_CONFIG } from '@/lib/config'

export function Topbar() {
  const tasks       = useTaskStore(s => s.tasks)
  const syncStatus  = useUIStore(s => s.syncStatus)
  const openCreate  = useUIStore(s => s.openCreateModal)
  const filters     = useUIStore(s => s.filters)
  const setFilters  = useUIStore(s => s.setFilters)
  const stats       = selectStats(tasks)

  return (
    <header className="topbar">
      <div className="topbar__inner">

        {/* Brand */}
        <div className="brand">
          <motion.div
            className="brand-mark"
            animate={{ rotate: [0, 180, 360] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
          />
          <span className="brand-name">Flow</span>
        </div>

        {/* Search */}
        <div className="search-wrap">
          <span className="search-icon">⌕</span>
          <input
            className="search-input"
            type="search"
            placeholder="Search tasks…"
            value={filters.search}
            onChange={e => setFilters({ search: e.target.value })}
          />
        </div>

        {/* Filters */}
        <div className="filter-row">
          <select
            className="filter-select"
            value={filters.priority}
            onChange={e => setFilters({ priority: e.target.value as typeof filters.priority })}
          >
            <option value="all">All priorities</option>
            {(Object.keys(PRIORITY_CONFIG) as Array<keyof typeof PRIORITY_CONFIG>).map(p => (
              <option key={p} value={p}>{PRIORITY_CONFIG[p].label}</option>
            ))}
          </select>

          <select
            className="filter-select"
            value={filters.assigneeId}
            onChange={e => setFilters({ assigneeId: e.target.value })}
          >
            <option value="all">All members</option>
            {ASSIGNEES.map(a => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>
        </div>

        {/* Stats pills */}
        <div className="stats-pills">
          <StatPill label="Total"    value={stats.total}   />
          <StatPill label="Done"     value={stats.done}    color="#1D9E75" />
          <StatPill label="Overdue"  value={stats.overdue} color={stats.overdue > 0 ? '#993C1D' : undefined} />
        </div>

        {/* Right: sync + add */}
        <div className="topbar__right">
          <SyncIndicator status={syncStatus} />
          <button className="btn btn--primary" onClick={() => openCreate()}>
            + Add task
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="global-progress">
        <motion.div
          className="global-progress__fill"
          animate={{ width: `${stats.pct}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        />
      </div>
    </header>
  )
}

function StatPill({ label, value, color }: { label: string; value: number; color?: string }) {
  return (
    <div className="stat-pill">
      <span className="stat-pill__label">{label}</span>
      <AnimatePresence mode="wait">
        <motion.span
          key={value}
          className="stat-pill__value"
          style={color ? { color } : {}}
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 6 }}
          transition={{ duration: 0.15 }}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </div>
  )
}

function SyncIndicator({ status }: { status: 'synced' | 'syncing' | 'error' }) {
  const labels = { synced: 'Synced', syncing: 'Syncing…', error: 'Offline' }
  const colors = { synced: '#1D9E75', syncing: '#BA7517', error: '#993C1D' }

  return (
    <div className="sync-indicator">
      <motion.div
        className="sync-dot"
        style={{ background: colors[status] }}
        animate={status === 'syncing' ? { opacity: [1, 0.3, 1] } : { opacity: 1 }}
        transition={status === 'syncing' ? { duration: 1.2, repeat: Infinity } : {}}
      />
      <span style={{ color: colors[status] }}>{labels[status]}</span>
    </div>
  )
}
