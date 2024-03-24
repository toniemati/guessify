export const authEndpoint = 'https://accounts.spotify.com/authorize';

const redirectUri = 'http://192.168.0.119:3000/auth';
const clientId = '4057279693194c4687eb3c0117ad4cd5';
const scopes = [
    'user-read-currently-playing',
    'user-read-recently-played',
    'user-read-playback-state',
    'user-top-read',
    'user-modify-playback-state',
    'playlist-read-private',
    'playlist-read-collaborative',
];

export const getTokenFromUrl = () => {
    return window.location.hash
        .substring(1)
        .split('&')
        .reduce((acc: any, val) => {
            let parts = val.split('=')

            acc[parts[0]] = decodeURIComponent(parts[1]);

            return acc;
        }, {});
};

export const loginUrl = `${authEndpoint}?client_id=${clientId}&redirect_uri=${redirectUri}&scope=${scopes.join('%20')}&response_type=token&show_dialog=true`;