import styles from './header.module.scss';

import { useStore } from "@/app/context";
import { useRouter } from "next/router";
import { ActionType } from "@/app/reducer";

import Link from "next/link";
import Image from "next/image";

const Header = () => {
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
                    className={currentPath === '/search' ? styles.active : ''}
                    href='/search'
                >
                    Search
                </Link>
            </div>

            <div
                className={styles.header__user}
                onClick={handleLogout}
                title='Logout'
            >
                <span className={styles.header__user__logout}>
                    logout
                </span>

                {user.images?.length ? (
                    <Image
                        alt={user.display_name ?? 'user image'}
                        src={user.images[0].url}
                        width={40}
                        height={40}
                        className={styles.header__user__image}
                    />
                ) : null}
            </div>
        </div>
    ) : null;
}

export default Header;