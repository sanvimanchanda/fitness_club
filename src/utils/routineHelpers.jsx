// Small pure functions. Keeping them out of components makes them
// easy to unit test without rendering anything.

export function filterExercises(exercises, muscle, search = '') {
  const query = search.trim().toLowerCase();
  return exercises.filter((exercise) => {
    const matchesMuscle = muscle === 'All' || exercise.muscle === muscle;
    const matchesSearch =
      !query ||
      exercise.name.toLowerCase().includes(query) ||
      exercise.equipment.toLowerCase().includes(query);
    return matchesMuscle && matchesSearch;
  });
}

// One entry = one exercise on one day. The id combines both, which
// naturally stops the same move being added twice to the same day.
export function createRoutineEntry(exercise, day) {
  return {
    id: `${day}-${exercise.id}`,
    exerciseId: exercise.id,
    day,
    sets: exercise.sets,
    reps: exercise.reps,
    unit: exercise.unit,
  };
}

export function buildRoutineFromSplit(split, exercises) {
  return split.schedule.flatMap((session) =>
    session.exerciseIds
      .map((id) => exercises.find((exercise) => exercise.id === id))
      .filter(Boolean)
      .map((exercise) => createRoutineEntry(exercise, session.day)),
  );
}

export function routineSummary(routine) {
  const trainingDays = new Set(routine.map((entry) => entry.day)).size;
  const totalSets = routine.reduce((sum, entry) => sum + entry.sets, 0);

  // Rough but honest estimate: about 3 minutes per set including rest,
  // cardio counts its actual minutes, plus a 5 minute warm-up per day.
  const workMinutes = routine.reduce(
    (sum, entry) => sum + (entry.unit === 'min' ? entry.sets * entry.reps : entry.sets * 3),
    0,
  );

  return {
    exercises: routine.length,
    trainingDays,
    totalSets,
    estimatedMinutes: workMinutes + trainingDays * 5,
  };
}

export function formatMinutes(minutes) {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours}h ${rest}m` : `${hours}h`;
}

// Sort a copy of the list (never mutate the original). `by` is 'name' or 'sets'.
export function sortExercises(list, by = 'default') {
  const copy = [...list];
  if (by === 'name') return copy.sort((a, b) => a.name.localeCompare(b.name));
  if (by === 'sets') return copy.sort((a, b) => b.sets - a.sets || a.name.localeCompare(b.name));
  return copy;
}

// A YouTube search for the exercise's form tutorial. A search link never goes
// stale the way a single video link can.
export function youtubeUrl(exercise) {
  const query = encodeURIComponent(`${exercise.name} proper form tutorial`);
  return `https://www.youtube.com/results?search_query=${query}`;
}
