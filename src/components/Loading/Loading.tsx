import styles from './loading.module.scss';

const Loading = () => (
    <div className={styles.loading} role="status" aria-label="Loading">
        <div className={styles.loader} />
    </div>
);

export default Loading;
