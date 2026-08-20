import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  type ReactNode,
} from "react";
import type { AppState } from "./types";
import { emptyState } from "./lib/seed";
import {
  hasUserData,
  loadState,
  restoreFromIndexedDb,
  saveState,
  userDataScore,
} from "./lib/storage";
import { apply, DomainError, reducer, type Action } from "./lib/store";

interface StoreValue {
  state: AppState;
  dispatch: (action: Action) => void;
  hydrated: boolean;
}

const StoreContext = createContext<StoreValue | null>(null);

function readInitialState(): AppState {
  return loadState() ?? emptyState();
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, rawDispatch] = useReducer(reducer, undefined, readInitialState);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    void restoreFromIndexedDb().then((stored) => {
      if (!stored || !hasUserData(stored)) return;
      if (userDataScore(stored) <= userDataScore(stateRef.current)) return;
      rawDispatch({ type: "hydrate", state: stored });
      stateRef.current = stored;
    });
  }, []);

  const dispatch = (action: Action) => {
    const next = apply(stateRef.current, action);
    rawDispatch({ type: "replace", state: next });
    stateRef.current = next;
  };

  const value = useMemo(() => ({ state, dispatch, hydrated: true }), [state]);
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
