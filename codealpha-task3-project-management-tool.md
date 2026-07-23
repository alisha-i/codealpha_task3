# CodeAlpha — Task 3: Project Management Tool
## Detailed Build Prompt

---

## 1. Project Overview

Build a **full-stack collaborative project management tool** (a Trello/Asana-style app) where users can create projects, organize work into boards, assign and track tasks, and communicate through comments — with optional real-time updates and notifications.

**Goal:** A working, deployable app that demonstrates full-stack competency — authentication, relational/document data modeling, REST API design, and a responsive React frontend.

---

## 2. Recommended Tech Stack

Since you're already comfortable with React and Tailwind (from HeartViewer), staying in that ecosystem keeps the learning curve focused on the *backend* pieces that are new:

| Layer | Choice | Why |
|---|---|---|
| Frontend | React (Vite) + Tailwind CSS | You already know this stack |
| State/Data fetching | React Context or Zustand + Axios/TanStack Query | Simple, no over-engineering |
| Backend | Node.js + Express.js | Matches the JS-everywhere flow |
| Database | MongoDB + Mongoose | Flexible schema, fast to prototype boards/tasks |
| Auth | JWT (access + refresh tokens), bcrypt for hashing | Industry-standard, easy to explain in interviews |
| Real-time (bonus) | Socket.IO | Simplest WebSocket abstraction for Express |
| Deployment | Frontend → Vercel/Netlify, Backend → Render/Railway, DB → MongoDB Atlas | Free tiers, fast setup |

*(Django is a valid alternative backend per the internship brief, but Express keeps one language across the stack.)*

---

## 3. Core Feature Breakdown

### 3.1 Authentication System
- Register (name, email, password), Login, Logout
- Passwords hashed with bcrypt; JWT issued on login, stored in httpOnly cookie or localStorage
- Protected routes (frontend route guards + backend middleware)
- "Forgot password" is optional/bonus
- User profile: name, avatar, email

### 3.2 Projects
- User creates a **Project** (name, description, cover color/icon)
- Project has **members** — creator is Admin by default; can invite others by email/username
- Roles: Admin (manage members, delete project), Member (create/edit tasks)
- Dashboard listing all projects the user belongs to

### 3.3 Boards & Task Cards (Kanban)
- Each project has one or more **Boards**
- Each board has **Columns/Lists** (default: To Do, In Progress, Done — user can add/rename/reorder)
- Each column holds **Task Cards**
- Task card fields: title, description, assignee(s), due date, priority (Low/Med/High), labels/tags, status
- Drag-and-drop cards between columns (use `@dnd-kit` or `react-beautiful-dnd`)

### 3.4 Task Detail & Comments
- Clicking a task opens a detail view/modal
- Full description editor, checklist/sub-tasks (bonus), attachments (bonus)
- **Comment thread** per task: author, timestamp, text
- Activity log (optional): "X moved this to Done", "Y assigned Z"

### 3.5 Notifications (Bonus)
- In-app notification bell: assigned to a task, mentioned in a comment, due-date reminders
- Stored in DB, marked read/unread

### 3.6 Real-Time Updates (Bonus)
- Socket.IO rooms per project/board
- Live updates when: a card moves, a comment is posted, a member joins
- Live "who's online / viewing this board" presence indicator (stretch)

---

## 4. Database Schema (MongoDB / Mongoose)

```
User
 ├─ _id
 ├─ name
 ├─ email (unique)
 ├─ passwordHash
 ├─ avatarUrl
 └─ createdAt

Project
 ├─ _id
 ├─ name
 ├─ description
 ├─ owner (User ref)
 ├─ members: [{ user: User ref, role: "admin" | "member" }]
 └─ createdAt

Board
 ├─ _id
 ├─ project (Project ref)
 ├─ name
 └─ columns: [{ _id, name, order }]

Task
 ├─ _id
 ├─ board (Board ref)
 ├─ column (columnId within board)
 ├─ title
 ├─ description
 ├─ assignees: [User ref]
 ├─ priority: "low" | "medium" | "high"
 ├─ dueDate
 ├─ order (for drag position)
 └─ createdAt

Comment
 ├─ _id
 ├─ task (Task ref)
 ├─ author (User ref)
 ├─ text
 └─ createdAt

Notification
 ├─ _id
 ├─ user (User ref)
 ├─ type: "assigned" | "comment" | "due-soon"
 ├─ message
 ├─ read: boolean
 └─ createdAt
```

---

## 5. REST API Endpoints

```
Auth
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/logout
GET    /api/auth/me

Projects
GET    /api/projects              # list user's projects
POST   /api/projects              # create
GET    /api/projects/:id
PATCH  /api/projects/:id
DELETE /api/projects/:id
POST   /api/projects/:id/members  # invite/add member
DELETE /api/projects/:id/members/:userId

Boards
GET    /api/projects/:projectId/boards
POST   /api/projects/:projectId/boards
PATCH  /api/boards/:id            # rename, reorder columns

Tasks
GET    /api/boards/:boardId/tasks
POST   /api/boards/:boardId/tasks
PATCH  /api/tasks/:id             # edit fields, move column/order
DELETE /api/tasks/:id

Comments
GET    /api/tasks/:taskId/comments
POST   /api/tasks/:taskId/comments
DELETE /api/comments/:id

Notifications
GET    /api/notifications
PATCH  /api/notifications/:id/read
```

All routes except `/auth/register` and `/auth/login` go through a JWT-verification middleware.

---

## 6. Socket.IO Events (Bonus Real-Time Layer)

```
Client → Server
 - "join-board"      { boardId }
 - "leave-board"     { boardId }

Server → Client (broadcast to board room)
 - "task:created"    { task }
 - "task:updated"    { task }
 - "task:moved"      { taskId, newColumn, newOrder }
 - "comment:created" { comment }
 - "member:joined"   { user }
```

---

## 7. Frontend Pages / Components

```
/                → Landing / marketing page
/login, /register
/dashboard       → list of user's projects
/project/:id     → project overview + board(s)
/board/:id       → Kanban board (columns + drag-drop cards)
/task/:id        → Task detail modal/drawer (description, comments, assignees)
/settings        → profile settings

Key components:
- Navbar / Sidebar
- ProjectCard, BoardColumn, TaskCard
- TaskDetailModal, CommentList, CommentInput
- MemberAvatarGroup, InviteMemberModal
- NotificationBell + NotificationDropdown
- Toast/alert system for real-time events
```

---

## 8. Suggested Folder Structure

```
project-management-tool/
├── client/                 # React app
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/ (or store/)
│   │   ├── hooks/
│   │   ├── api/            # axios instance + endpoint functions
│   │   └── App.jsx
│   └── package.json
├── server/                 # Express app
│   ├── models/
│   ├── routes/
│   ├── controllers/
│   ├── middleware/         # auth.js, errorHandler.js
│   ├── sockets/            # socket.io handlers
│   ├── config/db.js
│   └── server.js
└── README.md
```

---

## 9. Suggested Build Order (Milestones)

1. **Setup** — repo, Express server, MongoDB connection, React app scaffold, Tailwind config
2. **Auth** — register/login/JWT middleware, protected routes on frontend
3. **Projects CRUD** — create/list/view projects, add members
4. **Boards & Columns** — create default board on project creation, column CRUD
5. **Tasks** — task CRUD, drag-and-drop between columns
6. **Task Detail + Comments** — modal view, comment thread
7. **Polish** — loading states, error handling, responsive layout, dark mode (you already have a ThemeToggle pattern from HeartViewer you can reuse)
8. **Bonus: Notifications** — DB-backed notification model + bell UI
9. **Bonus: Real-time** — Socket.IO integration for live board updates
10. **Deploy** — Atlas + Render/Railway (backend) + Vercel (frontend), update README with live link

---

## 10. Deliverables Checklist (per CodeAlpha submission norms)

- [ ] GitHub repo with clean commit history
- [ ] README with setup instructions, tech stack, and screenshots/GIF of the app
- [ ] Live deployed link (frontend + backend)
- [ ] Short demo video (optional but strengthens submission for LOR/certificate review)
- [ ] `.env.example` file (never commit real secrets)

---

### Notes
- Start with a **single board per project** to keep scope manageable, then generalize to multiple boards if time allows.
- Drag-and-drop reordering (`order` field) is the trickiest part — get task CRUD solid first, then layer DnD on top.
- Real-time and notifications are explicitly marked "Bonus" in the brief — don't let them block your core submission deadline.
