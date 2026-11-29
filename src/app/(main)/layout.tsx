import Footer from '@/components/Footer/Footer';
import Header from '@/components/Header/Header';
import { getMe } from '@/lib/spotify';
import styles from './layout.module.scss';

export default async function MainLayout({ children }: { children: React.ReactNode }) {
    const user = await getMe();

    return (
        <>
            <Header
                user={{
                    name: user.display_name ?? user.id,
                    image: user.images?.[0]?.url ?? null,
                    url: user.external_urls.spotify,
                }}
            />

            <main className={styles.container}>{children}</main>

            <Footer />
        </>
    );
}
