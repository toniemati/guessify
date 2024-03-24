import { Track } from '@/pages/playlist/[id]';
import styles from './selectvolume.module.scss';
import { useEffect, useState } from 'react';

const SelectVolume = ({ previewTrack, onSelectVolume }: {
    previewTrack: Track | null;
    onSelectVolume: (volume: number) => void
}) => {
    const [volume, setVolume] = useState(0.05);
    const [audio, setAudio] = useState(new Audio);

    useEffect(() => {
        audio.volume = volume;
    }, [volume]);

    useEffect(() => {
        if (!previewTrack) {
            return;
        }

        audio.volume = volume;
        audio.src = previewTrack.track.preview_url;
        audio.play();

        audio.onended = () => {
            audio.play();
        }

        return () => {
            audio.pause();
        }
    }, [previewTrack]);

    return previewTrack ? (
        <div className={styles.selectVolume}>
            <div className={styles.selectVolume__text}>
                Select volume
            </div>

            <div className={styles.selectVolume__volume}>
                {volume}
                <input
                    className={styles.selectVolume__input}
                    type='range'
                    value={volume}
                    min={0}
                    max={1}
                    step={0.01}
                    onInput={(e) => setVolume(+(e.target as HTMLInputElement).value)}
                />

                <div
                    className={styles.selectVolume__button}
                    onClick={() => onSelectVolume(volume)}
                >
                    select
                </div>
            </div>
        </div>
    ) : null;
}

export default SelectVolume;