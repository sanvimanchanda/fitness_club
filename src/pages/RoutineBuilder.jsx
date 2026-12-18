import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useFitness } from '../context/FitnessContext.jsx';
import { DAYS, EXERCISES, MUSCLE_GROUPS, SPLITS } from '../data/fitnessData.jsx';
import { routineSummary, youtubeUrl } from '../utils/routineHelpers.jsx';

// Keep numbers sane whatever gets typed into the inputs.
const clamp = (value, max) => Math.max(1, Math.min(max, Number(value) || 1));

// The routine page does three things: pick a day, add exercises, set sets/reps.
export default function RoutineBuilder() {
  const { routine, selectedSplitId, activeDay, setActiveDay, addExercise, removeExercise, updateEntry, clearRoutine } =
    useFitness();
  const [confirmingClear, setConfirmingClear] = useState(false);

  const summary = useMemo(() => routineSummary(routine), [routine]);

  const dayEntries = useMemo(
    () =>
      routine
        .filter((entry) => entry.day === activeDay)
        .map((entry) => ({ ...entry, exercise: EXERCISES.find((e) => e.id === entry.exerciseId) }))
        .filter((entry) => entry.exercise),
    [routine, activeDay],
  );

  const dayCounts = useMemo(() => {
    const counts = Object.fromEntries(DAYS.map((day) => [day, 0]));
    routine.forEach((entry) => {
      counts[entry.day] += 1;
    });
    return counts;
  }, [routine]);

  // Exercises not yet planned for this day, grouped by muscle for the dropdown.
  const addable = useMemo(() => {
    const taken = new Set(dayEntries.map((entry) => entry.exerciseId));
    return MUSCLE_GROUPS.filter((m) => m !== 'All').map((muscle) => ({
      muscle,
      items: EXERCISES.filter((e) => e.muscle === muscle && !taken.has(e.id)),
    }));
  }, [dayEntries]);

  const currentSplit = SPLITS.find((split) => split.id === selectedSplitId);

  const handleAdd = (event) => {
    const exercise = EXERCISES.find((e) => e.id === event.target.value);
    if (exercise) addExercise(exercise, activeDay);
  };

  return (
    <div className="container page routine-simple">
      <header className="rt-head">
        <div>
          <p className="eyebrow">Routine builder</p>
          <h1 className="page-title">My routine</h1>
          <p className="page-subtitle">
            {currentSplit ? `Based on ${currentSplit.name}. ` : ''}Saved automatically on this device.
          </p>
        </div>
        {routine.length > 0 && !confirmingClear && (
          <button type="button" className="btn btn-ghost btn-small" onClick={() => setConfirmingClear(true)}>
            Start over
          </button>
        )}
      </header>

      {confirmingClear && (
        <div className="clear-banner" role="alert">
          <p>Clear all {routine.length} exercises? You can always load a split again.</p>
          <div className="confirm-actions">
            <button
              type="button"
              className="btn btn-dark btn-small"
              onClick={() => {
                clearRoutine();
                setConfirmingClear(false);
              }}
            >
              Yes, clear it
            </button>
            <button type="button" className="btn btn-ghost btn-small" onClick={() => setConfirmingClear(false)}>
              Cancel
            </button>
          </div>
        </div>
      )}

      <p className="rt-summary">
        {summary.exercises
          ? `${summary.trainingDays} training ${summary.trainingDays === 1 ? 'day' : 'days'} · ${summary.exercises} ${summary.exercises === 1 ? 'exercise' : 'exercises'} · ${summary.totalSets} sets a week`
          : 'Nothing planned yet. Pick a day and add your first exercise.'}
      </p>

      <div className="day-tabs" role="group" aria-label="Choose a day to edit">
        {DAYS.map((day) => (
          <button
            key={day}
            type="button"
            className={day === activeDay ? 'day-tab active' : 'day-tab'}
            aria-pressed={day === activeDay}
            aria-label={`${day}, ${dayCounts[day]} exercises`}
            onClick={() => setActiveDay(day)}
          >
            <strong>{day.slice(0, 3)}</strong>
            <span>{dayCounts[day] ? `${dayCounts[day]}` : 'Rest'}</span>
          </button>
        ))}
      </div>

      <section className="panel editor" aria-label={`${activeDay} exercises`}>
        <h2 className="rt-day">{activeDay}</h2>

        {dayEntries.length ? (
          <ol className="rt-list">
            {dayEntries.map((entry) => (
              <li key={entry.id} className="rt-row" data-muscle={entry.exercise.muscle}>
                <div className="rt-name">
                  <strong>{entry.exercise.name}</strong>
                  <span>
                    <span className="muscle">{entry.exercise.muscle}</span> ·{' '}
                    <a href={youtubeUrl(entry.exercise)} target="_blank" rel="noreferrer">
                      Watch tutorial
                    </a>
                  </span>
                </div>
                <label className="mini-field">
                  <span>Sets</span>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={entry.sets}
                    aria-label={`${entry.exercise.name} sets`}
                    onChange={(event) => updateEntry(entry.id, { sets: clamp(event.target.value, 10) })}
                  />
                </label>
                <label className="mini-field">
                  <span>{entry.unit}</span>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={entry.reps}
                    aria-label={`${entry.exercise.name} ${entry.unit}`}
                    onChange={(event) => updateEntry(entry.id, { reps: clamp(event.target.value, 100) })}
                  />
                </label>
                <button
                  type="button"
                  className="remove-button"
                  aria-label={`Remove ${entry.exercise.name} from ${activeDay}`}
                  onClick={() => removeExercise(entry.id)}
                >
                  Remove
                </button>
              </li>
            ))}
          </ol>
        ) : (
          <div className="empty-state">
            <strong>{routine.length ? 'Rest day.' : 'Your week is blank.'}</strong>
            <p>
              {routine.length
                ? `Add an exercise below if ${activeDay} should be a gym day.`
                : 'Load a ready-made split, or add exercises one by one below.'}
            </p>
            {!routine.length && (
              <Link to="/" className="btn btn-dark btn-small">
                Choose a split
              </Link>
            )}
          </div>
        )}

        <div className="rt-add">
          <label className="field">
            <span>Add an exercise</span>
            <select value="" onChange={handleAdd} aria-label={`Add an exercise to ${activeDay}`}>
              <option value="">Choose an exercise…</option>
              {addable.map(
                (group) =>
                  group.items.length > 0 && (
                    <optgroup key={group.muscle} label={group.muscle}>
                      {group.items.map((e) => (
                        <option key={e.id} value={e.id}>
                          {e.name}
                        </option>
                      ))}
                    </optgroup>
                  ),
              )}
            </select>
          </label>
          <Link to="/exercises" className="rt-browse">
            Browse all exercises with photos
          </Link>
        </div>
      </section>
    </div>
  );
}
