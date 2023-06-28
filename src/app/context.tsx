import { Context, ContextType, createContext, useContext, useReducer } from 'react';
import { StateInterface } from './reducer';

interface StateProviderProps {
    reducer: any;
    initialState: StateInterface;
    children: React.ReactNode;
}

export const StateContext = createContext<any>(null);

export const StateProvider = ({ reducer, initialState, children }: StateProviderProps) => {
    return (
        <StateContext.Provider value={useReducer(reducer, initialState)}>
            {children}
        </StateContext.Provider>
    );
}

const s = (): String => {
    return '';
}

export const useStore = (): [StateInterface, any] => useContext(StateContext);