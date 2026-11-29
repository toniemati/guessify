import PlaylistDetails, { type SourceHero } from '@/components/PlaylistDetails/PlaylistDetails';
import { getMe, getMixSources, getMixTracks, type MixSourceInfo } from '@/lib/spotify';
import { MIN_TRACKS, MIX_MIN_PER_SOURCE, mixSourceId, parseMixParam, type Mix } from '@/lib/types';
import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import Playable from '../Playable';
import { SetupSkeleton } from '../[id]/loading';
import styles from '../[id]/playlist.module.scss';
import MixBar from './MixBar';
import mix from './mix.module.scss';

type Props = { searchParams: Promise<{ s?: string }> };

const mixTitle = (sources: MixSourceInfo[]) => sources.map((s) => s.name).join(', ');

async function load(searchParams: Props['searchParams']) {
    const m = parseMixParam((await searchParams).s);
    const sources = m ? await getMixSources(m.kind, m.ids) : null;
    return m && sources ? { m, sources } : null;
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
    const data = await load(searchParams);
    return { title: data ? `Mix · ${mixTitle(data.sources)}` : 'Mix' };
}

export default async function MixPage({ searchParams }: Props) {
    const data = await load(searchParams);
    if (!data) notFound();
    const { m, sources } = data;

    const hero: SourceHero = {
        eyebrow: `Mix · ${sources.length} ${m.kind === 'artist' ? 'artists' : 'albums'}`,
        title: mixTitle(sources),
        url: sources[0].url,
        description:
            m.kind === 'artist'
                ? 'All songs of every artist; the 10 rounds are shared evenly between them.'
                : 'Songs from every album; the 10 rounds are shared evenly between them.',
        image: null,
        cover: (
            <span className={mix.collage} data-count={sources.length} aria-hidden>
                {sources.slice(0, 4).map((s) => (
                    <span key={s.id} className={mix.collage__cell}>
                        {s.image ? <Image src={s.image} alt="" fill sizes="120px" /> : null}
                    </span>
                ))}
            </span>
        ),
    };

    return (
        <div className={styles.playlist}>
            <PlaylistDetails hero={hero} />
            <MixBar kind={m.kind} sources={sources} />

            <Suspense fallback={<SetupSkeleton />}>
                <MixGame m={m} sources={sources} />
            </Suspense>
        </div>
    );
}

async function MixGame({ m, sources }: { m: Mix; sources: MixSourceInfo[] }) {
    const [tracks, me] = await Promise.all([getMixTracks(m.kind, m.ids), getMe()]);

    const counts = new Map(m.ids.map((id) => [id, 0]));
    tracks.forEach((t) => t.source && counts.set(t.source, (counts.get(t.source) ?? 0) + 1));

    const short = sources.filter((s) => (counts.get(s.id) ?? 0) < MIX_MIN_PER_SOURCE);
    const blockedReason = short.length
        ? `Every ${m.kind} in a mix needs at least ${MIX_MIN_PER_SOURCE} playable songs: ${short
            .map((s) => `${s.name} has ${counts.get(s.id) ?? 0}`)
            .join(', ')}. Remove it or pick another.`
        : tracks.length < MIN_TRACKS
            ? `This mix has only ${tracks.length} playable songs; it needs ${MIN_TRACKS}.`
            : null;

    return (
        <Playable
            sourceId={mixSourceId(m)}
            name={`Mix · ${mixTitle(sources)}`}
            tracks={tracks}
            me={me}
            addedByUsers={{}}
            collaborative={false}
            split
            blockedReason={blockedReason}
        />
    );
}
