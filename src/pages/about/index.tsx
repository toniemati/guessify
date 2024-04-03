import Head from 'next/head';
import styles from './about.module.scss';

const About = () => {
    return (
        <>
            <Head>
                <title>About</title>
            </Head>

            <div className={styles.about}>
                <h1 className={styles.about__header}>About us</h1>

                <div className={styles.about__content}>
                    about content
                </div>
            </div>
        </>
    )
}

export default About;