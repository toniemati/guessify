import 'server-only';

const required = (name: string) => {
    const value = process.env[name];

    if (!value) throw new Error(`Missing environment variable ${name} (see .env.example)`);

    return value;
};

export const env = {
    get spotifyClientId() {
        return required('SPOTIFY_CLIENT_ID');
    },
    get databaseUrl() {
        return required('DATABASE_URL');
    },
    hasDatabase: () => !!process.env.DATABASE_URL,
};
