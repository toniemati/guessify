import SpotifyWebApi from "spotify-web-api-js";

export interface StateInterface {
    spotify: SpotifyWebApi.SpotifyWebApiJs;
    user: SpotifyApi.CurrentUsersProfileResponse | null;
    playlists: SpotifyApi.PlaylistObjectSimplified[];
}

export const initialState: StateInterface = {
    spotify: new SpotifyWebApi(),
    user: null,
    playlists: [], // TODO do wywalenia playlisty
}

interface ActionInterface {
    type: ActionType;
    payload: any;
}

export enum ActionType {
    SET_USER = 'SET_USER',
    SET_PLAYLISTS = 'SET_PLAYLISTS',
    LOGOUT = 'LOGOUT'
}

export const reducer = (state: StateInterface, { type, payload }: ActionInterface) => {
    console.log(`🥓 ${type}:`, payload);

    switch (type) {
        case ActionType.SET_USER:
            return {
                ...state,
                user: payload
            }

        case ActionType.SET_PLAYLISTS:
            return {
                ...state,
                playlists: payload
            }

        case ActionType.LOGOUT:
            return {}

        default:
            return state;
    }
}