'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './header.module.scss';

const icon = (d: string) => (
    <svg className={styles.header__links__icon} viewBox="0 0 24 24" aria-hidden="true">
        <path d={d} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const LINKS = [
    { href: '/', label: 'Home', mobileOnly: true, icon: icon('M3 11.5 12 4l9 7.5M5.5 9.5V20h13V9.5') },
    { href: '/leaderboard', label: 'Leaderboard', icon: icon('M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4ZM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3') },
    { href: '/how-to-play', label: 'How to play', icon: icon('M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z') },
    { href: '/about', label: 'About', icon: icon('M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 11v5M12 8h.01') },
];

// Inline in the header on wide screens; a bottom tab bar on phones (see header.module.scss).
const NavLinks = () => {
    const pathname = usePathname();

    return (
        <nav className={styles.header__links} aria-label="Main">
            {LINKS.map(({ href, label, icon, mobileOnly }) => {
                const active = href === '/' ? pathname === '/' : pathname.startsWith(href);

                return (
                    <Link
                        key={href}
                        href={href}
                        className={[active ? styles.active : '', mobileOnly ? styles.mobileOnly : ''].join(' ').trim() || undefined}
                        aria-current={active ? 'page' : undefined}
                    >
                        {icon}
                        <span>{label}</span>
                    </Link>
                );
            })}
        </nav>
    );
};

export default NavLinks;
