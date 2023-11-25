import styles from '@/styles/components/beforestart.module.css';
import { useEffect, useState } from 'react';

const BeforeStart = ({ onStart }: {
    onStart: () => void;
}) => {
    const [timeToStart, setTimeToStart] = useState(3);

    useEffect(() => {
        const interval = setInterval(() => {
            setTimeToStart(prev => {
                if (prev <= 0) {
                    clearInterval(interval);
                    onStart();
                    return prev;
                }

                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    return (
        <div className={styles.beforeStart}>
            <span className={styles.beforeStart__text}>
                {timeToStart}
            </span>
        </div>
    )
}

export default BeforeStart;