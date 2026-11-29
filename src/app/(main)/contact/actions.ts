'use server';

import { sql } from '@/lib/db';
import { env } from '@/lib/env';
import { getMe } from '@/lib/spotify';
import { TOPICS, type ContactState } from './topics';

const MAX_PER_HOUR = 5;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function sendMessage(_prev: ContactState, form: FormData): Promise<ContactState> {
    // Honeypot: real users never see or fill this field.
    if (String(form.get('website') ?? '')) return { status: 'sent' };

    const name = String(form.get('name') ?? '').trim();
    const email = String(form.get('email') ?? '').trim();
    const topic = String(form.get('topic') ?? '');
    const message = String(form.get('message') ?? '').trim();
    const values = { name, email, topic, message };

    if (!env.hasDatabase()) {
        return { status: 'error', message: 'Messages can’t be sent yet. Please use GitHub instead.', values };
    }

    const fields: NonNullable<Extract<ContactState, { status: 'error' }>['fields']> = {};
    if (name.length < 2 || name.length > 80) fields.name = 'Enter your name (2–80 characters).';
    if (!EMAIL.test(email) || email.length > 200) fields.email = 'Enter a valid email address.';
    if (!(TOPICS as readonly string[]).includes(topic)) fields.topic = 'Choose a topic.';
    if (message.length < 10 || message.length > 2000) fields.message = 'Write 10–2000 characters.';

    if (Object.keys(fields).length) return { status: 'error', message: 'Check the highlighted fields.', fields, values };

    // The sender is the logged-in Spotify user; never trusted from the form.
    const me = await getMe();

    const [{ recent }] = (await sql()`
        SELECT count(*)::int AS recent FROM messages
        WHERE user_id = ${me.id} AND created_at > now() - interval '1 hour'
    `) as { recent: number }[];

    if (recent >= MAX_PER_HOUR) {
        return { status: 'error', message: 'You’ve sent a few messages already. Try again in an hour.', values };
    }

    await sql()`
        INSERT INTO messages (user_id, name, email, topic, message)
        VALUES (${me.id}, ${name}, ${email}, ${topic}, ${message})
    `;

    return { status: 'sent' };
}
