// Applies db/schema.sql. Usage: npm run db:migrate (reads DATABASE_URL from .env.local)
import { neon } from '@neondatabase/serverless';
import { readFile } from 'node:fs/promises';

const url = process.env.DATABASE_URL;

if (!url) {
    console.error('DATABASE_URL is not set. Run `vercel env pull .env.local` first.');
    process.exit(1);
}

const sql = neon(url);
const schema = await readFile(new URL('../db/schema.sql', import.meta.url), 'utf8');

for (const statement of schema.split(';').map((s) => s.trim()).filter(Boolean)) {
    await sql.query(statement);
}

console.log('Database schema is up to date.');
