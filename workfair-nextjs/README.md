# WorkFair — Team Equity Platform
### Built with Next.js 14 + Neon PostgreSQL + Claude AI

---

## 🚀 Setup in 3 steps

### Step 1 — Install dependencies
```bash
cd workfair-nextjs
npm install
```

### Step 2 — Initialize the database
This creates all tables and seeds demo data into your Neon database:
```bash
npm run db:init
```

You should see:
```
✅ users table
✅ teams table
✅ team_members table
✅ tasks table
✅ complaints table
✅ notifications table
🌱 Seeding demo data...
✅ demo users seeded (password: password123)
✅ demo tasks seeded
🎉 Database ready!
```

### Step 3 — Start the app
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 🔑 Demo Login
| Email | Password | Role |
|-------|----------|------|
| arjun@workfair.com | password123 | Team Member |
| priya@workfair.com | password123 | Team Lead |
| rajan@workfair.com | password123 | Team Member |

---

## 🤖 Enable AI Chatbot
Add your Claude API key to `.env.local`:
```
ANTHROPIC_API_KEY=sk-ant-your-key-here
```
Get a key at: https://console.anthropic.com

---

## 📁 Project Structure
```
workfair-nextjs/
├── app/
│   ├── api/
│   │   ├── auth/login/     → POST login
│   │   ├── auth/register/  → POST register
│   │   ├── auth/me/        → GET current user, DELETE logout
│   │   ├── tasks/          → GET all tasks, POST create
│   │   ├── tasks/[id]/     → PATCH confirm/flag/move, DELETE
│   │   ├── users/          → GET all team members with scores
│   │   ├── complaints/     → GET/POST safety complaints
│   │   ├── notifications/  → GET/PATCH notifications
│   │   └── chat/           → POST AI chat (Claude API)
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── LoginPage.tsx       → Login & Register UI
│   ├── Dashboard.tsx       → Main layout with sidebar
│   ├── HomeView.tsx        → Home dashboard
│   ├── KanbanBoard.tsx     → Kanban board with confirm/flag
│   └── views.tsx           → Tasks, Reports, Safety, ChatBot, AddTaskModal
├── lib/
│   ├── db.ts               → Neon database connection
│   ├── db-init.js          → Schema + seed script
│   └── auth.ts             → JWT auth utilities
├── .env.local              → Your secrets (never commit this!)
└── README.md
```

---

## 🗄️ Database Schema
- **users** — name, email, role, department, work_score
- **teams** — team name, description
- **team_members** — links users to teams
- **tasks** — title, status, priority, assignee, confirmer, score
- **complaints** — anonymous safety reports
- **notifications** — real-time alerts for confirmations/flags

---

## ✨ Features
- 🔐 JWT authentication (login / register)
- 📋 Kanban board (Todo → In Progress → Review → Done)
- ✅ Peer task confirmation with score awards
- 🚩 Task flagging with score deductions
- 📊 Team equity analytics & leaderboard
- 🛡️ Anonymous safety complaint filing
- 🤖 AI chatbot powered by Claude API
- 🗄️ All data persisted in Neon PostgreSQL
