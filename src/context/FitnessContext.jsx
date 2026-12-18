import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { DAYS, EXERCISES } from '../data/fitnessData.jsx';
import { buildRoutineFromSplit, createRoutineEntry } from '../utils/routineHelpers.jsx';

// Context holds only state that several screens genuinely share:
// the saved routine, the split it came from, the muscle filter,
// the day being edited and toast messages. One-off UI state such as
// the mobile menu or a search box stays in its own component.

const FitnessContext = createContext(null);
const STORAGE_KEY = 'fitness-club-routine-v1';
const THEME_KEY = 'fitness-club-theme';

// Saved choice first, then the device setting, then light.
function getInitialTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function loadSavedState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!saved || !Array.isArray(saved.routine)) return { routine: [], splitId: null };
    // Drop anything stale, e.g. an exercise that no longer exists.
    const routine = saved.routine.filter(
      (entry) =>
        DAYS.includes(entry.day) &&
        EXERCISES.some((exercise) => exercise.id === entry.exerciseId),
    );
    return { routine, splitId: saved.splitId ?? null };
  } catch {
    return { routine: [], splitId: null };
  }
}

export function FitnessProvider({ children }) {
  const [routine, setRoutine] = useState(() => loadSavedState().routine);
  const [selectedSplitId, setSelectedSplitId] = useState(() => loadSavedState().splitId);
  const [muscleFilter, setMuscleFilter] = useState('All');
  const [activeDay, setActiveDay] = useState('Monday');
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);
  const [theme, setTheme] = useState(getInitialTheme);
  const [trialOpen, setTrialOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ routine, splitId: selectedSplitId }));
  }, [routine, selectedSplitId]);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  // Theme lives on <html data-theme="..."> so plain CSS variables can react to it.
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* private mode: the theme just will not be remembered */
    }
  }, [theme]);

  // useCallback on the actions below keeps their identity stable between
  // renders, which is what lets React.memo on ExerciseCard actually help.
  // type is 'success' (default), 'info' or 'error'; it only changes the look.
  const showToast = useCallback((message, type = 'success') => {
    clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), message, type });
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((current) => {
      const next = current === 'dark' ? 'light' : 'dark';
      showToast(`${next === 'dark' ? 'Dark' : 'Light'} mode on.`, 'info');
      return next;
    });
  }, [showToast]);

  const openTrial = useCallback(() => setTrialOpen(true), []);
  const closeTrial = useCallback(() => setTrialOpen(false), []);

  const dismissToast = useCallback(() => setToast(null), []);

  const addExercise = useCallback(
    (exercise, day = activeDay) => {
      if (routine.some((entry) => entry.id === `${day}-${exercise.id}`)) {
        showToast(`${exercise.name} is already in ${day}.`);
        return false;
      }
      setRoutine((current) => [...current, createRoutineEntry(exercise, day)]);
      showToast(`${exercise.name} added to ${day}.`);
      return true;
    },
    [activeDay, routine, showToast],
  );

  const removeExercise = useCallback(
    (entryId) => {
      const entry = routine.find((item) => item.id === entryId);
      const exercise = EXERCISES.find((item) => item.id === entry?.exerciseId);
      setRoutine((current) => current.filter((item) => item.id !== entryId));
      if (exercise && entry) showToast(`${exercise.name} removed from ${entry.day}.`);
    },
    [routine, showToast],
  );

  const updateEntry = useCallback(
    (entryId, changes) => {
      const entry = routine.find((item) => item.id === entryId);
      if (!entry) return false;

      if (changes.day && changes.day !== entry.day) {
        const newId = `${changes.day}-${entry.exerciseId}`;
        if (routine.some((item) => item.id === newId)) {
          const exercise = EXERCISES.find((item) => item.id === entry.exerciseId);
          showToast(`${exercise?.name ?? 'That exercise'} is already in ${changes.day}.`);
          return false;
        }
        setRoutine((current) =>
          current.map((item) =>
            item.id === entryId ? { ...item, ...changes, id: newId } : item,
          ),
        );
        showToast(`Moved to ${changes.day}.`);
        return true;
      }

      // Sets and reps change on every keystroke, so no toast here.
      setRoutine((current) =>
        current.map((item) => (item.id === entryId ? { ...item, ...changes } : item)),
      );
      return true;
    },
    [routine, showToast],
  );

  const loadSplit = useCallback(
    (split) => {
      setRoutine(buildRoutineFromSplit(split, EXERCISES));
      setSelectedSplitId(split.id);
      setActiveDay(split.schedule[0].day);
      showToast(`${split.name} loaded. Make it yours.`);
    },
    [showToast],
  );

  const clearRoutine = useCallback(() => {
    setRoutine([]);
    setSelectedSplitId(null);
    showToast('Routine cleared. Fresh start.');
  }, [showToast]);

  const value = useMemo(
    () => ({
      routine,
      selectedSplitId,
      muscleFilter,
      setMuscleFilter,
      activeDay,
      setActiveDay,
      toast,
      theme,
      toggleTheme,
      trialOpen,
      openTrial,
      closeTrial,
      // Exposed so other screens (the diet tracker, the navbar) can reuse
      // the same status message instead of each building its own.
      showToast,
      dismissToast,
      addExercise,
      removeExercise,
      updateEntry,
      loadSplit,
      clearRoutine,
    }),
    [
      routine,
      selectedSplitId,
      muscleFilter,
      activeDay,
      toast,
      theme,
      toggleTheme,
      trialOpen,
      openTrial,
      closeTrial,
      showToast,
      dismissToast,
      addExercise,
      removeExercise,
      updateEntry,
      loadSplit,
      clearRoutine,
    ],
  );

  return <FitnessContext.Provider value={value}>{children}</FitnessContext.Provider>;
}

export function useFitness() {
  const context = useContext(FitnessContext);
  if (!context) throw new Error('useFitness must be used inside <FitnessProvider>');
  return context;
}
