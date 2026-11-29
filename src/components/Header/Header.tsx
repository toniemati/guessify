import Link from 'next/link';
import Logo from '../Logo/Logo';
import styles from './header.module.scss';
import NavLinks from './NavLinks';
import UserMenu, { type HeaderUser } from './UserMenu';

const Header = ({ user }: { user: HeaderUser }) => (
    <header className={styles.header}>
        <div className={styles.header__left}>
            <Link href="/" className={styles.header__brand} aria-label="Guessify home">
                <Logo size={36} />
                <span className={styles.header__brand__name}>
                    Guess<span className={styles.header__brand__accent}>ify</span>
                </span>
            </Link>
        </div>
        <div className={styles.header__right}>
            <NavLinks />
            <UserMenu user={user} />
        </div>
    </header>
);

export default Header;
