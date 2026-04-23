import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  writeBatch,
  serverTimestamp,
  Timestamp,
  type QuerySnapshot,
  type DocumentData,
} from 'firebase/firestore'
import { db } from './firebase'
import type { Task, ColumnId } from '@/types'
import { SEED_TASKS } from './config'

const TASKS_COLLECTION = 'tasks'

// ─── Helpers ──────────────────────────────────────────────────────────────────

function docToTask(id: string, data: DocumentData): Task {
  return {
    id,
    title:       data.title       ?? '',
    description: data.description ?? '',
    priority:    data.priority    ?? 'medium',
    columnId:    data.columnId    ?? 'todo',
    deadline:    data.deadline    ?? '',
    progress:    data.progress    ?? 0,
    tags:        data.tags        ?? [],
    assigneeId:  data.assigneeId  ?? 'ak',
    order:       data.order       ?? 0,
    createdAt:   data.createdAt instanceof Timestamp
      ? data.createdAt.toMillis()
      : (data.createdAt ?? Date.now()),
    updatedAt:   data.updatedAt instanceof Timestamp
      ? data.updatedAt.toMillis()
      : (data.updatedAt ?? Date.now()),
  }
}

// ─── Subscribe ────────────────────────────────────────────────────────────────

export function subscribeToTasks(
  onData: (tasks: Record<string, Task>) => void,
  onError: (err: Error) => void,
): () => void {
  const q = query(collection(db, TASKS_COLLECTION), orderBy('order', 'asc'))

  return onSnapshot(
    q,
    (snapshot: QuerySnapshot) => {
      const map: Record<string, Task> = {}
      snapshot.forEach(d => {
        map[d.id] = docToTask(d.id, d.data())
      })
      onData(map)
    },
    (err) => onError(err as Error),
  )
}

// ─── Mutations ────────────────────────────────────────────────────────────────

export async function createTask(
  task: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'order'>,
  order: number,
): Promise<string> {
  const ref = await addDoc(collection(db, TASKS_COLLECTION), {
    ...task,
    order,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return ref.id
}

export async function updateTask(id: string, updates: Partial<Task>): Promise<void> {
  await updateDoc(doc(db, TASKS_COLLECTION, id), {
    ...updates,
    updatedAt: serverTimestamp(),
  })
}

export async function deleteTask(id: string): Promise<void> {
  await deleteDoc(doc(db, TASKS_COLLECTION, id))
}

export async function moveTask(
  taskId: string,
  newColumnId: ColumnId,
  newOrder: number,
  currentTasks: Record<string, Task>,
): Promise<void> {
  const batch = writeBatch(db)
  const task  = currentTasks[taskId]
  if (!task) return

  // Update moved task
  batch.update(doc(db, TASKS_COLLECTION, taskId), {
    columnId:  newColumnId,
    order:     newOrder,
    progress:  newColumnId === 'done' ? 100 : task.progress,
    updatedAt: serverTimestamp(),
  })

  // Re-order tasks in the destination column to avoid conflicts
  const destTasks = Object.values(currentTasks)
    .filter(t => t.id !== taskId && t.columnId === newColumnId)
    .sort((a, b) => a.order - b.order)

  destTasks.forEach((t, idx) => {
    const assignedOrder = idx >= newOrder ? idx + 1 : idx
    if (t.order !== assignedOrder) {
      batch.update(doc(db, TASKS_COLLECTION, t.id), { order: assignedOrder })
    }
  })

  await batch.commit()
}

// ─── Seed helper ──────────────────────────────────────────────────────────────

export async function seedTasks(): Promise<void> {
  const batch = writeBatch(db)
  const orderCounters: Partial<Record<ColumnId, number>> = {}

  SEED_TASKS.forEach(task => {
    const col = task.columnId
    const order = (orderCounters[col] ?? 0)
    orderCounters[col] = order + 1

    const ref = doc(collection(db, TASKS_COLLECTION))
    batch.set(ref, {
      ...task,
      order,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  })

  await batch.commit()
}
