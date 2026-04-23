import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Topbar } from './components/Topbar'
import { Board } from './components/Board'
import { TaskModal } from './components/TaskModal'
import { useFirebaseSync } from './hooks/useFirebaseSync'
import { useTaskStore } from './store'
import './index.css'
import './components/components.css'

function LoadingScreen() {
  return (
    <motion.div
      className="loading-screen"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="loading-spinner" />
      <span>Connecting to database…</span>
    </motion.div>
  )
}

export default function App() {
  useFirebaseSync()

  const loading = useTaskStore(s => s.loading)
  const error   = useTaskStore(s => s.error)

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Topbar />

      <AnimatePresence mode="wait">
        {loading ? (
          <LoadingScreen key="loading" />
        ) : error ? (
          <motion.div
            key="error"
            className="loading-screen"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <span style={{ color: '#993C1D' }}>⚠ {error}</span>
            <span style={{ fontSize: 12, color: 'var(--color-text-tertiary)' }}>
              Check your Firebase config and network connection.
            </span>
          </motion.div>
        ) : (
          <motion.main
            key="board"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2 }}
            style={{ flex: 1 }}
          >
            <Board />
          </motion.main>
        )}
      </AnimatePresence>

      <TaskModal />
    </div>
  )
}
