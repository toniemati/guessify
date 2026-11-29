import 'server-only';

import { neon } from '@neondatabase/serverless';
import { env } from './env';

let client: ReturnType<typeof neon> | null = null;

/** Neon HTTP client; use as a tagged template so values are always parameterized. */
export const sql = () => (client ??= neon(env.databaseUrl));
