import { StateProvider } from '@/app/context';
import LoginProvider from '@/app/login';
import { initialState, reducer } from '@/app/reducer';
import '@/styles/global.css';
import { AppProps } from 'next/app';

const App = ({ Component, pageProps }: AppProps) => {
    return (
        <StateProvider reducer={reducer} initialState={initialState}>
            <LoginProvider>
                <Component {...pageProps} />
            </LoginProvider>
        </StateProvider>
    )
}

export default App;