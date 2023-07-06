
import styles from '@/styles/components/selectvolume.module.css';
import { useEffect, useState } from 'react';

interface SelectVolumeProps {
    previewTrack: SpotifyApi.TrackObjectFull | null;
    onSelectVolume: (volume: Number) => void
}

const SelectVolume = ({ previewTrack, onSelectVolume }: SelectVolumeProps) => {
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
        audio.src = previewTrack.preview_url;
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
            <input
                type="range"
                value={volume}
                min={0}
                max={1}
                step={0.05}
                onInput={(e) => setVolume(+(e.target as HTMLInputElement).value)}
            />

            <div onClick={() => onSelectVolume(volume)}>select</div>
        </div>
    ) : null;
}

export default SelectVolume;