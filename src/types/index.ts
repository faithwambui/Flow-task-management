// ─── Core domain types ────────────────────────────────────────────────────────

export type Priority = 'high' | 'medium' | 'low'
export type ColumnId = 'todo' | 'inprogress' | 'review' | 'done'

export interface Task {
  id: string
  title: string
  description: string
  priority: Priority
  columnId: ColumnId
  deadline: string          // ISO date string YYYY-MM-DD
  progress: number          // 0–100
  tags: string[]
  assigneeId: string
  createdAt: number         // unix ms
  updatedAt: number
  order: number             // sort order within column
}

export interface Assignee {
  id: string
  initials: string
  name: string
  color: string
  bg: string
}

export interface Column {
  id: ColumnId
  label: string
  color: string
  accentBg: string
}

// ─── Store slices ──────────────────────────────────────────────────────────────

export interface TaskStore {
  tasks: Record<string, Task>
  loading: boolean
  error: string | null

  // Actions
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'order'>) => Promise<void>
  updateTask: (id: string, updates: Partial<Task>) => Promise<void>
  deleteTask: (id: string) => Promise<void>
  moveTask: (taskId: string, newColumnId: ColumnId, newOrder: number) => Promise<void>
  reorderTask: (taskId: string, columnId: ColumnId, newOrder: number) => Promise<void>
  subscribeToTasks: () => () => void
}

// ─── UI types ─────────────────────────────────────────────────────────────────

export interface DragItem {
  id: string
  columnId: ColumnId
}

export type ModalMode = 'create' | 'edit'

export interface TaskModalState {
  open: boolean
  mode: ModalMode
  task?: Task
  defaultColumnId?: ColumnId
}

export interface FilterState {
  priority: Priority | 'all'
  assigneeId: string | 'all'
  search: string
}
