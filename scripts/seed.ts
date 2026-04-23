/**
 * Run this once to populate your Firestore with sample tasks:
 *
 *   npx tsx scripts/seed.ts
 *
 * Requires VITE_* env vars to be set in .env.local
 */

import { initializeApp } from 'firebase/app'
import { getFirestore, collection, doc, writeBatch, serverTimestamp } from 'firebase/firestore'
import { config } from 'dotenv'

config({ path: '.env.local' })

const firebaseConfig = {
  apiKey:            process.env.VITE_FIREBASE_API_KEY,
  authDomain:        process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId:         process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket:     process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId:             process.env.VITE_FIREBASE_APP_ID,
}

const app = initializeApp(firebaseConfig)
const db  = getFirestore(app)

function daysFromNow(days: number): string {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toISOString().split('T')[0]
}

const SEED_TASKS = [
  { title: 'Redesign onboarding flow',    description: 'Simplify signup steps and improve conversion.',          priority: 'high',   columnId: 'todo',       deadline: daysFromNow(6),  progress: 0,   tags: ['ux','design'],       assigneeId: 'ak', order: 0 },
  { title: 'Implement dark mode toggle',  description: 'CSS variables with system preference + persistence.',    priority: 'medium', columnId: 'todo',       deadline: daysFromNow(9),  progress: 0,   tags: ['frontend'],          assigneeId: 'tl', order: 1 },
  { title: 'Migrate auth to OAuth 2.0',   description: 'Replace legacy session-based login.',                    priority: 'high',   columnId: 'inprogress', deadline: daysFromNow(2),  progress: 60,  tags: ['auth','api'],        assigneeId: 'jm', order: 0 },
  { title: 'Performance audit',           description: 'Profile slow queries and heavy renders.',                priority: 'medium', columnId: 'inprogress', deadline: daysFromNow(4),  progress: 35,  tags: ['infra','perf'],      assigneeId: 'sr', order: 1 },
  { title: 'Notification system v2',      description: 'Real-time push notifications with email digest.',        priority: 'high',   columnId: 'review',     deadline: daysFromNow(1),  progress: 90,  tags: ['api'],               assigneeId: 'ak', order: 0 },
  { title: 'Update component library',    description: 'Align tokens with new brand guidelines.',                priority: 'low',    columnId: 'review',     deadline: daysFromNow(11), progress: 80,  tags: ['design','frontend'], assigneeId: 'tl', order: 1 },
  { title: 'Fix payment webhook bug',     description: 'Resolved Stripe retry race condition.',                  priority: 'high',   columnId: 'done',       deadline: daysFromNow(-1), progress: 100, tags: ['bug','api'],         assigneeId: 'jm', order: 0 },
  { title: 'Write API documentation',     description: 'OpenAPI 3.1 spec for all v3 REST endpoints.',           priority: 'low',    columnId: 'done',       deadline: daysFromNow(-3), progress: 100, tags: ['docs','api'],        assigneeId: 'sr', order: 1 },
]

async function seed() {
  console.log('🌱 Seeding Firestore…')
  const batch = writeBatch(db)

  SEED_TASKS.forEach(task => {
    const ref = doc(collection(db, 'tasks'))
    batch.set(ref, { ...task, createdAt: serverTimestamp(), updatedAt: serverTimestamp() })
  })

  await batch.commit()
  console.log(`✅ Inserted ${SEED_TASKS.length} tasks successfully.`)
  process.exit(0)
}

seed().catch(err => {
  console.error('❌ Seed failed:', err)
  process.exit(1)
})
