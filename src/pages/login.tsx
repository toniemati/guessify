import { useStore } from '@/app/context';
import { ActionType } from '@/app/reducer';
import { loginUrl } from '@/app/spotify';
import { useRouter } from 'next/router';
import React from 'react'

const Login = () => {
  const [_, dispatch] = useStore();
  const router = useRouter();

  const handleLogin = () => {
    dispatch({
      type: ActionType.SET_USER,
      payload: {
        name: 'toni',
        age: 23
      }
    });

    router.push('/');
  }

  return (
    <div>
      <a href={loginUrl}>Login with spotify</a>
    </div>
  )
}

export default Login;