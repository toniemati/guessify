import GameLauncher from '@/components/GameLauncher/GameLauncher';
import Insights from '@/components/Insights/Insights';
import TracksList, { type AddedByUser } from '@/components/TracksList/TracksList';
import { getInsights } from '@/lib/insights';
import { toGameTrack, type PlayableTrack } from '@/lib/types';
import styles from './[id]/playlist.module.scss';

/** Setup panel + insights + (collapsed) track list, shared by every game source page. */
export default function Playable({ sourceId, name, tracks, me, addedByUsers, collaborative, split, blockedReason }: {
    sourceId: string;
    name: string;
    tracks: PlayableTrack[];
    me: SpotifyApi.CurrentUsersProfileResponse;
    addedByUsers: Record<string, AddedByUser>;
    collaborative: boolean;
    split?: boolean;
    blockedReason?: string | null;
}) {
    // `product` is missing only if the token lacks user-read-private; don't block in that case.
    const premium = me.product === undefined || me.product === 'premium';
    const insights = getInsights(tracks, collaborative);

    return (
        <>
            <GameLauncher sourceId={sourceId} sourceName={name} tracks={tracks.map(toGameTrack)} premium={premium} split={split} blockedReason={blockedReason} />

            <div className={styles.panels}>
                {tracks.length ? (
                    <Insights data={insights} adderName={insights.topAdder ? addedByUsers[insights.topAdder.id]?.name : undefined} />
                ) : null}

                {/* Collapsed by default: the list would spoil the answers. */}
                <details className={styles.tracks}>
                    <summary>
                        <span>Show tracks ({tracks.length})</span>
                        <span className={styles.tracks__note}>contains spoilers</span>
                    </summary>
                    <div className={styles.tracks__body}>
                        <TracksList tracks={tracks} addedByUsers={addedByUsers} collaborative={collaborative} />
                    </div>
                </details>
            </div>
        </>
    );
}
