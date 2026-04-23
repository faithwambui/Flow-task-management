import { useEffect } from 'react'
import { useTaskStore, useUIStore } from '@/store'

/**
 * Subscribes to the Firestore tasks collection on mount.
 * Updates syncStatus in the UI store to give live feedback.
 */
export function useFirebaseSync() {
  const subscribeToTasks = useTaskStore(s => s.subscribeToTasks)
  const loading          = useTaskStore(s => s.loading)
  const error            = useTaskStore(s => s.error)
  const setSyncStatus    = useUIStore(s => s.setSyncStatus)

  useEffect(() => {
    const unsub = subscribeToTasks()
    return unsub
  }, [subscribeToTasks])

  useEffect(() => {
    if (loading)      setSyncStatus('syncing')
    else if (error)   setSyncStatus('error')
    else              setSyncStatus('synced')
  }, [loading, error, setSyncStatus])
}
