import Head from 'next/head';
import styles from './about.module.scss';
import Contact from '@/components/Contact/Contact';

const About = () => {
    return (
        <>
            <Head>
                <title>About</title>
            </Head>

            <div className={styles.about}>
                <h1 className={styles.about__header}>About us</h1>

                <div className={styles.about__content}>
                    <Contact />
                </div>
            </div>
        </>
    )
}

export default About;