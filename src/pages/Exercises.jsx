import { useCallback, useMemo, useState } from 'react';
import ExerciseCard from '../components/ExerciseCard.jsx';
import { useFitness } from '../context/FitnessContext.jsx';
import { DAYS, EXERCISES, MUSCLE_GROUPS } from '../data/fitnessData.jsx';
import useDebounce from '../hooks/useDebounce.jsx';
import { filterExercises, sortExercises } from '../utils/routineHelpers.jsx';

const PAGE_SIZE = 9; // pagination: show 9 cards, then "Show more"

export default function Exercises() {
  const { routine, muscleFilter, setMuscleFilter, activeDay, setActiveDay, addExercise } =
    useFitness();

  // Local UI state: only this page cares about these.
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('default');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const debouncedSearch = useDebounce(search, 250);

  // Filter -> sort -> paginate. useMemo recomputes only when an input changes.
  const filtered = useMemo(
    () => sortExercises(filterExercises(EXERCISES, muscleFilter, debouncedSearch), sortBy),
    [muscleFilter, debouncedSearch, sortBy],
  );
  const shown = filtered.slice(0, visibleCount);

  const addedIds = useMemo(
    () =>
      new Set(routine.filter((entry) => entry.day === activeDay).map((entry) => entry.exerciseId)),
    [routine, activeDay],
  );

  const handleAdd = useCallback((exercise) => addExercise(exercise, activeDay), [addExercise, activeDay]);

  const resetPage = () => setVisibleCount(PAGE_SIZE);
  const clearFilters = () => {
    setMuscleFilter('All');
    setSearch('');
    setSortBy('default');
    resetPage();
  };

  return (
    <section className="exercises-section exercises-page">
      <div className="container section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">The basics</p>
            <h1 className="page-title">Exercises worth getting good at</h1>
          </div>
          <p>
            A short list on purpose. Pick a day, add a few moves, and fine-tune the sets and reps
            in your routine afterwards.
          </p>
        </div>

        <div className="toolbar">
          <div className="filter-pills" role="group" aria-label="Filter by muscle group">
            {MUSCLE_GROUPS.map((muscle) => (
              <button
                key={muscle}
                type="button"
                className={muscleFilter === muscle ? 'pill active' : 'pill'}
                aria-pressed={muscleFilter === muscle}
                onClick={() => {
                  setMuscleFilter(muscle);
                  resetPage();
                }}
              >
                {muscle}
              </button>
            ))}
          </div>

          <div className="toolbar-fields">
            <label className="field field-search">
              <span>Search</span>
              <input
                type="search"
                value={search}
                placeholder="Squat, dumbbell, bike…"
                onChange={(event) => {
                  setSearch(event.target.value);
                  resetPage();
                }}
              />
            </label>
            <label className="field">
              <span>Sort by</span>
              <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
                <option value="default">Recommended</option>
                <option value="name">Name A–Z</option>
                <option value="sets">Most sets</option>
              </select>
            </label>
            <label className="field">
              <span>Adding to</span>
              <select value={activeDay} onChange={(event) => setActiveDay(event.target.value)}>
                {DAYS.map((day) => (
                  <option key={day}>{day}</option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <p className="result-count" aria-live="polite">
          Showing {shown.length} of {EXERCISES.length} exercises
          {muscleFilter !== 'All' && <> for {muscleFilter.toLowerCase()}</>}
          {debouncedSearch.trim() && <> matching “{debouncedSearch.trim()}”</>}
        </p>

        {shown.length ? (
          <div className="exercise-grid">
            {shown.map((exercise) => (
              <ExerciseCard
                key={exercise.id}
                exercise={exercise}
                day={activeDay}
                isAdded={addedIds.has(exercise.id)}
                onAdd={handleAdd}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <strong>Nothing matches that.</strong>
            <p>Try a shorter search, or look at the full list again.</p>
            <button type="button" className="btn btn-dark btn-small" onClick={clearFilters}>
              Clear filters
            </button>
          </div>
        )}

        {filtered.length > shown.length && (
          <div className="load-more">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
            >
              Show more ({filtered.length - shown.length} left)
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
