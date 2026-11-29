import styles from './likedcover.module.scss';

export type LibraryKind = 'liked' | 'top' | 'recent';

const ICONS: Record<LibraryKind, React.ReactNode> = {
    liked: (
        <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 20.7 10.6 19.4C5.6 14.9 2.3 11.9 2.3 8.2 2.3 5.2 4.6 3 7.5 3c1.7 0 3.3.8 4.5 2 1.2-1.2 2.8-2 4.5-2 2.9 0 5.2 2.2 5.2 5.2 0 3.7-3.3 6.7-8.3 11.2L12 20.7Z" />
        </svg>
    ),
    top: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 20V14M10 20V8M16 20v-9M22 20H2M20 4l-4 4-3-3-5 5" />
        </svg>
    ),
    recent: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2" />
        </svg>
    ),
};

/** Cover art for library sources (Liked Songs, Top tracks, Recently played): icon on a brand gradient. */
const LikedCover = ({ kind = 'liked', size = 'lg' }: { kind?: LibraryKind; size?: 'sm' | 'lg' }) => (
    <span className={styles.likedCover} data-size={size} data-kind={kind} aria-hidden>
        {ICONS[kind]}
    </span>
);

export default LikedCover;
