import { createContext, useContext, useReducer } from 'react';
import { StateInterface } from './reducer';

export const StateContext = createContext<any>(null);

export const StateProvider = ({ reducer, initialState, children }: {
    reducer: any;
    initialState: StateInterface;
    children: React.ReactNode;
}) => {
    return (
        <StateContext.Provider value={useReducer(reducer, { ...initialState })}>
            {children}
        </StateContext.Provider>
    );
}

export const useStore = (): [StateInterface, any] => useContext(StateContext);