import { create } from 'zustand'
import { subscribeToTasks, createTask, updateTask, deleteTask, moveTask } from '@/lib/taskService'
import type { Task, ColumnId, FilterState, TaskModalState } from '@/types'

// ─── Task store ───────────────────────────────────────────────────────────────

interface TaskSlice {
  tasks: Record<string, Task>
  loading: boolean
  error: string | null

  subscribeToTasks: () => () => void
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'order'>) => Promise<void>
  updateTask: (id: string, updates: Partial<Task>) => Promise<void>
  deleteTask: (id: string) => Promise<void>
  moveTask: (taskId: string, newColumnId: ColumnId, newOrder: number) => Promise<void>
}

export const useTaskStore = create<TaskSlice>((set, get) => ({
  tasks:   {},
  loading: true,
  error:   null,

  subscribeToTasks: () => {
    set({ loading: true, error: null })
    const unsub = subscribeToTasks(
      (tasks) => set({ tasks, loading: false }),
      (err)   => set({ error: err.message, loading: false }),
    )
    return unsub
  },

  addTask: async (task) => {
    const { tasks } = get()
    const colTasks  = Object.values(tasks).filter(t => t.columnId === task.columnId)
    const order     = colTasks.length
    await createTask(task, order)
  },

  updateTask: async (id, updates) => {
    await updateTask(id, updates)
  },

  deleteTask: async (id) => {
    await deleteTask(id)
  },

  moveTask: async (taskId, newColumnId, newOrder) => {
    const { tasks } = get()
    await moveTask(taskId, newColumnId, newOrder, tasks)
  },
}))

// ─── UI store ─────────────────────────────────────────────────────────────────

interface UISlice {
  modal: TaskModalState
  filters: FilterState
  syncStatus: 'synced' | 'syncing' | 'error'

  openCreateModal: (columnId?: ColumnId) => void
  openEditModal:   (task: Task) => void
  closeModal:      () => void
  setFilters:      (f: Partial<FilterState>) => void
  setSyncStatus:   (s: UISlice['syncStatus']) => void
}

export const useUIStore = create<UISlice>((set) => ({
  modal: { open: false, mode: 'create' },
  filters: { priority: 'all', assigneeId: 'all', search: '' },
  syncStatus: 'synced',

  openCreateModal: (columnId) => set({
    modal: { open: true, mode: 'create', defaultColumnId: columnId },
  }),

  openEditModal: (task) => set({
    modal: { open: true, mode: 'edit', task },
  }),

  closeModal: () => set({
    modal: { open: false, mode: 'create' },
  }),

  setFilters: (f) => set(s => ({
    filters: { ...s.filters, ...f },
  })),

  setSyncStatus: (syncStatus) => set({ syncStatus }),
}))

// ─── Derived selectors ────────────────────────────────────────────────────────

export function selectColumnTasks(
  tasks: Record<string, Task>,
  columnId: ColumnId,
  filters: FilterState,
): Task[] {
  return Object.values(tasks)
    .filter(t => {
      if (t.columnId !== columnId) return false
      if (filters.priority !== 'all' && t.priority !== filters.priority) return false
      if (filters.assigneeId !== 'all' && t.assigneeId !== filters.assigneeId) return false
      if (filters.search) {
        const q = filters.search.toLowerCase()
        if (!t.title.toLowerCase().includes(q) && !t.description.toLowerCase().includes(q)) return false
      }
      return true
    })
    .sort((a, b) => a.order - b.order)
}

export function selectStats(tasks: Record<string, Task>) {
  const all     = Object.values(tasks)
  const total   = all.length
  const done    = all.filter(t => t.columnId === 'done').length
  const high    = all.filter(t => t.priority === 'high' && t.columnId !== 'done').length
  const overdue = all.filter(t => t.columnId !== 'done' && new Date(t.deadline) < new Date()).length
  const pct     = total > 0 ? Math.round((done / total) * 100) : 0
  return { total, done, high, overdue, pct }
}
