import { ACTIVITY_LEVELS, GOALS } from '../data/nutritionData.jsx';

// Pure functions behind the diet tracker. No React here, so they can be
// tested with plain numbers.

const pick = (list, id, fallback) => list.find((item) => item.id === id) || fallback;

// Local date as YYYY-MM-DD, used to file each food entry under its day.
export function dateKey(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

// Resting energy from the Mifflin-St Jeor equation, multiplied by an
// activity factor. Calories then move with the goal, and protein follows
// body weight: 2 g per kg when cutting, 1.6 g per kg otherwise.
export function calculateTargets(profile) {
  const { sex, age, heightCm, weightKg, activity, goal } = profile;
  const activityFactor = pick(ACTIVITY_LEVELS, activity, ACTIVITY_LEVELS[1]).factor;
  const goalAdjustment = pick(GOALS, goal, GOALS[1]).adjust;

  const resting = 10 * weightKg + 6.25 * heightCm - 5 * age + (sex === 'female' ? -161 : 5);
  const round10 = (value) => Math.round(value / 10) * 10;

  const maintenance = round10(resting * activityFactor);
  const calories = Math.max(1200, maintenance + goalAdjustment);
  const protein = Math.round(weightKg * (goal === 'lose' ? 2 : 1.6));
  const fat = Math.round((calories * 0.25) / 9);
  const carbs = Math.max(0, Math.round((calories - protein * 4 - fat * 9) / 4));

  return {
    resting: Math.round(resting),
    maintenance,
    calories,
    protein,
    carbs,
    fat,
    waterLitres: Math.round(weightKg * 0.035 * 10) / 10,
  };
}

// Multiply a preset by the number of servings. Portions are clamped to a
// sane range so a typo in the servings box cannot log 100 plates of rice.
export function scaleFood(food, servings = 1) {
  const portion = Math.min(10, Math.max(0.25, Number(servings) || 1));
  const toOneDecimal = (value) => Math.round(value * portion * 10) / 10;

  return {
    name: food.name,
    serving: food.serving || '',
    servings: portion,
    calories: Math.round(food.calories * portion),
    protein: toOneDecimal(food.protein),
    carbs: toOneDecimal(food.carbs),
    fat: toOneDecimal(food.fat),
  };
}

export function totalsForEntries(entries) {
  const sum = entries.reduce(
    (totals, entry) => ({
      calories: totals.calories + entry.calories,
      protein: totals.protein + entry.protein,
      carbs: totals.carbs + entry.carbs,
      fat: totals.fat + entry.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  );

  return {
    calories: Math.round(sum.calories),
    protein: Math.round(sum.protein * 10) / 10,
    carbs: Math.round(sum.carbs * 10) / 10,
    fat: Math.round(sum.fat * 10) / 10,
  };
}

// Below 90% of a target there is still room to go, 90–105% counts as met,
// and more than that is over. The diet page turns the tone into a label
// such as "kcal left", "Goal met" or "Over by…".
export function nutrientStatus(consumed, target) {
  if (!target) return { percent: 0, tone: 'low' };

  const percent = Math.round((consumed / target) * 100);
  let tone = 'low';
  if (percent > 105) tone = 'over';
  else if (percent >= 90) tone = 'met';
  return { percent, tone };
}

// ---------- Goal feedback and body-weight advice ----------
// Added for the "are my nutrients on track?" banner and the height/weight
// check. Like the rest of this file, nothing here imports React.

export const NUTRIENT_ROWS = [
  { key: 'calories', label: 'Calories', unit: 'kcal' },
  { key: 'protein', label: 'Protein', unit: 'g' },
  { key: 'carbs', label: 'Carbs', unit: 'g' },
  { key: 'fat', label: 'Fat', unit: 'g' },
];

const list = (items) => items.map((item) => item.label.toLowerCase()).join(', ');
const capitalise = (text) => text.charAt(0).toUpperCase() + text.slice(1);

// Looks at the four nutrients together and writes the little "you're doing
// great / protein goal completed" message. A goal counts as completed from
// 90% of its target; anything over 105% is called out as a little over.
export function goalFeedback(totals, targets) {
  const items = NUTRIENT_ROWS.map((row) => ({
    ...row,
    consumed: totals[row.key],
    target: targets[row.key],
    ...nutrientStatus(totals[row.key], targets[row.key]),
  }));

  const completed = items.filter((item) => item.tone !== 'low');
  const remaining = items.filter((item) => item.tone === 'low');
  const over = items.filter((item) => item.tone === 'over');
  const allComplete = completed.length === items.length;

  if (allComplete) {
    return {
      items,
      completed,
      remaining,
      over,
      allComplete,
      title: "You're doing great.",
      message: over.length
        ? `Every goal is hit. ${capitalise(list(over))} ${over.length > 1 ? 'are' : 'is'} a little over — fine once in a while.`
        : 'Protein goal completed, carbs, fat and calories all on target today. Keep it up.',
    };
  }

  if (completed.length) {
    return {
      items,
      completed,
      remaining,
      over,
      allComplete,
      title: `${capitalise(list(completed))} goal${completed.length > 1 ? 's' : ''} completed.`,
      message: `Nice work. Still to go today: ${list(remaining)}.`,
    };
  }

  return { items, completed, remaining, over, allComplete, title: '', message: '' };
}

// ---------- BMI, healthy weight range and advice ----------

// Healthy weight at a height for BMI 18.5–24.9, rounded to the nearest half kg.
export function healthyWeightRange(heightCm) {
  const metres = Number(heightCm) / 100;
  const roundHalf = (value) => Math.round(value * 2) / 2;
  return { minKg: roundHalf(18.5 * metres * metres), maxKg: roundHalf(24.9 * metres * metres) };
}

export const formatKg = (kg) => (Number.isInteger(kg) ? String(kg) : kg.toFixed(1));

// The four adult BMI bands used by the WHO. BMI is only a screening number:
// it cannot tell muscle from fat, so the wording stays gentle.
export function bmiCategory(bmi) {
  if (bmi < 18.5) return { id: 'under', label: 'Underweight', tone: 'low' };
  if (bmi < 25) return { id: 'healthy', label: 'Healthy weight', tone: 'good' };
  if (bmi < 30) return { id: 'overweight', label: 'Overweight', tone: 'high' };
  return { id: 'obese', label: 'Obese', tone: 'high' };
}

export function goalLabel(goalId) {
  return pick(GOALS, goalId, GOALS[1]).label;
}

// Given a height and weight, say where the person stands and what would be
// a sensible goal. Returns null until both numbers are filled in.
export function weightAdvice({ heightCm, weightKg } = {}) {
  const height = Number(heightCm);
  const weight = Number(weightKg);
  if (!Number.isFinite(height) || !Number.isFinite(weight)) return null;
  if (height < 100 || height > 250 || weight < 30 || weight > 300) return null;

  const metres = height / 100;
  const bmi = Math.round((weight / (metres * metres)) * 10) / 10;
  const category = bmiCategory(bmi);
  const range = healthyWeightRange(height);

  const advice = {
    under: {
      suggestedGoal: 'gain',
      headline: 'You are below the healthy weight range for your height.',
      detail:
        'You may be undernourished. A small calorie surplus (about 300 kcal), strength training and 1.6 g of protein per kg would help you build healthy weight.',
    },
    healthy: {
      suggestedGoal: 'maintain',
      headline: 'You are in the healthy weight range for your height.',
      detail:
        'Maintaining is a sensible default: keep training, eat enough protein and let your weight stay steady. If you want more muscle, choose Build muscle instead.',
    },
    overweight: {
      suggestedGoal: 'lose',
      headline: 'You are above the healthy weight range for your height.',
      detail:
        'A gentle calorie deficit (about 500 kcal below maintenance), 2 g of protein per kg and your 3-day split would let you lose fat while keeping muscle.',
    },
    obese: {
      suggestedGoal: 'lose',
      headline: 'Your BMI is in the obese range.',
      detail:
        'Start with a gentle deficit and low-impact movement such as walking or cycling, and treat a doctor as a partner in this. Small steps, repeated, work.',
    },
  }[category.id];

  return { bmi, category, range, ...advice };
}

// Rows for the height–weight table: 145–195 cm in 5 cm steps. If a profile
// height is passed and it is not one of those steps, it is added and marked.
export function heightGuideRows(profileHeight) {
  const heights = new Set();
  for (let height = 145; height <= 195; height += 5) heights.add(height);

  const rounded = Math.round(Number(profileHeight));
  const hasProfile = Number.isFinite(rounded) && rounded >= 100 && rounded <= 250;
  if (hasProfile) heights.add(rounded);

  return [...heights]
    .sort((a, b) => a - b)
    .map((heightCm) => ({
      heightCm,
      ...healthyWeightRange(heightCm),
      isYou: hasProfile && heightCm === rounded,
    }));
}
