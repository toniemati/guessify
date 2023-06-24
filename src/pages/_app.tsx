import { StateProvider } from '@/app/context';
import { initialState, reducer } from '@/app/reducer';
import '@/styles/global.css';
import { AppProps } from 'next/app';

const App = ({ Component, pageProps }: AppProps) => {
    return (
        <StateProvider reducer={reducer} initialState={initialState}>
            <Component {...pageProps} />
        </StateProvider>
    )
}

export default App;