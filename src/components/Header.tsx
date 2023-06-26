import { useStore } from "@/app/context";
import { ActionType } from "@/app/reducer";
import styles from '@/styles/components/header.module.css';
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/router";
import { useState } from "react";

interface HeaderProps {
    //
}

const Header = (props: HeaderProps) => {
    const [{ user }, dispatch] = useStore();
    const [showUserName, setShowUserName] = useState(true);
    const { asPath: currentPath } = useRouter();

    const handleLogout = () => {
        dispatch({
            type: ActionType.LOGOUT
        });
    }

    return (
        <div className={styles.header}>
            <div className={styles.headerLinks}>
                <Link className={currentPath === '/' ? styles.active : undefined} href='/'>Home</Link>
                <Link className={currentPath === '/game' ? styles.active : undefined} href='/game'>Game</Link>
                <Link className={currentPath === '/stats' ? styles.active : undefined} href='/stats'>Stats</Link>
            </div>

            <div className={styles.headerUser}>
                <div
                    onClick={handleLogout}
                    onMouseOver={() => setShowUserName(false)}
                    onMouseLeave={() => setShowUserName(true)}
                >
                    {showUserName ? user.display_name : 'logout'}
                </div>

                <Image
                    alt={user.display_name}
                    src={user.images[0].url}
                    width={40}
                    height={40}
                />
            </div>
        </div>
    )
}

export default Header;