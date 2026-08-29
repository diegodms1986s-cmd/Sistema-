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
  mergeStates,
  recoverSavedAgenda,
  requestPersistentStorage,
  saveState,
  userDataScore,
} from "./lib/storage";
import { shrinkStoredCovers } from "./lib/images";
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

function keepClients(next: AppState): AppState {
  if (hasUserData(next)) return next;
  const stored = loadState();
  if (stored && hasUserData(stored)) return stored;
  return next;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, rawDispatch] = useReducer(reducer, undefined, readInitialState);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    void requestPersistentStorage();
    void (async () => {
      if (!hasUserData(stateRef.current)) {
        const stored = await recoverSavedAgenda();
        if (stored && hasUserData(stored)) {
          const merged = mergeStates(stateRef.current, stored);
          if (userDataScore(merged) > userDataScore(stateRef.current)) {
            rawDispatch({ type: "hydrate", state: merged });
            stateRef.current = merged;
          }
        }
      }
      const shrunk = await shrinkStoredCovers(stateRef.current);
      if (!shrunk.changed) return;
      rawDispatch({ type: "hydrate", state: shrunk.state });
      stateRef.current = shrunk.state;
      saveState(shrunk.state, { force: true });
    })();
  }, []);

  const dispatch = (action: Action) => {
    const next = keepClients(apply(stateRef.current, action));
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
