import { env } from '@/lib/env';
import { getMe } from '@/lib/spotify';
import type { Metadata } from 'next';
import ContactForm from './ContactForm';
import styles from './contact.module.scss';

export const metadata: Metadata = { title: 'Contact' };

export default async function Contact() {
    const me = await getMe();

    return (
        <div className={styles.page}>
            <div className={styles.head}>
                <span className={styles.eyebrow}>Contact</span>
                <h1 className={styles.title}>Found a bug or have an idea?</h1>
                <p className={styles.sub}>Send a message here, or open an issue on GitHub.</p>
            </div>

            <div className={styles.layout}>
                <ContactForm name={me.display_name ?? ''} email={me.email ?? ''} available={env.hasDatabase()} />

                <aside className={styles.aside}>
                    <h2 className={styles.aside__title}>Other ways</h2>
                    <a className={styles.aside__link} href="https://github.com/toniemati" target="_blank" rel="noreferrer">
                        GitHub · toniemati
                    </a>
                    <p className={styles.aside__note}>
                        Your Spotify account id is attached to the message so I can look into problems with your games.
                    </p>
                </aside>
            </div>
        </div>
    );
}
