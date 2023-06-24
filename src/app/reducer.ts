import SpotifyWebApi from "spotify-web-api-js";

export interface StateInterface {
    spotify: SpotifyWebApi.SpotifyWebApiJs;
    user: string | null;
}

export const initialState: StateInterface = {
    spotify: new SpotifyWebApi(),
    user: null
}

interface ActionInterface {
    type: ActionType;
    payload: any;
}

export enum ActionType {
    SET_USER = 'SET_USER',
}

export const reducer = (state: StateInterface, { type, payload }: ActionInterface) => {
    console.log(`🥓 ${type}:`, payload);

    switch (type) {
        case ActionType.SET_USER:
            return {
                ...state,
                user: payload
            }

        default:
            return state;
    }
}