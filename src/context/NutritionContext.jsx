import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useAuth } from './AuthContext.jsx';

// The food log for the diet tracker. Each entry belongs to a signed-in
// account and a date, so two people sharing a browser never see each
// other's meals, and yesterday's log is still there when you go back.
// Only the diet page needs this data, which is why it has its own context
// instead of bloating FitnessContext.

const NutritionContext = createContext(null);
const LOGS_KEY = 'fitness-club-diet-v1';
const NO_ENTRIES = [];

function readLogs() {
  try {
    const saved = JSON.parse(localStorage.getItem(LOGS_KEY));
    return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
  } catch {
    return {};
  }
}

const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export function NutritionProvider({ children }) {
  const { user } = useAuth();
  const [logs, setLogs] = useState(readLogs);

  useEffect(() => {
    localStorage.setItem(LOGS_KEY, JSON.stringify(logs));
  }, [logs]);

  const entriesFor = useCallback(
    (day) => (user ? logs[user.email]?.[day] || NO_ENTRIES : NO_ENTRIES),
    [logs, user],
  );

  const addFood = useCallback(
    (day, food) => {
      if (!user) return;
      const entry = { ...food, id: newId() };

      // Functional update: always append to the latest log, not a stale copy.
      setLogs((current) => {
        const account = current[user.email] || {};
        const entries = account[day] || [];
        return { ...current, [user.email]: { ...account, [day]: [...entries, entry] } };
      });
    },
    [user],
  );

  const removeFood = useCallback(
    (day, entryId) => {
      if (!user) return;
      setLogs((current) => {
        const account = current[user.email] || {};
        const entries = account[day] || [];
        return {
          ...current,
          [user.email]: {
            ...account,
            [day]: entries.filter((entry) => entry.id !== entryId),
          },
        };
      });
    },
    [user],
  );

  const value = useMemo(
    () => ({ entriesFor, addFood, removeFood }),
    [entriesFor, addFood, removeFood],
  );

  return <NutritionContext.Provider value={value}>{children}</NutritionContext.Provider>;
}

export function useNutrition() {
  const context = useContext(NutritionContext);
  if (!context) throw new Error('useNutrition must be used inside <NutritionProvider>');
  return context;
}
