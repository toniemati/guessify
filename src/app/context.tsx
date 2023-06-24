import { createContext, useContext, useReducer } from 'react';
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

export const useStore = () => useContext(StateContext);