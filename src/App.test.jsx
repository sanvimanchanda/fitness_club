import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App.jsx';
import ExerciseCard from './components/ExerciseCard.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { FitnessProvider } from './context/FitnessContext.jsx';
import { NutritionProvider } from './context/NutritionContext.jsx';
import { validateTrial } from './components/TrialModal.jsx';
import { EXERCISES } from './data/fitnessData.jsx';
import { FOOD_PRESETS } from './data/nutritionData.jsx';
import {
  calculateTargets,
  goalFeedback,
  healthyWeightRange,
  heightGuideRows,
  nutrientStatus,
  scaleFood,
  totalsForEntries,
  weightAdvice,
} from './utils/nutritionHelpers.jsx';
import { filterExercises, routineSummary, sortExercises, youtubeUrl } from './utils/routineHelpers.jsx';

// The same providers main.jsx uses, with a MemoryRouter so each test
// can start on whichever route it needs.
function renderApp(route = '/') {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <AuthProvider>
        <FitnessProvider>
          <NutritionProvider>
            <App />
          </NutritionProvider>
        </FitnessProvider>
      </AuthProvider>
    </MemoryRouter>,
  );
}

// Labels and values for a valid registration, keyed by what the user sees.
const REGISTER_FORM = {
  'Full name': 'Asha Rao',
  Email: 'asha@example.com',
  Password: 'secret123',
  'Confirm password': 'secret123',
  Age: '28',
  Sex: 'female',
  'Height (cm)': '162',
  'Weight (kg)': '62',
  'Activity level': 'light',
  Goal: 'lose',
};

function fillRegisterForm(overrides = {}) {
  Object.entries({ ...REGISTER_FORM, ...overrides }).forEach(([label, value]) => {
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  });
}

async function registerAndOpenDiet() {
  fillRegisterForm();
  fireEvent.click(screen.getByRole('button', { name: 'Create my account' }));
  expect(await screen.findByRole('heading', { name: 'Diet tracker' })).toBeInTheDocument();
}

beforeEach(() => localStorage.clear());

describe('Unit tests', () => {
  test('filterExercises narrows the list by muscle group and search', () => {
    expect(filterExercises(EXERCISES, 'Legs').map((exercise) => exercise.name)).toEqual([
      'Goblet Squat',
      'Romanian Deadlift',
      'Walking Lunge',
    ]);

    // Search also looks at equipment, and it combines with the muscle filter.
    expect(filterExercises(EXERCISES, 'Chest', 'dumbbell')).toHaveLength(2);
    expect(filterExercises(EXERCISES, 'All', 'bike')[0].name).toBe('Stationary Bike');
  });

  test('routineSummary totals days, sets and estimated time', () => {
    const routine = [
      { id: 'Monday-goblet-squat', day: 'Monday', sets: 3, reps: 10, unit: 'reps' },
      { id: 'Monday-bike', day: 'Monday', sets: 1, reps: 20, unit: 'min' },
      { id: 'Wednesday-push-up', day: 'Wednesday', sets: 3, reps: 12, unit: 'reps' },
    ];

    // 9 + 20 + 9 minutes of work, plus a 5 minute warm-up on each day.
    expect(routineSummary(routine)).toEqual({
      exercises: 3,
      trainingDays: 2,
      totalSets: 7,
      estimatedMinutes: 48,
    });
  });

  test('ExerciseCard shows the dose and calls onAdd with its exercise', () => {
    const squat = EXERCISES.find((exercise) => exercise.id === 'goblet-squat');
    const onAdd = jest.fn();
    render(<ExerciseCard exercise={squat} day="Friday" isAdded={false} onAdd={onAdd} />);

    expect(screen.getByRole('heading', { name: 'Goblet Squat' })).toBeInTheDocument();
    expect(screen.getByText(/sit between your heels/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Add Goblet Squat to Friday' }));
    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(onAdd).toHaveBeenCalledWith(squat);
  });

  test('calculateTargets turns weight and activity into calories and macros', () => {
    // 70 kg man, 175 cm, 25, moderately active, maintaining.
    const maintaining = calculateTargets({
      sex: 'male',
      age: 25,
      heightCm: 175,
      weightKg: 70,
      activity: 'moderate',
      goal: 'maintain',
    });
    expect(maintaining).toMatchObject({
      resting: 1674,
      maintenance: 2590,
      calories: 2590,
      protein: 112, // 1.6 g per kg
      fat: 72,
      carbs: 374,
    });

    // 62 kg woman, 162 cm, 28, lightly active, losing fat.
    const cutting = calculateTargets({
      sex: 'female',
      age: 28,
      heightCm: 162,
      weightKg: 62,
      activity: 'light',
      goal: 'lose',
    });
    expect(cutting).toMatchObject({
      maintenance: 1830,
      calories: 1330, // a 500 kcal deficit
      protein: 124, // 2 g per kg while cutting
      fat: 37,
      carbs: 125,
    });
  });

  test('scaleFood, totalsForEntries and nutrientStatus do the tracker maths', () => {
    const roti = FOOD_PRESETS.find((food) => food.id === 'roti');
    const twoRotis = scaleFood(roti, 2);
    expect(twoRotis).toMatchObject({
      name: 'Roti',
      servings: 2,
      calories: 208,
      protein: 6,
      carbs: 40,
      fat: 5,
    });

    // Portions are kept inside a sane range.
    expect(scaleFood(roti, 0.1).servings).toBe(0.25);
    expect(scaleFood(roti, 99).servings).toBe(10);

    const egg = scaleFood(FOOD_PRESETS.find((food) => food.id === 'egg'), 1);
    expect(totalsForEntries([twoRotis, egg])).toEqual({
      calories: 286,
      protein: 12.3,
      carbs: 40.6,
      fat: 10.3,
    });

    expect(nutrientStatus(60, 100)).toEqual({ percent: 60, tone: 'low' });
    expect(nutrientStatus(95, 100).tone).toBe('met');
    expect(nutrientStatus(106, 100).tone).toBe('over');
    expect(nutrientStatus(50, 0).tone).toBe('low');
  });

  test('weightAdvice flags under/overweight and suggests a goal', () => {
    // BMI 18.5–24.9 at 162 cm.
    expect(healthyWeightRange(162)).toEqual({ minKg: 48.5, maxKg: 65.5 });

    const under = weightAdvice({ heightCm: 170, weightKg: 50 }); // BMI 17.3
    expect(under.bmi).toBe(17.3);
    expect(under.category.label).toBe('Underweight');
    expect(under.detail).toMatch(/undernourished/i);
    expect(under.suggestedGoal).toBe('gain');

    const healthy = weightAdvice({ heightCm: 170, weightKg: 65 }); // BMI 22.5
    expect(healthy.category.id).toBe('healthy');
    expect(healthy.suggestedGoal).toBe('maintain');
    expect(healthy.headline).toMatch(/in the healthy weight range/i);

    const over = weightAdvice({ heightCm: 170, weightKg: 80 }); // BMI 27.7
    expect(over.category.label).toBe('Overweight');
    expect(over.headline).toMatch(/above the healthy weight range/i);
    expect(over.suggestedGoal).toBe('lose');

    const obese = weightAdvice({ heightCm: 170, weightKg: 100 }); // BMI 34.6
    expect(obese.category.id).toBe('obese');
    expect(obese.suggestedGoal).toBe('lose');

    // No advice until both numbers are in a believable range.
    expect(weightAdvice({ heightCm: '', weightKg: 70 })).toBeNull();
    expect(weightAdvice({ heightCm: 170, weightKg: 5 })).toBeNull();

    // Guide: 145–195 cm in 5 cm steps, plus a non-step profile height marked "you".
    expect(heightGuideRows()).toHaveLength(11);
    const mine = heightGuideRows(162);
    expect(mine).toHaveLength(12);
    expect(mine.find((row) => row.isYou)).toMatchObject({
      heightCm: 162,
      minKg: 48.5,
      maxKg: 65.5,
    });
  });

  test('goalFeedback celebrates completed goals and notes what is over', () => {
    const targets = { calories: 2000, protein: 120, carbs: 200, fat: 60 };

    // Nothing eaten yet: no message.
    const empty = goalFeedback({ calories: 0, protein: 0, carbs: 0, fat: 0 }, targets);
    expect(empty.title).toBe('');
    expect(empty.completed).toHaveLength(0);

    // Protein done, the rest still to come.
    const partial = goalFeedback({ calories: 800, protein: 115, carbs: 40, fat: 10 }, targets);
    expect(partial.allComplete).toBe(false);
    expect(partial.title).toBe('Protein goal completed.');
    expect(partial.message).toBe('Nice work. Still to go today: calories, carbs, fat.');

    // Every goal met: the "doing great" banner.
    const all = goalFeedback({ calories: 2000, protein: 121, carbs: 200, fat: 60 }, targets);
    expect(all.allComplete).toBe(true);
    expect(all.title).toBe("You're doing great.");
    expect(all.message).toContain('Protein goal completed');
    expect(all.items.map((item) => item.tone)).toEqual(['met', 'met', 'met', 'met']);

    // Every goal hit but over the top: still celebrated, with a gentle note.
    const over = goalFeedback({ calories: 2400, protein: 130, carbs: 260, fat: 80 }, targets);
    expect(over.allComplete).toBe(true);
    expect(over.over).toHaveLength(4);
    expect(over.message).toMatch(/a little over/);
  });
});

describe('Integration tests', () => {
  test('adding, editing and removing an exercise flows through FitnessContext', async () => {
    renderApp('/exercises');

    fireEvent.click(screen.getByRole('button', { name: 'Add Goblet Squat to Monday' }));
    expect(
      screen.getByRole('button', { name: 'Goblet Squat is already in Monday' }),
    ).toBeDisabled();
    expect(screen.getByRole('status')).toHaveTextContent('Goblet Squat added to Monday.');

    // The builder is lazy-loaded, so wait for its heading.
    fireEvent.click(screen.getByRole('link', { name: /My routine/ }));
    expect(await screen.findByRole('heading', { name: 'My routine' })).toBeInTheDocument();

    const editor = screen.getByRole('region', { name: 'Monday exercises' });
    expect(within(editor).getByText('Goblet Squat')).toBeInTheDocument();

    // Editing the sets updates the routine and what localStorage holds.
    fireEvent.change(within(editor).getByLabelText('Goblet Squat sets'), {
      target: { value: '4' },
    });
    expect(within(editor).getByLabelText('Goblet Squat sets')).toHaveValue(4);
    expect(localStorage.getItem('fitness-club-routine-v1')).toContain('"sets":4');

    fireEvent.click(
      within(editor).getByRole('button', { name: 'Remove Goblet Squat from Monday' }),
    );
    expect(
      within(editor).queryByRole('button', { name: 'Remove Goblet Squat from Monday' }),
    ).not.toBeInTheDocument();
    expect(within(editor).getByText('Your week is blank.')).toBeInTheDocument();
  });

  test('loading a split fills the builder with that week', async () => {
    renderApp();

    const card = screen.getByRole('heading', { name: 'Upper / Lower 4-Day' }).closest('article');
    fireEvent.click(within(card).getByRole('button', { name: /Load this split/ }));

    expect(await screen.findByRole('heading', { name: 'My routine' })).toBeInTheDocument();
    expect(screen.getByText(/Based on/)).toHaveTextContent('Upper / Lower 4-Day');

    const monday = screen.getByRole('region', { name: 'Monday exercises' });
    expect(within(monday).getByText('Dumbbell Bench Press')).toBeInTheDocument();

    // Tuesday is the first lower-body day of this split.
    fireEvent.click(screen.getByRole('button', { name: 'Tuesday, 4 exercises' }));
    const tuesday = screen.getByRole('region', { name: 'Tuesday exercises' });
    expect(within(tuesday).getByText('Goblet Squat')).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('fitness-club-routine-v1')).splitId).toBe(
      'upper-lower',
    );
  });

  test('registering opens the diet tracker and logging food updates totals and storage', async () => {
    // /diet is protected, so a logged-out visitor lands on the login form first.
    renderApp('/diet');
    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: 'Create account' }));
    expect(await screen.findByRole('heading', { name: 'Create your account' })).toBeInTheDocument();

    // Submitting an empty form explains what is missing instead of saving.
    fireEvent.click(screen.getByRole('button', { name: 'Create my account' }));
    expect(screen.getByText('Enter your name (at least 2 letters).')).toBeInTheDocument();
    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument();
    expect(localStorage.getItem('fitness-club-session-v1')).toBeNull();

    await registerAndOpenDiet();
    expect(screen.getByText(/Hi Asha/)).toBeInTheDocument();

    // 62 kg woman, lightly active, losing fat → 1330 kcal and 124 g protein.
    expect(screen.getByText('kcal daily target').closest('div')).toHaveTextContent('1330');
    expect(screen.getByText('Protein target').closest('div')).toHaveTextContent('124 g');

    const loggedDay = screen.getByLabelText('Day').value;
    fireEvent.change(screen.getByLabelText('Servings'), { target: { value: '2' } });
    fireEvent.click(screen.getByRole('button', { name: /Add to log/ }));

    const row = screen.getByText('Roti × 2').closest('li');
    expect(within(row).getByText('208 kcal')).toBeInTheDocument();
    expect(within(row).getByText('P 6 · C 40 · F 5')).toBeInTheDocument();
    expect(screen.getByText('1122 kcal left')).toBeInTheDocument();

    const saved = JSON.parse(localStorage.getItem('fitness-club-diet-v1'));
    expect(saved['asha@example.com'][loggedDay]).toHaveLength(1);
    expect(saved['asha@example.com'][loggedDay][0]).toMatchObject({
      name: 'Roti',
      servings: 2,
      calories: 208,
    });

    fireEvent.click(screen.getByRole('button', { name: 'Remove Roti × 2' }));
    expect(screen.getByText('Nothing logged yet.')).toBeInTheDocument();
    expect(screen.getByText('1330 kcal left')).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('fitness-club-diet-v1'))['asha@example.com'][loggedDay]).toHaveLength(0);
  });

  test('logging out protects the diet route and logging in returns to it', async () => {
    renderApp('/login');
    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: 'Create account' }));
    await registerAndOpenDiet();

    // Logging out from the protected page shows the login form instead.
    fireEvent.click(screen.getByRole('button', { name: 'Log out' }));
    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();

    // The split list is public even while logged out...
    fireEvent.click(screen.getByRole('link', { name: 'Splits' }));
    expect(await screen.findByRole('heading', { name: /Build a week/ })).toBeInTheDocument();

    // ...but the diet tracker still sends you back to the login form.
    fireEvent.click(screen.getByRole('link', { name: 'Diet tracker' }));
    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'asha@example.com' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'wrongpass' } });
    fireEvent.click(screen.getByRole('button', { name: 'Log in' }));
    expect(screen.getByText('Email or password is incorrect.')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'secret123' } });
    fireEvent.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByRole('heading', { name: 'Diet tracker' })).toBeInTheDocument();
    expect(screen.getByText('Hi, Asha')).toBeInTheDocument();
  });
});

describe('UI tests', () => {
  test('the muscle filter and (debounced) search update the exercise list on screen', async () => {
    renderApp('/exercises');
    expect(screen.getByText(/Showing 9 of 18 exercises/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Legs' }));
    expect(screen.getByText(/Showing 3 of 18 exercises for legs/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Goblet Squat' })).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: 'Dumbbell Bench Press' }),
    ).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Search'), { target: { value: 'squat' } });
    // Search is debounced, so the list updates a moment after typing stops.
    expect(await screen.findByText(/Showing 1 of 18/)).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: 'Romanian Deadlift' }),
    ).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Search'), { target: { value: 'nothing-here' } });
    expect(await screen.findByText('Nothing matches that.')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(await screen.findByText(/Showing 9 of 18 exercises/)).toBeInTheDocument();
  });

  test('editing weight in the diet tracker recalculates the daily targets', async () => {
    renderApp('/login');
    await screen.findByRole('heading', { name: 'Welcome back' });
    fireEvent.click(screen.getByRole('link', { name: 'Create account' }));
    await registerAndOpenDiet();

    fireEvent.click(screen.getByRole('button', { name: 'Edit my details' }));
    expect(screen.getByRole('heading', { name: 'Your details' })).toBeInTheDocument();
    expect(screen.getByLabelText('Weight (kg)')).toHaveValue(62);

    fireEvent.change(screen.getByLabelText('Weight (kg)'), { target: { value: '70' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save details' }));

    // 70 kg at 2 g per kg → 140 g protein; calories move up to 1440.
    expect(screen.queryByRole('heading', { name: 'Your details' })).not.toBeInTheDocument();
    expect(screen.getByText('Protein target').closest('div')).toHaveTextContent('140 g');
    expect(screen.getByText('kcal daily target').closest('div')).toHaveTextContent('1440');
    expect(JSON.parse(localStorage.getItem('fitness-club-users-v1'))[0].weightKg).toBe(70);

    // 70 kg at 162 cm is a BMI of 26.7 — above the healthy range — so the
    // tracker says so and notes that her goal (lose fat) already fits.
    expect(screen.getByText('26.7')).toBeInTheDocument();
    expect(screen.getByText('Overweight')).toBeInTheDocument();
    expect(
      screen.getByText(/above the healthy weight range for your height/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/Healthy range for 162 cm/)).toBeInTheDocument();
    expect(screen.getByText(/lines up with this suggestion/)).toBeInTheDocument();
  });

  test('hitting every nutrient target shows the "doing great" banner', async () => {
    renderApp('/login');
    await screen.findByRole('heading', { name: 'Welcome back' });
    fireEvent.click(screen.getByRole('link', { name: 'Create account' }));
    await registerAndOpenDiet();

    // Nothing eaten yet, so there is no celebration.
    expect(screen.queryByText(/goal completed/i)).not.toBeInTheDocument();

    // For Asha the targets are 1330 kcal, 124 g protein, 125 g carbs, 37 g fat.
    fireEvent.click(screen.getByRole('button', { name: 'Add a custom food' }));
    fireEvent.change(screen.getByLabelText('Food name'), { target: { value: 'Perfect day' } });
    fireEvent.change(screen.getByLabelText('Calories (kcal)'), { target: { value: '1330' } });
    fireEvent.change(screen.getByLabelText('Protein (g)'), { target: { value: '124' } });
    fireEvent.change(screen.getByLabelText('Carbs (g)'), { target: { value: '125' } });
    fireEvent.change(screen.getByLabelText('Fat (g)'), { target: { value: '37' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add custom food' }));

    expect(screen.getByText("You're doing great.")).toBeInTheDocument();
    expect(
      screen.getByText(/Protein goal completed, carbs, fat and calories all on target/),
    ).toBeInTheDocument();

    // Each macro row carries its own tick; calories read "on target".
    expect(screen.getAllByText('✓ Goal completed')).toHaveLength(3);
    expect(screen.getByText('✓ On target')).toBeInTheDocument();
  });

  test('an unknown route shows the 404 page with a way back', () => {
    renderApp('/squat-rack-9');

    expect(screen.getByRole('heading', { name: 'This rack is empty.' })).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Back to home' }),
    ).toBeInTheDocument();
  });
});


describe('Features added for the course topics', () => {
  beforeEach(() => localStorage.clear());

  test('sortExercises sorts a copy by name without changing the original', () => {
    const original = [...EXERCISES];
    const sorted = sortExercises(EXERCISES, 'name');
    expect(sorted.map((e) => e.name)).toEqual([...original.map((e) => e.name)].sort((a, b) => a.localeCompare(b)));
    expect(EXERCISES).toEqual(original);
  });

  test('validateTrial accepts a good form and flags a bad one', () => {
    expect(validateTrial({ name: 'Asha', phone: '98765 43210', slot: 'Morning' })).toEqual({});
    const errors = validateTrial({ name: '', phone: '123', slot: '' });
    expect(Object.keys(errors).sort()).toEqual(['name', 'phone', 'slot']);
  });

  test('pagination shows 9 exercises first and "Show more" reveals the rest', () => {
    renderApp('/exercises');
    expect(screen.getByText(/Showing 9 of 18 exercises/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Show more/ }));
    expect(screen.getByText(/Showing 18 of 18 exercises/)).toBeInTheDocument();
  });

  test('Join now opens the free trial modal, validates, then books with a toast', async () => {
    renderApp();
    fireEvent.click(screen.getByRole('button', { name: 'Join now' }));
    const dialog = await screen.findByRole('dialog');

    fireEvent.click(within(dialog).getByRole('button', { name: 'Book my free trial' }));
    expect(within(dialog).getByText('Enter your name.')).toBeInTheDocument();

    fireEvent.change(within(dialog).getByLabelText('Your name'), { target: { value: 'Asha Rao' } });
    fireEvent.change(within(dialog).getByLabelText('Mobile number'), { target: { value: '9876543210' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Book my free trial' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Free trial booked, Asha!');
    expect(JSON.parse(localStorage.getItem('fitness-club-trial-v1'))).toHaveLength(1);
  });

  test('the theme toggle switches dark and light and remembers the choice', () => {
    renderApp();
    const toggle = screen.getByRole('button', { name: /Switch to (dark|light) mode/ });
    const before = document.documentElement.getAttribute('data-theme');
    fireEvent.click(toggle);
    const after = document.documentElement.getAttribute('data-theme');
    expect(after).not.toBe(before);
    expect(localStorage.getItem('fitness-club-theme')).toBe(after);
  });

  test('the footer shows the Rajpura address and social links', () => {
    renderApp();
    expect(screen.getByText(/Rajpura, Punjab 140401/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /on Instagram/ })).toHaveAttribute('href');
    expect(screen.getByRole('link', { name: /on YouTube/ })).toHaveAttribute('href');
  });

  test('youtubeUrl builds a tutorial search for the exercise', () => {
    const url = youtubeUrl({ name: 'Goblet Squat' });
    expect(url).toBe('https://www.youtube.com/results?search_query=Goblet%20Squat%20proper%20form%20tutorial');
  });

  test('exercise cards link to a YouTube tutorial and long tips have Read more', () => {
    renderApp('/exercises');
    expect(screen.getByRole('link', { name: 'Watch Push-Up tutorial on YouTube' })).toHaveAttribute(
      'href',
      expect.stringContaining('youtube.com'),
    );
    const readMore = screen.getAllByRole('button', { name: 'Read more' })[0];
    fireEvent.click(readMore);
    expect(screen.getAllByRole('button', { name: 'Show less' }).length).toBeGreaterThan(0);
  });

  test('the home slider moves to the next photo and back', () => {
    renderApp();
    const dots = screen.getAllByRole('button', { name: /Show photo \d of 5/ });
    expect(dots[0]).toHaveAttribute('aria-current', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Next photo' }));
    expect(dots[1]).toHaveAttribute('aria-current', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Previous photo' }));
    expect(dots[0]).toHaveAttribute('aria-current', 'true');
  });

  test('the routine page adds an exercise from its simple dropdown', async () => {
    renderApp('/routine');
    const select = await screen.findByLabelText('Add an exercise to Monday');
    fireEvent.change(select, { target: { value: 'plank' } });
    const editor = screen.getByRole('region', { name: 'Monday exercises' });
    expect(within(editor).getByText('Plank')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Plank added to Monday.');
  });
});
