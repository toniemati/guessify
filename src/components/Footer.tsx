import { useStore } from "@/app/context";

const Footer = () => {
    const [{ user }] = useStore();

    return user ? (
        <div>Footer</div>
    ) : null;
}

export default Footer;