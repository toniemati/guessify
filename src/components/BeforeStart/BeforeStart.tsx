'use client';

import { useEffect, useEffectEvent, useState } from 'react';
import styles from './beforestart.module.scss';

const BeforeStart = ({ onStart }: { onStart: () => void }) => {
    const [timeToStart, setTimeToStart] = useState(3);
    const start = useEffectEvent(onStart);

    useEffect(() => {
        if (timeToStart < 0) {
            start();
            return;
        }

        const timeout = setTimeout(() => setTimeToStart((prev) => prev - 1), 1000);

        return () => clearTimeout(timeout);
    }, [timeToStart]);

    return (
        <div className={styles.beforeStart} role="status" aria-live="assertive">
            <div className={styles.beforeStart__inner}>
                <span className={styles.beforeStart__label}>Get ready</span>
                {/* key restarts the pop animation on every tick */}
                <span key={timeToStart} className={styles.beforeStart__text}>
                    {timeToStart > 0 ? timeToStart : 'Go'}
                </span>
            </div>
        </div>
    );
};

export default BeforeStart;
