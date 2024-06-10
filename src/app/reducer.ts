import SpotifyWebApi from "spotify-web-api-js";

export interface StateInterface {
    spotify: SpotifyWebApi.SpotifyWebApiJs;
    userPlaylists: SpotifyApi.PlaylistObjectSimplified[];
    user: SpotifyApi.CurrentUsersProfileResponse | null;
}

export const initialState: StateInterface = {
    spotify: new SpotifyWebApi(),
    userPlaylists: [],
    user: null,
}

export enum ActionType {
    SET_USER = 'SET_USER',
    SET_USER_PLAYLISTS = 'SET_USER_PLAYLISTS',
    LOGOUT = 'LOGOUT'
}

export const reducer = (state: StateInterface, { type, payload }: {
    type: ActionType;
    payload: any;
}) => {
    // console.log(`🥓 ${type}:`, payload);

    switch (type) {
        case ActionType.SET_USER:
            return {
                ...state,
                user: payload
            }

        case ActionType.SET_USER_PLAYLISTS:
            return {
                ...state,
                userPlaylists: payload
            }

        case ActionType.LOGOUT:
            window.location.href = '/login';
            localStorage.removeItem('spotify');

            return { ...initialState }

        default:
            return state;
    }
}