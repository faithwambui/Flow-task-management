import { motion } from 'framer-motion'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { Task } from '@/types'
import { ASSIGNEES, PRIORITY_CONFIG } from '@/lib/config'
import { deadlineStatus } from '@/lib/utils'
import { useTaskStore, useUIStore } from '@/store'

interface Props {
  task: Task
  isDragOverlay?: boolean
}

export function TaskCard({ task, isDragOverlay = false }: Props) {
  const deleteTask = useTaskStore(s => s.deleteTask)
  const openEditModal = useUIStore(s => s.openEditModal)

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id, data: { task } })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const assignee  = ASSIGNEES.find(a => a.id === task.assigneeId) ?? ASSIGNEES[0]
  const deadline  = deadlineStatus(task.deadline)
  const priority  = PRIORITY_CONFIG[task.priority]
  const showProg  = task.progress > 0 && task.progress < 100
  const deadlineColors = {
    overdue: { color: '#993C1D' },
    today:   { color: '#854F0B' },
    soon:    { color: '#854F0B' },
    normal:  { color: 'var(--color-text-tertiary)' },
  }

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      layout
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{
        opacity: isDragging ? 0.3 : 1,
        y:       0,
        scale:   isDragOverlay ? 1.03 : 1,
        boxShadow: isDragOverlay
          ? '0 16px 40px rgba(0,0,0,0.18), 0 4px 10px rgba(0,0,0,0.12)'
          : '0 1px 3px rgba(0,0,0,0.06)',
      }}
      exit={{ opacity: 0, scale: 0.95, y: -6 }}
      transition={{ duration: 0.18, ease: [0.25, 0.46, 0.45, 0.94] }}
      whileHover={!isDragging ? { y: -2, boxShadow: '0 4px 14px rgba(0,0,0,0.1)' } : {}}
      className="task-card"
      {...attributes}
      {...listeners}
      onClick={() => openEditModal(task)}
    >
      {/* Priority + title */}
      <div className="task-card__header">
        <span
          className="priority-badge"
          style={{ background: priority.bg, color: priority.color }}
        >
          {priority.label}
        </span>
        <button
          className="task-card__delete"
          onClick={(e) => { e.stopPropagation(); deleteTask(task.id) }}
          aria-label="Delete task"
        >
          ✕
        </button>
      </div>

      <p className="task-card__title">{task.title}</p>

      {task.description && (
        <p className="task-card__desc">{task.description}</p>
      )}

      {/* Progress bar */}
      {showProg && (
        <div className="task-card__progress">
          <div className="progress-track">
            <motion.div
              className="progress-fill"
              initial={{ width: 0 }}
              animate={{ width: `${task.progress}%` }}
              transition={{ duration: 0.5, ease: 'easeOut', delay: 0.1 }}
            />
          </div>
          <span className="progress-label">{task.progress}%</span>
        </div>
      )}

      {/* Tags */}
      {task.tags.length > 0 && (
        <div className="task-card__tags">
          {task.tags.map(tag => (
            <span key={tag} className="tag">{tag}</span>
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="task-card__footer">
        <span
          className="deadline"
          style={{ color: deadlineColors[deadline.variant].color }}
        >
          ⏰ {deadline.label}
        </span>
        <span
          className="avatar"
          style={{ background: assignee.bg, color: assignee.color }}
          title={assignee.name}
        >
          {assignee.initials}
        </span>
      </div>
    </motion.div>
  )
}
