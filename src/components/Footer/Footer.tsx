import { useStore } from "@/app/context";
import styles from './footer.module.scss';

const Footer = () => {
    const [{ user }] = useStore();

    return user ? (
        <div className={styles.footer}>Mateusz Kasprzak © 2024</div>
    ) : null;
}

export default Footer;