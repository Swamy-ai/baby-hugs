import { createContext, useContext, useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "../firestore";
import { DEFAULT_SETTINGS, SETTINGS_DOC, mergeSettings } from "./site";

const SettingsContext = createContext({ settings: DEFAULT_SETTINGS, ready: false });

export function SettingsProvider({ children }) {
  const [state, setState] = useState({ settings: DEFAULT_SETTINGS, ready: false, raw: null });

  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, ...SETTINGS_DOC),
      (snap) => {
        const raw = snap.exists() ? snap.data() : null;
        setState({ settings: mergeSettings(DEFAULT_SETTINGS, raw), ready: true, raw });
      },
      (err) => {
        console.error("Could not load site settings, using defaults:", err);
        setState((s) => ({ ...s, ready: true }));
      }
    );
    return unsub;
  }, []);

  return <SettingsContext.Provider value={state}>{children}</SettingsContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useSettings = () => useContext(SettingsContext);
