'use client';

import { useActionState } from 'react';
import { sendMessage } from './actions';
import { TOPICS, type ContactState } from './topics';
import styles from './contact.module.scss';

const TOPIC_LABELS: Record<(typeof TOPICS)[number], string> = {
    bug: 'Bug report',
    idea: 'Idea',
    question: 'Question',
    other: 'Other',
};

const ContactForm = ({ name, email, available }: { name: string; email: string; available: boolean }) => {
    const [state, action, pending] = useActionState<ContactState, FormData>(sendMessage, { status: 'idle' });

    if (state.status === 'sent') {
        return (
            <div className={styles.sent} role="status">
                <h2 className={styles.sent__title}>Message sent</h2>
                <p>Thanks! I read every message and reply by email when an answer is needed.</p>
            </div>
        );
    }

    const fieldError = state.status === 'error' ? state.fields ?? {} : {};
    const values = state.status === 'error' ? state.values : undefined;

    return (
        <form action={action} className={styles.form} noValidate>
            {!available ? (
                <p className={styles.form__notice}>
                    The contact form isn&apos;t connected yet. Until it is, open an issue on GitHub.
                </p>
            ) : null}

            <div className={styles.row}>
                <label className={styles.field}>
                    <span className={styles.field__label}>Name</span>
                    <input name="name" defaultValue={values?.name ?? name} autoComplete="name" required aria-invalid={!!fieldError.name} />
                    {fieldError.name ? <span className={styles.field__error}>{fieldError.name}</span> : null}
                </label>

                <label className={styles.field}>
                    <span className={styles.field__label}>Email for the reply</span>
                    <input name="email" type="email" defaultValue={values?.email ?? email} autoComplete="email" required aria-invalid={!!fieldError.email} />
                    {fieldError.email ? <span className={styles.field__error}>{fieldError.email}</span> : null}
                </label>
            </div>

            <fieldset className={styles.topics}>
                <legend className={styles.field__label}>Topic</legend>
                <div className={styles.topics__list}>
                    {TOPICS.map((t, i) => (
                        <label key={t} className={styles.topic}>
                            <input type="radio" name="topic" value={t} defaultChecked={values ? values.topic === t : i === 0} />
                            <span>{TOPIC_LABELS[t]}</span>
                        </label>
                    ))}
                </div>
                {fieldError.topic ? <span className={styles.field__error}>{fieldError.topic}</span> : null}
            </fieldset>

            <label className={styles.field}>
                <span className={styles.field__label}>Message</span>
                <textarea name="message" rows={6} maxLength={2000} defaultValue={values?.message} required aria-invalid={!!fieldError.message} />
                {fieldError.message ? <span className={styles.field__error}>{fieldError.message}</span> : null}
            </label>

            {/* Honeypot for bots; hidden from people and assistive tech. */}
            <input type="text" name="website" tabIndex={-1} autoComplete="off" className={styles.honeypot} aria-hidden="true" />

            {state.status === 'error' && !Object.keys(fieldError).length ? (
                <p className={styles.form__error} role="alert">{state.message}</p>
            ) : null}

            <button type="submit" className={styles.submit} disabled={pending || !available}>
                {pending ? 'Sending…' : 'Send message'}
            </button>
        </form>
    );
};

export default ContactForm;
