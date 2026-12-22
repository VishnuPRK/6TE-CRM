import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import { createActions } from './actions';
import { reducer } from './reducer';
import { createSeed, SEED_VERSION } from './seed';

const STORAGE_KEY = 'site-crm/data';

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved?.version === SEED_VERSION) return saved;
  } catch {
    // Storage unavailable or corrupt: start from demo data.
  }
  return createSeed();
}

const StoreContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadState);
  const actions = useMemo(() => createActions(dispatch), []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Private mode or full storage: keep working in memory.
    }
  }, [state]);

  const value = useMemo(() => ({ state, actions }), [state, actions]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore must be used inside <AppProvider>');
  return context;
}
