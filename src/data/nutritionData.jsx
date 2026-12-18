// Food and activity data for the diet tracker. Values are rough averages per
// serving, which is plenty for a simple food log. Edit them here only.

export const ACTIVITY_LEVELS = [
  { id: 'sedentary', label: 'Sedentary — desk job, little exercise', factor: 1.2 },
  { id: 'light', label: 'Lightly active — 1–3 workouts a week', factor: 1.375 },
  { id: 'moderate', label: 'Moderately active — 3–5 workouts a week', factor: 1.55 },
  { id: 'active', label: 'Very active — 6+ workouts a week', factor: 1.725 },
];

export const GOALS = [
  { id: 'lose', label: 'Lose fat', adjust: -500 },
  { id: 'maintain', label: 'Maintain weight', adjust: 0 },
  { id: 'gain', label: 'Build muscle', adjust: 300 },
];

export const FOOD_PRESETS = [
  { id: 'roti', name: 'Roti', serving: '1 roti (40 g)', calories: 104, protein: 3, carbs: 20, fat: 2.5 },
  { id: 'rice', name: 'Cooked rice', serving: '1 cup (150 g)', calories: 205, protein: 4, carbs: 45, fat: 0.5 },
  { id: 'dal', name: 'Dal', serving: '1 bowl (150 g)', calories: 150, protein: 9, carbs: 22, fat: 4 },
  { id: 'sabzi', name: 'Mixed vegetable sabzi', serving: '1 bowl (150 g)', calories: 120, protein: 3, carbs: 12, fat: 7 },
  { id: 'egg', name: 'Egg', serving: '1 large egg', calories: 78, protein: 6.3, carbs: 0.6, fat: 5.3 },
  { id: 'chicken', name: 'Chicken breast', serving: '100 g, cooked', calories: 165, protein: 31, carbs: 0, fat: 3.6 },
  { id: 'paneer', name: 'Paneer', serving: '100 g', calories: 265, protein: 18, carbs: 3.4, fat: 20.8 },
  { id: 'curd', name: 'Curd (low fat)', serving: '1 cup (200 g)', calories: 100, protein: 8, carbs: 9, fat: 3 },
  { id: 'milk', name: 'Milk (toned)', serving: '1 glass (250 ml)', calories: 120, protein: 8, carbs: 12, fat: 4 },
  { id: 'banana', name: 'Banana', serving: '1 medium', calories: 105, protein: 1.3, carbs: 27, fat: 0.4 },
  { id: 'apple', name: 'Apple', serving: '1 medium', calories: 95, protein: 0.5, carbs: 25, fat: 0.3 },
  { id: 'oats', name: 'Oats (dry)', serving: '50 g', calories: 190, protein: 6.5, carbs: 33, fat: 3.5 },
  { id: 'peanuts', name: 'Peanuts', serving: '30 g', calories: 170, protein: 7, carbs: 5, fat: 14 },
  { id: 'soya', name: 'Soya chunks (dry)', serving: '50 g', calories: 172, protein: 26, carbs: 17, fat: 0.5 },
  { id: 'almonds', name: 'Almonds', serving: '20 g', calories: 116, protein: 4.2, carbs: 4.3, fat: 10 },
  { id: 'whey', name: 'Whey protein', serving: '1 scoop (30 g)', calories: 120, protein: 24, carbs: 3, fat: 1.5 },
  { id: 'ghee', name: 'Ghee', serving: '1 tsp (5 g)', calories: 45, protein: 0, carbs: 0, fat: 5 },
  { id: 'idli', name: 'Idli', serving: '2 medium', calories: 140, protein: 4, carbs: 30, fat: 0.6 },
  { id: 'dosa', name: 'Dosa (plain)', serving: '1 medium', calories: 130, protein: 3.5, carbs: 22, fat: 3.5 },
  { id: 'salad', name: 'Vegetable salad', serving: '1 bowl', calories: 60, protein: 2, carbs: 8, fat: 2 },
];
