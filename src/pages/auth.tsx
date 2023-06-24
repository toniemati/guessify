import { useStore } from "@/app/context";
import { ActionType } from "@/app/reducer";
import { getTokenFromUrl } from "@/app/spotify";
import { useRouter } from "next/router";
import { useEffect } from "react";

const Auth = () => {
  const [{ spotify }, dispatch] = useStore();
  const router = useRouter();

  useEffect(() => {
    const { access_token } = getTokenFromUrl();

    if (!access_token) {
      router.push('/login');
    } else {
      spotify.setAccessToken(access_token);

      spotify.getMe().then((user: SpotifyApi.CurrentUsersProfileResponse) => {
        if (user) {
          dispatch({
            type: ActionType.SET_USER,
            payload: user
          });

          return router.push('/');
        }
      })

    }
  }, []);
}

export default Auth;