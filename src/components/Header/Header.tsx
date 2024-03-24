import styles from './header.module.scss';

import { useStore } from "@/app/context";
import { useRouter } from "next/router";
import { ActionType } from "@/app/reducer";

import Link from "next/link";
import Image from "next/image";
import { useRef, useState } from 'react';
import useOutsideClick from '@/app/useOutsideClick';

const Header = () => {
    const [showMenu, setShowMenu] = useState(false);

    const userRef = useRef<HTMLDivElement>(null);

    useOutsideClick(userRef, () => setShowMenu(false))

    const [{ user }, dispatch] = useStore();
    const { asPath: currentPath } = useRouter();

    const handleLogout = () => {
        dispatch({
            type: ActionType.LOGOUT
        });
    }

    return user ? (
        <div className={styles.header}>
            <div className={styles.header__links}>
                <Link
                    className={currentPath === '/' ? styles.active : ''}
                    href='/'
                >
                    Home
                </Link>

                <Link
                    className={currentPath === '/stats' ? styles.active : ''}
                    href='/stats'
                >
                    Stats
                </Link>

                <Link
                    className={currentPath === '/about' ? styles.active : ''}
                    href='/about'
                >
                    About
                </Link>
            </div>

            <div
                className={styles.header__user}
                onClick={() => setShowMenu(prev => !prev)}
                ref={userRef}
            >
                {user.images?.length ? (
                    <Image
                        alt={user.display_name ?? 'User image'}
                        src={user.images[0].url}
                        width={40}
                        height={40}
                        className={styles.header__user__image}
                    />
                ) : null}

                {showMenu ? (
                    <div className={styles.header__user__menu}>
                        <div className={styles.header__user__menu__item}>Account</div>

                        <Link
                            href={user.external_urls.spotify}
                            target='_blank'
                            className={styles.header__user__menu__item}
                        >
                            Profile
                        </Link>

                        <div className={styles.header__user__menu__item}>Settings</div>

                        <div className={styles.header__user__menu__br} />

                        <div
                            className={styles.header__user__menu__item}
                            onClick={handleLogout}
                        >
                            Logout
                        </div>
                    </div>
                ) : null}
            </div>
        </div>
    ) : null;
}

export default Header;