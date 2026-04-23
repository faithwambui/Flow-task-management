import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTaskStore, useUIStore } from '@/store'
import { ASSIGNEES, TAGS, COLUMNS } from '@/lib/config'
import { daysFromNow } from '@/lib/utils'
import type { Priority, ColumnId } from '@/types'

export function TaskModal() {
  const modal        = useUIStore(s => s.modal)
  const closeModal   = useUIStore(s => s.closeModal)
  const addTask      = useTaskStore(s => s.addTask)
  const updateTask   = useTaskStore(s => s.updateTask)

  const isEdit = modal.mode === 'edit' && !!modal.task

  const [title,       setTitle]       = useState('')
  const [description, setDescription] = useState('')
  const [priority,    setPriority]    = useState<Priority>('medium')
  const [columnId,    setColumnId]    = useState<ColumnId>('todo')
  const [deadline,    setDeadline]    = useState(daysFromNow(5))
  const [tags,        setTags]        = useState<string[]>([])
  const [assigneeId,  setAssigneeId]  = useState('ak')
  const [progress,    setProgress]    = useState(0)
  const [error,       setError]       = useState('')
  const [saving,      setSaving]      = useState(false)

  // Populate form when editing
  useEffect(() => {
    if (modal.open) {
      if (isEdit && modal.task) {
        const t = modal.task
        setTitle(t.title)
        setDescription(t.description)
        setPriority(t.priority)
        setColumnId(t.columnId)
        setDeadline(t.deadline)
        setTags(t.tags)
        setAssigneeId(t.assigneeId)
        setProgress(t.progress)
      } else {
        setTitle('')
        setDescription('')
        setPriority('medium')
        setColumnId(modal.defaultColumnId ?? 'todo')
        setDeadline(daysFromNow(5))
        setTags([])
        setAssigneeId('ak')
        setProgress(0)
      }
      setError('')
    }
  }, [modal.open, modal.mode])

  const toggleTag = (tag: string) => {
    setTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag])
  }

  const handleSubmit = async () => {
    if (!title.trim()) { setError('Title is required'); return }
    setSaving(true)
    try {
      if (isEdit && modal.task) {
        await updateTask(modal.task.id, {
          title: title.trim(), description, priority,
          columnId, deadline, tags, assigneeId, progress,
        })
      } else {
        await addTask({
          title: title.trim(), description, priority,
          columnId, deadline, tags, assigneeId, progress,
        })
      }
      closeModal()
    } catch (e) {
      setError('Failed to save task. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <AnimatePresence>
      {modal.open && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={(e) => { if (e.target === e.currentTarget) closeModal() }}
        >
          <motion.div
            className="modal"
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
            role="dialog"
            aria-modal="true"
            aria-label={isEdit ? 'Edit task' : 'New task'}
          >
            <div className="modal__header">
              <h2>{isEdit ? 'Edit task' : 'New task'}</h2>
              <button className="modal__close" onClick={closeModal} aria-label="Close">✕</button>
            </div>

            <div className="modal__body">
              {/* Title */}
              <div className="field">
                <label>Title *</label>
                <input
                  type="text"
                  value={title}
                  onChange={e => { setTitle(e.target.value); setError('') }}
                  placeholder="What needs to be done?"
                  autoFocus
                  style={error ? { borderColor: '#993C1D' } : {}}
                />
                {error && <span className="field-error">{error}</span>}
              </div>

              {/* Description */}
              <div className="field">
                <label>Description</label>
                <textarea
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Optional details…"
                  rows={3}
                />
              </div>

              {/* Priority + Column row */}
              <div className="field-row">
                <div className="field">
                  <label>Priority</label>
                  <select value={priority} onChange={e => setPriority(e.target.value as Priority)}>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>
                <div className="field">
                  <label>Column</label>
                  <select value={columnId} onChange={e => setColumnId(e.target.value as ColumnId)}>
                    {COLUMNS.map(c => (
                      <option key={c.id} value={c.id}>{c.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Deadline + Assignee row */}
              <div className="field-row">
                <div className="field">
                  <label>Deadline</label>
                  <input
                    type="date"
                    value={deadline}
                    onChange={e => setDeadline(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label>Assignee</label>
                  <select value={assigneeId} onChange={e => setAssigneeId(e.target.value)}>
                    {ASSIGNEES.map(a => (
                      <option key={a.id} value={a.id}>{a.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Progress (only when editing) */}
              {isEdit && (
                <div className="field">
                  <label>Progress — {progress}%</label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={progress}
                    onChange={e => setProgress(Number(e.target.value))}
                  />
                </div>
              )}

              {/* Tags */}
              <div className="field">
                <label>Tags</label>
                <div className="tag-picker">
                  {TAGS.map(tag => (
                    <button
                      key={tag}
                      type="button"
                      className={`tag-option ${tags.includes(tag) ? 'active' : ''}`}
                      onClick={() => toggleTag(tag)}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="modal__footer">
              <button className="btn btn--ghost" onClick={closeModal} disabled={saving}>
                Cancel
              </button>
              <button className="btn btn--primary" onClick={handleSubmit} disabled={saving}>
                {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Add task'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
