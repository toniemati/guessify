import { getTokenFromUrl } from "@/app/spotify";
import { useRouter } from "next/router";
import { useEffect } from "react";

const Auth = () => {
    const router = useRouter();

    useEffect(() => {
        const { access_token, expires_in } = getTokenFromUrl();

        if (!access_token) {
            router.push('/login');
        } else {
            localStorage.clear();

            localStorage.setItem('spotify', JSON.stringify({
                access_token,
                expires_on: Date.now() + (expires_in * 1000)
            }));

            router.push('/');
        }
    }, []);
}

export default Auth;