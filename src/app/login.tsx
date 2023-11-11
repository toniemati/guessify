import { useRouter } from "next/router";
import { useEffect } from "react";
import { useStore } from "./context";
import { ActionType } from "./reducer";

type SpotifyType = {
    access_token: string;
    expires_on: number;
}

const LoginProvider = ({ children }: {
    children: React.ReactNode
}) => {
    const [{ spotify }, dispatch] = useStore();
    const router = useRouter();

    useEffect(() => {
        const spotifyData: SpotifyType = JSON.parse(localStorage.getItem('spotify') ?? '{}');

        const now = Date.now();
        const expires = spotifyData.expires_on;

        if (!Object.keys(spotifyData).length || expires <= now) {
            router.push('/login');
        } else {
            spotify.setAccessToken(spotifyData.access_token);

            spotify.getMe().then((user: SpotifyApi.CurrentUsersProfileResponse) => {
                dispatch({
                    type: ActionType.SET_USER,
                    payload: user
                });
            });
        }
    }, []);

    return children;
}

export default LoginProvider;