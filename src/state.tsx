import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { AppState } from "./types";
import { emptyState } from "./lib/seed";
import { loadState, saveState } from "./lib/storage";
import { apply, DomainError, reducer, type Action } from "./lib/store";

interface StoreValue {
  state: AppState;
  dispatch: (action: Action) => void;
  hydrated: boolean;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, rawDispatch] = useReducer(reducer, emptyState());
  const [hydrated, setHydrated] = useState(false);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    const stored = loadState();
    if (stored) rawDispatch({ type: "hydrate", state: stored });
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveState(state);
  }, [state, hydrated]);

  const dispatch = (action: Action) => {
    const next = apply(stateRef.current, action);
    rawDispatch({ type: "replace", state: next });
    stateRef.current = next;
  };

  const value = useMemo(() => ({ state, dispatch, hydrated }), [state, hydrated]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const value = useContext(StoreContext);
  if (!value) throw new Error("useStore precisa estar dentro de StoreProvider");
  return value;
}

export function useSafeDispatch() {
  const { dispatch } = useStore();
  return (action: Action): string | null => {
    try {
      dispatch(action);
      return null;
    } catch (error) {
      if (error instanceof DomainError) return error.message;
      throw error;
    }
  };
}
