'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import styles from './header.module.scss';

export type HeaderUser = { name: string; image: string | null; url: string };

const UserMenu = ({ user }: { user: HeaderUser }) => {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) return;

        const onClick = (e: MouseEvent) => {
            if (!ref.current?.contains(e.target as Node)) setOpen(false);
        };
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);

        window.addEventListener('click', onClick);
        window.addEventListener('keydown', onKey);

        return () => {
            window.removeEventListener('click', onClick);
            window.removeEventListener('keydown', onKey);
        };
    }, [open]);

    return (
        <div className={styles.header__user} ref={ref}>
            <button
                type="button"
                className={styles.header__user__button}
                onClick={() => setOpen((prev) => !prev)}
                aria-haspopup="menu"
                aria-expanded={open}
                title={user.name}
                aria-label={`Account menu for ${user.name}`}
            >
                {user.image ? (
                    <Image alt={user.name} src={user.image} width={40} height={40} className={styles.header__user__image} />
                ) : (
                    <span className={styles.header__user__initial}>{user.name.charAt(0).toUpperCase()}</span>
                )}
            </button>

            {open ? (
                <div className={styles.header__user__menu} role="menu">
                    <div className={styles.header__user__menu__name}>{user.name}</div>

                    <div className={styles.header__user__menu__br} />

                    <a href={user.url} target="_blank" rel="noopener noreferrer" className={styles.header__user__menu__item} role="menuitem">
                        Spotify profile
                    </a>

                    <div className={styles.header__user__menu__br} />

                    <form method="post" action="/api/auth/logout">
                        <button type="submit" className={styles.header__user__menu__item} role="menuitem">
                            Logout
                        </button>
                    </form>
                </div>
            ) : null}
        </div>
    );
};

export default UserMenu;
