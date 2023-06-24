import { useStore } from "@/app/context";
import { useRouter } from "next/router";
import { useEffect } from "react";

const useAuth = () => {
    const [{ user }] = useStore();
    const router = useRouter();

    useEffect(() => {
        if (!user) {
            router.push('/login');
        }
    }, [user]);

    return user;
}

export default useAuth;