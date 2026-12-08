import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

export type AccessibilityMode = 'standard' | 'deaf' | 'blind';

interface AccessibilityContextValue {
  mode: AccessibilityMode;
  setMode: (mode: AccessibilityMode) => void;
  avoidBarriers: boolean;
  setAvoidBarriers: (value: boolean) => void;
  blindTextOnly: boolean;
  setBlindTextOnly: (value: boolean) => void;
  triggerBarrierVibration: () => boolean;
}

const STORAGE_MODE_KEY = 'dua-delfos:accessibility-mode';

const AccessibilityContext = createContext<AccessibilityContextValue | null>(null);

function readInitialMode(): AccessibilityMode {
  try {
    const stored = localStorage.getItem(STORAGE_MODE_KEY);
    if (stored === 'standard' || stored === 'deaf' || stored === 'blind') {
      return stored;
    }
  } catch {
    // Ignora indisponibilidade de storage
  }
  return 'standard';
}

export function AccessibilityProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<AccessibilityMode>(readInitialMode);
  const [avoidBarriers, setAvoidBarriers] = useState<boolean>(true);
  const [blindTextOnly, setBlindTextOnly] = useState<boolean>(false);

  const setMode = useCallback((nextMode: AccessibilityMode) => {
    setModeState(nextMode);
    try {
      localStorage.setItem(STORAGE_MODE_KEY, nextMode);
    } catch {
      // Ignora erro de escrita
    }
  }, []);

  useEffect(() => {
    document.documentElement.dataset.accessibilityMode = mode;
  }, [mode]);

  const triggerBarrierVibration = useCallback(() => {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      return navigator.vibrate([200, 100, 200]);
    }
    return false;
  }, []);

  return (
    <AccessibilityContext.Provider
      value={{
        mode,
        setMode,
        avoidBarriers,
        setAvoidBarriers,
        blindTextOnly,
        setBlindTextOnly,
        triggerBarrierVibration,
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibilityMode(): AccessibilityContextValue {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error('useAccessibilityMode deve ser usado dentro de AccessibilityProvider');
  }
  return context;
}
