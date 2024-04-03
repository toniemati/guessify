import { useStore } from '@/app/context';
import styles from './login.module.scss';

import { loginUrl } from '@/app/spotify';
import Head from 'next/head';
import { useEffect } from 'react';

const Login = () => {
    const [{ user }] = useStore();

    useEffect(() => {
        if (user) {
            window.location.href = '/';
        }
    }, [user]);

    return (
        <>
            <Head>
                <title>Login via spotify</title>
            </Head>

            {!user ? (
                <div className={styles.login}>
                    <a
                        className={styles.login__link}
                        href={loginUrl}
                    >
                        Login with Spotify
                    </a>
                </div>
            ) : null}
        </>
    )
}

export default Login;