# Flow — Task Management App

A production-grade drag-and-drop Kanban board built with **React 18**, **TypeScript**, **Firebase Firestore**, and **Framer Motion**.

---

## ✨ Features

- **Drag-and-drop** across columns using `@dnd-kit` (pointer + keyboard accessible)
- **Real-time sync** via Firestore `onSnapshot` — changes appear instantly across tabs/devices
- **Framer Motion animations** — card entrances, drag overlays, progress bars, counter flips
- **Zustand** state management with clean store slices
- **Task CRUD** — create, edit, delete with a polished modal
- **Filtering** by priority, assignee, and free-text search
- **Progress tracking** with animated progress bars
- **Deadline status** — overdue / today / soon / normal with color coding
- **Stats bar** with animated counters and a global completion progress bar
- **Dark mode** — automatic via `prefers-color-scheme`
- **Firestore security rules** + composite indexes included

---

## 🚀 Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Create a Firebase project

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Create a new project
3. Add a **Web app** — copy the config object
4. Enable **Firestore** in Native mode
5. Deploy security rules:

```bash
npm install -g firebase-tools
firebase login
firebase init firestore   # select your project
firebase deploy --only firestore:rules,firestore:indexes
```

### 3. Configure environment variables

```bash
cp .env.example .env.local
```

Edit `.env.local` and paste your Firebase config values.

### 4. Seed sample data (optional)

```bash
npm install -D tsx dotenv
npx tsx scripts/seed.ts
```

### 5. Run the dev server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) 🎉

---

## 🏗 Project Structure

```
src/
├── components/
│   ├── Board.tsx           # DnD context + DragOverlay
│   ├── KanbanColumn.tsx    # Droppable column with SortableContext
│   ├── TaskCard.tsx        # Sortable card with Framer Motion
│   ├── TaskModal.tsx       # Create / edit modal
│   ├── Topbar.tsx          # Header, search, filters, stats
│   └── components.css      # All component styles
├── hooks/
│   └── useFirebaseSync.ts  # Subscribes to Firestore on mount
├── lib/
│   ├── config.ts           # Columns, assignees, tags, seed data
│   ├── firebase.ts         # Firebase app init + emulator support
│   ├── taskService.ts      # All Firestore read/write operations
│   └── utils.ts            # Date helpers, clsx, nanoid
├── store/
│   └── index.ts            # Zustand stores + derived selectors
├── types/
│   └── index.ts            # All TypeScript types
├── App.tsx
├── main.tsx
└── index.css               # Global reset + CSS variables
```

---

## 🔧 Local Emulator (optional)

Run against local Firebase emulators instead of your live project:

```bash
firebase emulators:start
```

Then set `VITE_USE_EMULATOR=true` in `.env.local` and restart the dev server.

---

## 🏭 Production Build

```bash
npm run build
npm run preview
```

Deploy the `dist/` folder to Firebase Hosting, Vercel, or any static host.

---

## 🛠 Tech Stack

| Layer          | Library                        |
|----------------|-------------------------------|
| UI framework   | React 18                      |
| Language       | TypeScript 5                  |
| Build tool     | Vite 5                        |
| Database       | Firebase Firestore v10        |
| State          | Zustand 4                     |
| Drag & drop    | @dnd-kit/core + sortable      |
| Animations     | Framer Motion 11              |
| Date utilities | date-fns 3                    |
| Styling        | Plain CSS with custom props   |

---

## 📋 Firestore Data Model

```
tasks/{taskId}
  title:       string
  description: string
  priority:    "high" | "medium" | "low"
  columnId:    "todo" | "inprogress" | "review" | "done"
  deadline:    string  // YYYY-MM-DD
  progress:    number  // 0–100
  tags:        string[]
  assigneeId:  string
  order:       number  // sort position within column
  createdAt:   Timestamp
  updatedAt:   Timestamp
```

---

## 🔐 Security Rules

The included `firestore.rules` requires authenticated users for all reads and writes, and validates required fields and enum values on task creation. Update to suit your auth setup.
