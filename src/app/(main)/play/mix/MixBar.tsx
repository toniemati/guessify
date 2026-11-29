'use client';

import type { MixSourceInfo } from '@/lib/spotify';
import { catalogHref, mixParam, type MixKind } from '@/lib/types';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import styles from './mix.module.scss';

/** The mix's sources as chips, plus "Add more" (back home with this mix loaded) and "Copy link". */
const MixBar = ({ kind, sources }: { kind: MixKind; sources: MixSourceInfo[] }) => {
    const [copied, setCopied] = useState(false);

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // Clipboard blocked: nothing to do, the URL bar still has the link.
        }
    };

    return (
        <div className={styles.bar}>
            <ul className={styles.chips} aria-label="In this mix">
                {sources.map((s) => (
                    <li key={s.id}>
                        <Link
                            href={kind === 'artist' ? catalogHref({ kind, id: s.id, mode: 'all' }) : catalogHref({ kind, id: s.id })}
                            className={styles.chip}
                        >
                            {s.image ? <Image src={s.image} alt="" width={28} height={28} className={styles.chip__img} data-kind={kind} /> : null}
                            {s.name}
                        </Link>
                    </li>
                ))}
            </ul>
            <div className={styles.actions}>
                <Link href={`/?mix=${mixParam({ kind, ids: sources.map((s) => s.id) })}`} className={styles.secondary}>
                    Add more
                </Link>
                <button type="button" className={styles.secondary} onClick={copy} aria-live="polite">
                    {copied ? 'Link copied' : 'Copy link'}
                </button>
            </div>
        </div>
    );
};

export default MixBar;
