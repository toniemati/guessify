import '@/styles/globals.css';

import { AppProps } from 'next/app';
import { initialState, reducer } from '@/app/reducer';

import { StateProvider } from '@/app/context';
import LoginProvider from '@/app/loginProvider';
import Layout from './layout';

const App = ({ Component, pageProps }: AppProps) => {
    return (
        <StateProvider reducer={reducer} initialState={{...initialState}}>
            <LoginProvider>
                <Layout>
                    <Component {...pageProps} />
                </Layout>
            </LoginProvider>
        </StateProvider>
    )
}

export default App;