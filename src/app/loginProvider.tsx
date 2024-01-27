import { useRouter } from "next/router";
import { useEffect } from "react";
import { useStore } from "./context";
import { ActionType } from "./reducer";

type SpotifyType = {
    access_token?: string;
    expires_on?: number;
}

const LoginProvider = ({ children }: {
    children: React.ReactNode
}) => {
    const [{ spotify }, dispatch] = useStore();
    const router = useRouter();

    useEffect(() => {
        const setAccessToken = async (token: string) => {
            spotify.setAccessToken(token);

            spotify.getMe().then((user: SpotifyApi.CurrentUsersProfileResponse) => {
                dispatch({
                    type: ActionType.SET_USER,
                    payload: user
                });
            });
        }

        const spotifyData: SpotifyType = JSON.parse(localStorage.getItem('spotify') ?? '{}');

        const now = Date.now();
        const { expires_on, access_token } = spotifyData;

        if (!expires_on || !access_token || expires_on <= now) {
            router.push('/login');
        } else {
            setAccessToken(access_token);
        }
    }, []);

    return children;
}

export default LoginProvider;