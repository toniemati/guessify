import styles from './loading.module.scss';

const Loading = () => {
    return (
        <div className={styles.loading}>
            <div className={styles.loader}/>
        </div>
    )
}

export default Loading