import { loginUrl } from '@/app/spotify';
import styles from '@/styles/pages/login.module.css';

const Login = () => {
  return (
    <div className={styles.login}>
      <a
        className={styles.loginLink}
        href={loginUrl}
      >
        Login with Spotify
      </a>
    </div>
  )
}

export default Login;