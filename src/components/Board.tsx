import { useState, useCallback } from 'react'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCorners,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
} from '@dnd-kit/core'
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import { AnimatePresence } from 'framer-motion'
import { COLUMNS } from '@/lib/config'
import { useTaskStore, useUIStore, selectColumnTasks } from '@/store'
import { KanbanColumn } from './KanbanColumn'
import { TaskCard } from './TaskCard'
import type { Task, ColumnId } from '@/types'

export function Board() {
  const tasks     = useTaskStore(s => s.tasks)
  const moveTask  = useTaskStore(s => s.moveTask)
  const filters   = useUIStore(s => s.filters)

  const [activeTask, setActiveTask] = useState<Task | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const handleDragStart = useCallback((e: DragStartEvent) => {
    const task = tasks[e.active.id as string]
    if (task) setActiveTask(task)
  }, [tasks])

  const handleDragOver = useCallback((_e: DragOverEvent) => {
    // Optimistic UI can be added here for instant feedback
  }, [])

  const handleDragEnd = useCallback((e: DragEndEvent) => {
    setActiveTask(null)
    const { active, over } = e
    if (!over) return

    const activeId = active.id as string
    const task     = tasks[activeId]
    if (!task) return

    // Determine target column
    let targetCol: ColumnId
    let targetOrder = 0

    if (COLUMNS.some(c => c.id === over.id)) {
      // Dropped directly on a column
      targetCol   = over.id as ColumnId
      const col   = Object.values(tasks).filter(t => t.columnId === targetCol)
      targetOrder = col.length
    } else {
      // Dropped on another card
      const overTask = tasks[over.id as string]
      if (!overTask) return
      targetCol   = overTask.columnId
      targetOrder = overTask.order
    }

    if (task.columnId === targetCol && task.order === targetOrder) return

    moveTask(activeId, targetCol, targetOrder)
  }, [tasks, moveTask])

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="board">
        {COLUMNS.map(col => (
          <KanbanColumn
            key={col.id}
            column={col}
            tasks={selectColumnTasks(tasks, col.id, filters)}
          />
        ))}
      </div>

      <DragOverlay dropAnimation={{
        duration: 200,
        easing:   'cubic-bezier(0.18, 0.67, 0.6, 1.22)',
      }}>
        <AnimatePresence>
          {activeTask && (
            <TaskCard task={activeTask} isDragOverlay />
          )}
        </AnimatePresence>
      </DragOverlay>
    </DndContext>
  )
}
