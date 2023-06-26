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
      //* setting access token
      spotify.setAccessToken(access_token);

      //* get loged user data
      spotify.getMe().then((user: SpotifyApi.CurrentUsersProfileResponse) => {
        dispatch({
          type: ActionType.SET_USER,
          payload: user
        });

        spotify.getUserPlaylists(user.id, { limit: 50, offset: 0 }).then((response: SpotifyApi.ListOfUsersPlaylistsResponse) => {
          dispatch({
            type: ActionType.SET_PLAYLISTS,
            payload: response.items
          });

          router.push('/');
        });
      });
    }
  }, []);
}

export default Auth;