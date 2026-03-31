// Run with: node lib/db-init.js
const { neon } = require('@neondatabase/serverless')
require('dotenv').config({ path: '.env.local' })

const sql = neon(process.env.DATABASE_URL)

async function init() {
  console.log('🚀 Initializing WorkFair database...')

  // USERS
  await sql`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(150) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      department VARCHAR(100),
      role VARCHAR(50) DEFAULT 'Team Member',
      avatar_color VARCHAR(20) DEFAULT '#5b6af0',
      work_score INTEGER DEFAULT 0,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `
  console.log('✅ users table')

  // TEAMS
  await sql`
    CREATE TABLE IF NOT EXISTS teams (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      description TEXT,
      created_by INTEGER REFERENCES users(id),
      created_at TIMESTAMP DEFAULT NOW()
    )
  `
  console.log('✅ teams table')

  // TEAM MEMBERS
  await sql`
    CREATE TABLE IF NOT EXISTS team_members (
      id SERIAL PRIMARY KEY,
      team_id INTEGER REFERENCES teams(id) ON DELETE CASCADE,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      joined_at TIMESTAMP DEFAULT NOW(),
      UNIQUE(team_id, user_id)
    )
  `
  console.log('✅ team_members table')

  // TASKS
  await sql`
    CREATE TABLE IF NOT EXISTS tasks (
      id SERIAL PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      description TEXT,
      assignee_id INTEGER REFERENCES users(id),
      confirmer_id INTEGER REFERENCES users(id),
      team_id INTEGER REFERENCES teams(id),
      status VARCHAR(50) DEFAULT 'todo',
      priority VARCHAR(20) DEFAULT 'medium',
      tag VARCHAR(50),
      effort VARCHAR(20) DEFAULT 'medium',
      hours_spent NUMERIC(5,1),
      score_value INTEGER DEFAULT 0,
      due_date DATE,
      confirmed_at TIMESTAMP,
      flagged BOOLEAN DEFAULT FALSE,
      flag_reason TEXT,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    )
  `
  console.log('✅ tasks table')

  // COMPLAINTS
  await sql`
    CREATE TABLE IF NOT EXISTS complaints (
      id SERIAL PRIMARY KEY,
      reporter_id INTEGER REFERENCES users(id),
      complaint_type VARCHAR(100) NOT NULL,
      severity VARCHAR(20) DEFAULT 'medium',
      description TEXT NOT NULL,
      routed_to VARCHAR(100) DEFAULT 'HR Department',
      status VARCHAR(50) DEFAULT 'submitted',
      submitted_at TIMESTAMP DEFAULT NOW(),
      resolved_at TIMESTAMP
    )
  `
  console.log('✅ complaints table')

  // NOTIFICATIONS
  await sql`
    CREATE TABLE IF NOT EXISTS notifications (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id),
      message TEXT NOT NULL,
      type VARCHAR(50),
      read BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `
  console.log('✅ notifications table')

  // SEED DEMO DATA
  console.log('\n🌱 Seeding demo data...')

  const bcrypt = require('bcryptjs')
  const hash = await bcrypt.hash('password123', 10)

  // Seed users
  await sql`
    INSERT INTO users (name, email, password_hash, department, role, avatar_color, work_score)
    VALUES
      ('Arjun Kumar',   'arjun@workfair.com',  ${hash}, 'IT', 'Team Member', '#5b6af0', 847),
      ('Priya Sharma',  'priya@workfair.com',  ${hash}, 'IT', 'Team Lead',   '#7c4dff', 1024),
      ('Rajan Joshi',   'rajan@workfair.com',  ${hash}, 'IT', 'Team Member', '#10b981', 512),
      ('Meena Krishnan','meena@workfair.com',  ${hash}, 'IT', 'Team Member', '#f59e0b', 690),
      ('Dev Menon',     'dev@workfair.com',    ${hash}, 'IT', 'Team Member', '#ef4444', 340)
    ON CONFLICT (email) DO NOTHING
  `
  console.log('✅ demo users seeded (password: password123)')

  // Seed team
  await sql`
    INSERT INTO teams (name, description, created_by)
    VALUES ('Alpha Squad', 'IT Division — Sprint Q1 2026', 2)
    ON CONFLICT DO NOTHING
  `

  const teams = await sql`SELECT id FROM teams LIMIT 1`
  const teamId = teams[0]?.id
  const users = await sql`SELECT id FROM users ORDER BY id`

  if (teamId && users.length) {
    for (const u of users) {
      await sql`
        INSERT INTO team_members (team_id, user_id)
        VALUES (${teamId}, ${u.id})
        ON CONFLICT DO NOTHING
      `
    }
    console.log('✅ team members seeded')

    // Seed tasks
    const [arjun, priya, rajan, meena, dev] = users
    await sql`
      INSERT INTO tasks (title, description, assignee_id, confirmer_id, team_id, status, priority, tag, hours_spent, score_value, due_date, confirmed_at)
      VALUES
        ('API Integration Sprint', 'Integrate third-party payment and notifications APIs.', ${arjun.id}, ${priya.id}, ${teamId}, 'done', 'high', 'Dev', 6, 120, NOW() - INTERVAL '2 days', NOW() - INTERVAL '1 day'),
        ('Sprint Planning Meeting', 'Plan Q1 sprint objectives and assign tasks.', ${arjun.id}, ${priya.id}, ${teamId}, 'done', 'low', 'Dev', 1.5, 30, NOW() - INTERVAL '6 days', NOW() - INTERVAL '5 days'),
        ('Bug Fix: Login Module', 'Fix race condition in JWT refresh logic.', ${arjun.id}, ${rajan.id}, ${teamId}, 'done', 'medium', 'Dev', 4, 80, NOW() - INTERVAL '4 days', NOW() - INTERVAL '3 days'),
        ('Database Schema Review', 'Optimize indexes and foreign keys.', ${arjun.id}, ${priya.id}, ${teamId}, 'in_progress', 'medium', 'Dev', 3, 0, NOW() + INTERVAL '1 day', NULL),
        ('Client Report Draft', 'Prepare Q1 results summary report.', ${arjun.id}, ${meena.id}, ${teamId}, 'todo', 'low', 'Design', 2, 0, NOW() - INTERVAL '4 days', NULL),
        ('Implement JWT Middleware', 'Set up token validation for all API routes.', ${arjun.id}, ${priya.id}, ${teamId}, 'todo', 'high', 'Dev', NULL, 0, NOW() - INTERVAL '2 days', NULL),
        ('UI Design Mockups', 'Create Figma screens for new onboarding flow.', ${priya.id}, ${arjun.id}, ${teamId}, 'review', 'medium', 'Design', 5, 0, NOW(), NULL),
        ('API Documentation', 'Write OpenAPI docs for v2 endpoints.', ${rajan.id}, ${arjun.id}, ${teamId}, 'review', 'low', 'Dev', 2, 0, NOW() - INTERVAL '1 day', NULL),
        ('Security Audit Report', 'Preliminary findings from endpoint review.', ${rajan.id}, ${priya.id}, ${teamId}, 'review', 'high', 'QA', 4, 0, NOW() - INTERVAL '1 day', NULL),
        ('Figma Design System', 'Set up component library and tokens.', ${meena.id}, ${priya.id}, ${teamId}, 'done', 'medium', 'Design', 6, 60, NOW() - INTERVAL '8 days', NOW() - INTERVAL '7 days')
      ON CONFLICT DO NOTHING
    `
    console.log('✅ demo tasks seeded')

    // Seed complaints
    await sql`
      INSERT INTO complaints (reporter_id, complaint_type, severity, description, routed_to, status, submitted_at)
      VALUES
        (${arjun.id}, 'Workload Discrimination', 'medium', 'Anonymous complaint about uneven task distribution.', 'HR Department', 'in_review', NOW() - INTERVAL '16 days'),
        (${arjun.id}, 'Verbal Misconduct', 'high', 'Anonymous complaint about inappropriate language in meeting.', 'HR Department', 'resolved', NOW() - INTERVAL '41 days')
      ON CONFLICT DO NOTHING
    `
    console.log('✅ demo complaints seeded')

    // Seed notifications
    await sql`
      INSERT INTO notifications (user_id, message, type)
      VALUES
        (${arjun.id}, 'Priya confirmed your task "API Integration Sprint" (+120pts)', 'confirm'),
        (${arjun.id}, 'Your task "Client Report Draft" was flagged for review (-20pts)', 'flag'),
        (${arjun.id}, 'Rajan needs you to confirm "API Documentation"', 'pending')
      ON CONFLICT DO NOTHING
    `
    console.log('✅ demo notifications seeded')
  }

  console.log('\n🎉 Database ready! Run: npm run dev')
  console.log('📧 Login: arjun@workfair.com / password123')
  process.exit(0)
}

init().catch(e => { console.error('❌', e); process.exit(1) })
