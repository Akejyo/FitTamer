import { createContext, useCallback, useContext, useEffect, useReducer, useRef, useState, type ReactNode } from "react";
import { ActivityIndicator, AppState, Pressable, Text, View } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createInitialState, createSaveQueue, demoReducer, restoreState, serializeState, STORAGE_KEY, type Action, type State } from "./model";
export * from "./model";

const Context = createContext<{ state: State; dispatch: React.Dispatch<Action>; saveError: boolean; retrySave: () => void } | null>(null);
export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(demoReducer, undefined, () => createInitialState());
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [retry, setRetry] = useState(0);
  const saveQueue = useRef(createSaveQueue(value => AsyncStorage.setItem(STORAGE_KEY, value)));
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const load = useCallback(() => AsyncStorage.getItem(STORAGE_KEY).then(raw => {
    const restored = restoreState(raw);
    if (!mounted.current) return;
    dispatch({ type: "hydrate", state: restored });
    setLoadError(false);
    setReady(true);
  }).catch(() => { if (mounted.current) setLoadError(true); }), []);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    if (!ready) return;
    let current = true;
    void saveQueue.current(serializeState(state)).then(
      () => { if (current) setSaveError(false); },
      () => { if (current) setSaveError(true); },
    );
    return () => { current = false; };
  }, [state, ready, retry]);
  useEffect(() => {
    if (!ready) return;
    const roll = () => dispatch({ type: "rollWeek" });
    const timer = setInterval(roll, 60_000);
    const subscription = AppState.addEventListener("change", value => { if (value === "active") roll(); });
    return () => { clearInterval(timer); subscription.remove(); };
  }, [ready]);
  if (!ready) return <View style={{ flex: 1, backgroundColor: "#121821", alignItems: "center", justifyContent: "center", padding: 24, gap: 20 }}>
    {loadError ? <>
      <Text style={{ color: "#E8EDF4", textAlign: "center" }}>Couldn’t restore saved progress. Retry to keep your existing data.</Text>
      <Pressable accessibilityRole="button" onPress={load} style={{ padding: 16 }}><Text style={{ color: "#5B9BEA" }}>Retry</Text></Pressable>
      <Pressable accessibilityRole="button" onPress={() => { dispatch({ type: "reset" }); setReady(true); }} style={{ padding: 16 }}><Text style={{ color: "#E8EDF4" }}>Discard saved progress and start new demo</Text></Pressable>
    </> : <><ActivityIndicator color="#5B9BEA" /><Text style={{ color: "#E8EDF4" }}>Restoring progress…</Text></>}
  </View>;
  return <Context.Provider value={{ state, dispatch, saveError, retrySave: () => setRetry(v => v + 1) }}>{children}</Context.Provider>;
}
export function useDemo() {
  const value = useContext(Context);
  if (!value) throw new Error("DemoProvider missing");
  return value;
}
