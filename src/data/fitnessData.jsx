// All of the app's built-in content lives in this one file.
// A routine only stores an exercise id, so names and cues never get duplicated.

export const DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

export const MUSCLE_GROUPS = [
  'All',
  'Chest',
  'Back',
  'Legs',
  'Shoulders',
  'Arms',
  'Core',
  'Cardio',
];

// `unit` lets the builder handle reps, seconds (plank) and minutes (cardio)
// with the same simple number input.
export const EXERCISES = [
  { id: 'push-up', name: 'Push-Up', muscle: 'Chest', equipment: 'Bodyweight', sets: 3, reps: 12, unit: 'reps', cue: 'Keep a straight line from head to heels and lower with control.' },
  { id: 'bench-press', name: 'Dumbbell Bench Press', muscle: 'Chest', equipment: 'Dumbbells', sets: 3, reps: 10, unit: 'reps', cue: 'Feet planted, shoulder blades tucked, press the dumbbells over your chest.' },
  { id: 'incline-press', name: 'Incline Dumbbell Press', muscle: 'Chest', equipment: 'Dumbbells', sets: 3, reps: 10, unit: 'reps', cue: 'Use a low incline and stop each rep just above your upper chest.' },

  { id: 'bent-over-row', name: 'Bent-Over Row', muscle: 'Back', equipment: 'Dumbbells', sets: 3, reps: 10, unit: 'reps', cue: 'Hinge at the hips with a flat back, then pull your elbows toward your pockets.' },
  { id: 'lat-pulldown', name: 'Lat Pulldown', muscle: 'Back', equipment: 'Cable machine', sets: 3, reps: 12, unit: 'reps', cue: 'Pull the bar to your upper chest without leaning far back.' },
  { id: 'single-arm-row', name: 'Single-Arm Row', muscle: 'Back', equipment: 'Dumbbell', sets: 3, reps: 10, unit: 'reps', cue: 'Support one knee on a bench and row slowly, one side at a time.' },

  { id: 'goblet-squat', name: 'Goblet Squat', muscle: 'Legs', equipment: 'Dumbbell', sets: 3, reps: 10, unit: 'reps', cue: 'Hold one dumbbell at your chest, sit between your heels, then stand tall.' },
  { id: 'romanian-deadlift', name: 'Romanian Deadlift', muscle: 'Legs', equipment: 'Dumbbells', sets: 3, reps: 10, unit: 'reps', cue: 'Soft knees, hips back, and slide the weights down your thighs.' },
  { id: 'walking-lunge', name: 'Walking Lunge', muscle: 'Legs', equipment: 'Bodyweight', sets: 3, reps: 8, unit: 'reps', cue: 'Take steady steps and let the back knee hover above the floor. Reps are per leg.' },

  { id: 'shoulder-press', name: 'Dumbbell Shoulder Press', muscle: 'Shoulders', equipment: 'Dumbbells', sets: 3, reps: 10, unit: 'reps', cue: 'Brace your core and press overhead without arching your lower back.' },
  { id: 'lateral-raise', name: 'Lateral Raise', muscle: 'Shoulders', equipment: 'Dumbbells', sets: 3, reps: 12, unit: 'reps', cue: 'Go lighter than you expect and lift only to shoulder height.' },
  { id: 'rear-delt-fly', name: 'Rear Delt Fly', muscle: 'Shoulders', equipment: 'Dumbbells', sets: 3, reps: 12, unit: 'reps', cue: 'Hinge forward and open your arms wide, leading with your elbows.' },

  { id: 'biceps-curl', name: 'Biceps Curl', muscle: 'Arms', equipment: 'Dumbbells', sets: 3, reps: 12, unit: 'reps', cue: 'Keep your elbows by your sides and lower the weights slowly.' },
  { id: 'triceps-pushdown', name: 'Triceps Pushdown', muscle: 'Arms', equipment: 'Cable machine', sets: 3, reps: 12, unit: 'reps', cue: 'Pin your elbows in place and finish each rep with straight arms.' },

  { id: 'plank', name: 'Plank', muscle: 'Core', equipment: 'Bodyweight', sets: 3, reps: 40, unit: 'sec', cue: 'Squeeze your glutes and keep your ribs down. Short and tidy beats long and saggy.' },
  { id: 'dead-bug', name: 'Dead Bug', muscle: 'Core', equipment: 'Bodyweight', sets: 3, reps: 10, unit: 'reps', cue: 'Move the opposite arm and leg while your lower back stays on the floor.' },

  { id: 'incline-walk', name: 'Brisk Incline Walk', muscle: 'Cardio', equipment: 'Treadmill', sets: 1, reps: 15, unit: 'min', cue: 'A pace where you can talk in short sentences, at a gentle incline.' },
  { id: 'stationary-bike', name: 'Stationary Bike', muscle: 'Cardio', equipment: 'Bike', sets: 1, reps: 20, unit: 'min', cue: 'Steady, easy pedalling. Great after lifting or on a rest day.' },
];

export const SPLITS = [
  {
    id: 'full-body',
    name: 'Full Body 3-Day',
    level: 'Beginner',
    duration: '45–60 min',
    accent: 'lime',
    featured: true,
    fits: 'The best place to start. Three sessions with a rest day between each one, so missing a day never wrecks the week.',
    schedule: [
      { day: 'Monday', focus: 'Full body A', exerciseIds: ['goblet-squat', 'bench-press', 'bent-over-row', 'shoulder-press', 'plank'] },
      { day: 'Wednesday', focus: 'Full body B', exerciseIds: ['romanian-deadlift', 'lat-pulldown', 'push-up', 'walking-lunge', 'dead-bug'] },
      { day: 'Friday', focus: 'Full body C', exerciseIds: ['goblet-squat', 'incline-press', 'single-arm-row', 'lateral-raise', 'incline-walk'] },
    ],
  },
  {
    id: 'upper-lower',
    name: 'Upper / Lower 4-Day',
    level: 'Beginner +',
    duration: '50–65 min',
    accent: 'orange',
    featured: false,
    fits: 'For when three days starts to feel easy. Upper and lower body each get trained twice, with shorter, more focused sessions.',
    schedule: [
      { day: 'Monday', focus: 'Upper A', exerciseIds: ['bench-press', 'bent-over-row', 'shoulder-press', 'lat-pulldown', 'triceps-pushdown'] },
      { day: 'Tuesday', focus: 'Lower A', exerciseIds: ['goblet-squat', 'romanian-deadlift', 'walking-lunge', 'plank'] },
      { day: 'Thursday', focus: 'Upper B', exerciseIds: ['incline-press', 'single-arm-row', 'lateral-raise', 'push-up', 'biceps-curl'] },
      { day: 'Friday', focus: 'Lower B', exerciseIds: ['romanian-deadlift', 'goblet-squat', 'walking-lunge', 'dead-bug', 'stationary-bike'] },
    ],
  },
  {
    id: 'push-pull-legs',
    name: 'Push / Pull / Legs',
    level: 'Intermediate',
    duration: '55–70 min',
    accent: 'teal',
    featured: false,
    fits: 'Six shorter sessions for people who like being in the gym most days. Needs good sleep and food to recover from — be honest with yourself.',
    schedule: [
      { day: 'Monday', focus: 'Push', exerciseIds: ['bench-press', 'shoulder-press', 'incline-press', 'lateral-raise', 'triceps-pushdown'] },
      { day: 'Tuesday', focus: 'Pull', exerciseIds: ['lat-pulldown', 'bent-over-row', 'single-arm-row', 'rear-delt-fly', 'biceps-curl'] },
      { day: 'Wednesday', focus: 'Legs', exerciseIds: ['goblet-squat', 'romanian-deadlift', 'walking-lunge', 'plank'] },
      { day: 'Thursday', focus: 'Push', exerciseIds: ['push-up', 'incline-press', 'shoulder-press', 'lateral-raise', 'triceps-pushdown'] },
      { day: 'Friday', focus: 'Pull', exerciseIds: ['bent-over-row', 'lat-pulldown', 'rear-delt-fly', 'biceps-curl'] },
      { day: 'Saturday', focus: 'Legs', exerciseIds: ['romanian-deadlift', 'goblet-squat', 'walking-lunge', 'dead-bug'] },
    ],
  },
];
