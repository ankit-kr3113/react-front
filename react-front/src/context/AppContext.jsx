import React, { createContext, useReducer, useEffect } from 'react';
import { HttpClient } from '../utils/HttpClient.js';
import { Session } from '../utils/Session.js';

const initialState = {
  user: null,
  session: new Session(),
  httpClient: null,
  isAuthenticated: false,
  isLoading: true
};

initialState.httpClient = new HttpClient(initialState.session);

const AppContext = createContext();

function appReducer(state, action) {
  switch (action.type) {
    case 'SET_USER':
      return {
        ...state,
        user: action.payload,
        isAuthenticated: !!action.payload,
        isLoading: false
      };
    case 'LOGOUT':
      state.session.reset();
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false
      };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  useEffect(() => {
    async function checkSession() {
      try {
        state.session.init();
        if (state.session.isConnected()) {
          const user = await state.httpClient.get('/api/v1/me');
          dispatch({ type: 'SET_USER', payload: user });
        } else {
          dispatch({ type: 'LOGOUT' });
        }
      } catch (e) {
        console.error('Session check failed', e);
        dispatch({ type: 'LOGOUT' });
      }
    }
    checkSession();
  }, [state.session, state.httpClient]);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export { AppContext };
