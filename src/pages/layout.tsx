import styles from '@/styles/layout.module.scss';

import Footer from "../components/Footer/Footer";
import Header from "../components/Header/Header";

const Layout = ({ children }: {
    children: React.ReactNode;
}) => {
    return (
        <>
            <Header />

            <main className={styles.container}>
                {children}
            </main>

            <Footer />
        </>
    );
}

export default Layout;