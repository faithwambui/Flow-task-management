import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { AnimatePresence, motion } from 'framer-motion'
import type { Column, Task } from '@/types'
import { TaskCard } from './TaskCard'
import { useUIStore } from '@/store'

interface Props {
  column: Column
  tasks:  Task[]
}

export function KanbanColumn({ column, tasks }: Props) {
  const openCreateModal = useUIStore(s => s.openCreateModal)

  const { setNodeRef, isOver } = useDroppable({ id: column.id })

  return (
    <motion.div
      className="kanban-column"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.25, 0.46, 0.45, 0.94] }}
    >
      {/* Column header */}
      <div className="column-header">
        <div className="column-header__left">
          <span className="col-dot" style={{ background: column.color }} />
          <span className="col-label">{column.label}</span>
          <span className="col-count">{tasks.length}</span>
        </div>
        <button
          className="col-add-btn"
          onClick={() => openCreateModal(column.id)}
          aria-label={`Add task to ${column.label}`}
          title="Add task"
        >
          +
        </button>
      </div>

      {/* Drop zone */}
      <motion.div
        ref={setNodeRef}
        className="column-body"
        animate={{
          background: isOver
            ? 'rgba(29,158,117,0.06)'
            : 'transparent',
          borderColor: isOver
            ? 'rgba(29,158,117,0.3)'
            : 'transparent',
        }}
        transition={{ duration: 0.15 }}
      >
        <SortableContext
          items={tasks.map(t => t.id)}
          strategy={verticalListSortingStrategy}
        >
          <AnimatePresence mode="popLayout">
            {tasks.map(task => (
              <TaskCard key={task.id} task={task} />
            ))}
          </AnimatePresence>
        </SortableContext>

        {tasks.length === 0 && (
          <motion.div
            className="column-empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            {isOver ? 'Drop here' : 'No tasks'}
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  )
}
