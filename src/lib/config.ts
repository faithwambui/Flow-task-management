import type { Column, Assignee } from '@/types'

export const COLUMNS: Column[] = [
  { id: 'todo',       label: 'To do',       color: '#888780', accentBg: '#F1EFE8' },
  { id: 'inprogress', label: 'In progress', color: '#378ADD', accentBg: '#E6F1FB' },
  { id: 'review',     label: 'Review',      color: '#BA7517', accentBg: '#FAEEDA' },
  { id: 'done',       label: 'Done',        color: '#1D9E75', accentBg: '#E1F5EE' },
]

export const ASSIGNEES: Assignee[] = [
  { id: 'ak', initials: 'AK', name: 'Aisha Kim',    color: '#0C447C', bg: '#E6F1FB' },
  { id: 'jm', initials: 'JM', name: 'James Morgan', color: '#3C3489', bg: '#EEEDFE' },
  { id: 'sr', initials: 'SR', name: 'Sara Reyes',   color: '#085041', bg: '#E1F5EE' },
  { id: 'tl', initials: 'TL', name: 'Tom Liu',      color: '#633806', bg: '#FAEEDA' },
]

export const TAGS = [
  'design', 'frontend', 'backend', 'api', 'bug',
  'infra', 'ux', 'data', 'auth', 'perf', 'docs', 'mobile',
]

export const PRIORITY_CONFIG = {
  high:   { label: 'High',   bg: '#FAECE7', color: '#993C1D' },
  medium: { label: 'Medium', bg: '#FAEEDA', color: '#854F0B' },
  low:    { label: 'Low',    bg: '#EAF3DE', color: '#3B6D11' },
}

export const SEED_TASKS = [
  {
    title: 'Redesign onboarding flow',
    description: 'Simplify the signup steps and improve first-run conversion.',
    priority: 'high' as const,
    columnId: 'todo' as const,
    deadline: daysFromNow(6),
    progress: 0,
    tags: ['ux', 'design'],
    assigneeId: 'ak',
  },
  {
    title: 'Implement dark mode toggle',
    description: 'Use CSS variables with system preference detection and persist user choice.',
    priority: 'medium' as const,
    columnId: 'todo' as const,
    deadline: daysFromNow(9),
    progress: 0,
    tags: ['frontend'],
    assigneeId: 'tl',
  },
  {
    title: 'Migrate auth to OAuth 2.0',
    description: 'Replace legacy session-based login with a modern OAuth provider.',
    priority: 'high' as const,
    columnId: 'inprogress' as const,
    deadline: daysFromNow(2),
    progress: 60,
    tags: ['auth', 'api'],
    assigneeId: 'jm',
  },
  {
    title: 'Performance audit',
    description: 'Profile slow DB queries and identify heavy re-renders.',
    priority: 'medium' as const,
    columnId: 'inprogress' as const,
    deadline: daysFromNow(4),
    progress: 35,
    tags: ['infra', 'perf'],
    assigneeId: 'sr',
  },
  {
    title: 'Notification system v2',
    description: 'Real-time push notifications with email digest fallback.',
    priority: 'high' as const,
    columnId: 'review' as const,
    deadline: daysFromNow(1),
    progress: 90,
    tags: ['api'],
    assigneeId: 'ak',
  },
  {
    title: 'Update component library',
    description: 'Align design tokens with the new brand guidelines from marketing.',
    priority: 'low' as const,
    columnId: 'review' as const,
    deadline: daysFromNow(11),
    progress: 80,
    tags: ['design', 'frontend'],
    assigneeId: 'tl',
  },
  {
    title: 'Fix payment webhook bug',
    description: 'Resolved Stripe retry race condition that caused duplicate charges.',
    priority: 'high' as const,
    columnId: 'done' as const,
    deadline: daysFromNow(-1),
    progress: 100,
    tags: ['bug', 'api'],
    assigneeId: 'jm',
  },
  {
    title: 'Write API documentation',
    description: 'OpenAPI 3.1 spec for all v3 REST endpoints with usage examples.',
    priority: 'low' as const,
    columnId: 'done' as const,
    deadline: daysFromNow(-3),
    progress: 100,
    tags: ['docs', 'api'],
    assigneeId: 'sr',
  },
]

function daysFromNow(days: number): string {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toISOString().split('T')[0]
}
