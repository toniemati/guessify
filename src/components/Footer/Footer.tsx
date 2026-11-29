import Link from 'next/link';
import styles from './footer.module.scss';

const Footer = () => (
    <footer className={styles.footer}>
        <nav className={styles.footer__links} aria-label="Footer">
            <Link href="/about">About</Link>
            <Link href="/how-to-play">How to play</Link>
            <Link href="/contact">Contact</Link>
        </nav>
        <p>
            <span className={styles.footer__brand}>Guessify</span> · Mateusz Kasprzak © {new Date().getFullYear()}
        </p>
    </footer>
);

export default Footer;
