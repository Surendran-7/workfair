const { neon } = require('@neondatabase/serverless')
require('dotenv').config({ path: '.env.local' })

const sql = neon(process.env.DATABASE_URL)

async function test() {
  try {
    const tasks = await sql`SELECT COUNT(*) as count FROM tasks`;
    console.log('Tasks count:', tasks[0].count);
    const users = await sql`SELECT COUNT(*) as count FROM users`;
    console.log('Users count:', users[0].count);
    const sampleTasks = await sql`SELECT id, title, status FROM tasks LIMIT 5`;
    console.log('Sample tasks:', sampleTasks);
  } catch (e) {
    console.error('Error:', e);
  }
}

test();