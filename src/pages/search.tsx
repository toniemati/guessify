import { useStore } from '@/app/context';
import Layout from '@/components/Layout';
import useAuth from '@/hooks/useAuth';
import styles from '@/styles/pages/search.module.css';
import { useRouter } from 'next/router';
import { KeyboardEvent, useState } from 'react';

const Search = () => {
    const auth = useAuth();

    console.log(auth);

    const router = useRouter();

    const [{ spotify }] = useStore();
    const [search, setSearch] = useState('');

    const searchAlbums = async (search: string) => {
        try {
            const { albums } = await spotify.searchAlbums(search);

            return albums;
        } catch (e) {
            console.log('albusm', e);
        }
    }

    const searchPlaylists = async (search: string) => {
        try {
            const { playlists } = await spotify.searchPlaylists(search);

            return playlists;
        } catch (e) {
            console.log('playlistsa', e);
        }
    }

    const handleKeyDown = async (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key !== 'Enter') {
            return;
        }

        const albums = await searchAlbums(search);
        const playlists = await searchPlaylists(search);

        console.log({albums, playlists});

        // console.log('xd');

        // router.push('/album/' + search);
        // router.push('/album/' + '2ua5bFkZLZl1lIgKWtYZIz');
        // router.push('/playlist/' + search);
        // router.push('/playlist/' + '0dawUYtGf7s4bMGhB0ZIu5');
    }

    return auth ? (
        <Layout>
            <div className={styles.search}>
                <h2 className={styles.search__header}>Search</h2>

                <div className={styles.search__inputBox}>
                    <input
                        placeholder='Search by playlist/album id'
                        className={styles.search__input}
                        value={search}
                        onInput={e => setSearch((e.target as HTMLInputElement).value)}
                        onKeyDown={handleKeyDown}
                    />
                </div>
            </div>
        </Layout>
    ) : null;
}

export default Search;