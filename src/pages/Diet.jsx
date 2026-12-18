import { useMemo, useState } from 'react';
import FormField from '../components/FormField.jsx';
import HeightWeightTable from '../components/HeightWeightTable.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useFitness } from '../context/FitnessContext.jsx';
import { useNutrition } from '../context/NutritionContext.jsx';
import { ACTIVITY_LEVELS, FOOD_PRESETS, GOALS } from '../data/nutritionData.jsx';
import {
  calculateTargets,
  dateKey,
  formatKg,
  goalFeedback,
  goalLabel,
  nutrientStatus,
  scaleFood,
  totalsForEntries,
  weightAdvice,
} from '../utils/nutritionHelpers.jsx';

// Calorie and nutrient tracker. Targets come from the signed-in user's
// weight (and other basics); food entries come from NutritionContext.
// Which day is on screen, and the half-filled forms, are local state.

const BLANK_CUSTOM = { name: '', calories: '', protein: '', carbs: '', fat: '' };

const detailsFrom = (user) => ({
  age: user.age,
  sex: user.sex,
  heightCm: user.heightCm,
  weightKg: user.weightKg,
  activity: user.activity,
  goal: user.goal,
});

// Short, plain-language verdict for one nutrient row.
function statusNote(key, consumed, target) {
  const { tone } = nutrientStatus(consumed, target);
  const diff = Math.round(Math.abs(target - consumed));

  if (key === 'calories') {
    if (tone === 'over') return `Over by ${diff} kcal`;
    if (tone === 'met') return '✓ On target';
    return `${diff} kcal left`;
  }
  if (tone === 'over') return `${diff} g over`;
  if (tone === 'met') return '✓ Goal completed';
  return `${diff} g to go`;
}

const oneDecimal = (value) => (Number.isInteger(value) ? value : value.toFixed(1));

export default function Diet() {
  const { user, updateProfile } = useAuth();
  const { entriesFor, addFood, removeFood } = useNutrition();
  const { showToast } = useFitness();

  const [day, setDay] = useState(() => dateKey());
  const [presetId, setPresetId] = useState(FOOD_PRESETS[0].id);
  const [servings, setServings] = useState('1');
  const [customOpen, setCustomOpen] = useState(false);
  const [custom, setCustom] = useState(BLANK_CUSTOM);
  const [customError, setCustomError] = useState('');
  const [editing, setEditing] = useState(false);
  const [details, setDetails] = useState(() => detailsFrom(user));
  const [detailErrors, setDetailErrors] = useState({});

  // useMemo: the targets only need recalculating when the profile changes.
  const targets = useMemo(() => calculateTargets(user), [user]);
  const entries = entriesFor(day);
  // useMemo: totals are recalculated only when the entries for this day change.
  const totals = useMemo(() => totalsForEntries(entries), [entries]);

  const today = dateKey();
  const validDay = /^\d{4}-\d{2}-\d{2}$/.test(day);
  const dayLabel = validDay
    ? day === today
      ? 'Today'
      : new Date(`${day}T00:00:00`).toLocaleDateString(undefined, {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
        })
    : 'Pick a day';

  // useMemo: the four nutrient rows and the "doing great" message only
  // change when what was eaten or the targets change.
  const feedback = useMemo(() => goalFeedback(totals, targets), [totals, targets]);

  // useMemo: BMI and the healthy weight range come from the saved profile.
  const advice = useMemo(() => weightAdvice(user), [user]);

  const changeDay = (value) => {
    if (value) setDay(value); // ignore the empty value while a date is being retyped
  };

  const handlePreset = (event) => {
    event.preventDefault();
    const food = FOOD_PRESETS.find((item) => item.id === presetId);
    if (!food) return;

    const scaled = scaleFood(food, servings);
    addFood(day, scaled);
    const label = scaled.servings !== 1 ? `${scaled.name} × ${scaled.servings}` : scaled.name;
    showToast(`${label} added to ${dayLabel === 'Today' ? 'today' : dayLabel}.`);
    setServings('1');
  };

  const handleCustomChange = (event) => {
    const { name, value } = event.target;
    setCustom((current) => ({ ...current, [name]: value }));
  };

  const handleCustom = (event) => {
    event.preventDefault();
    const name = custom.name.trim();
    const calories = Number(custom.calories);
    const macros = ['protein', 'carbs', 'fat'].map((key) => Number(custom[key]) || 0);

    if (name.length < 2) {
      setCustomError('Give the food a name (at least 2 letters).');
      return;
    }
    if (custom.calories.trim() === '' || !Number.isFinite(calories) || calories < 0 || calories > 5000) {
      setCustomError('Enter calories between 0 and 5000.');
      return;
    }
    if (macros.some((value) => value < 0 || value > 300)) {
      setCustomError('Keep each macro between 0 and 300 g.');
      return;
    }

    addFood(day, {
      name,
      serving: '',
      servings: 1,
      calories: Math.round(calories),
      protein: macros[0],
      carbs: macros[1],
      fat: macros[2],
    });
    setCustom(BLANK_CUSTOM);
    setCustomError('');
    setCustomOpen(false);
    showToast(`${name} added.`);
  };

  const handleRemove = (entry) => {
    removeFood(day, entry.id);
    showToast(`${entry.name} removed.`);
  };

  const startEditing = () => {
    // Start from the saved profile so the form never shows stale values.
    setDetails(detailsFrom(user));
    setDetailErrors({});
    setEditing(true);
  };

  const handleDetailsChange = (event) => {
    const { name, value } = event.target;
    setDetails((current) => ({ ...current, [name]: value }));
  };

  const handleSaveDetails = (event) => {
    event.preventDefault();
    const result = updateProfile(details);
    if (!result.ok) {
      setDetailErrors(result.errors);
      return;
    }
    setDetailErrors({});
    setEditing(false);
    showToast('Details saved. Your daily targets are updated.');
  };

  // One click applies the BMI-based suggestion from the panel below.
  const applySuggestedGoal = () => {
    if (!advice) return;
    const result = updateProfile({ ...detailsFrom(user), goal: advice.suggestedGoal });
    if (result.ok) {
      showToast(`Goal set to ${goalLabel(advice.suggestedGoal)}. Your daily targets are updated.`);
    }
  };

  return (
    <div className="container page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Calorie &amp; nutrient tracker</p>
          <h1>Diet tracker</h1>
          <p className="page-subtitle">
            Hi {user.name.split(' ')[0]} — your targets are estimated from your weight (
            {user.weightKg} kg), height, age and activity. Log what you eat and watch the
            bars: calories and protein are the two to keep an eye on.
          </p>
        </div>
        {!editing && (
          <button type="button" className="btn btn-ghost btn-small" onClick={startEditing}>
            Edit my details
          </button>
        )}
      </div>

      {editing && (
        <form className="panel details-panel" onSubmit={handleSaveDetails} noValidate>
          <div className="panel-heading">
            <div>
              <h2>Your details</h2>
              <p>These decide your daily targets. Update your weight whenever it changes.</p>
            </div>
          </div>

          <div className="details-grid">
            <FormField label="Age" error={detailErrors.age}>
              <input type="number" name="age" min="13" max="100" value={details.age} onChange={handleDetailsChange} />
            </FormField>
            <FormField label="Sex" error={detailErrors.sex}>
              <select name="sex" value={details.sex} onChange={handleDetailsChange}>
                <option value="female">Female</option>
                <option value="male">Male</option>
              </select>
            </FormField>
            <FormField label="Height (cm)" error={detailErrors.heightCm}>
              <input type="number" name="heightCm" min="100" max="250" value={details.heightCm} onChange={handleDetailsChange} />
            </FormField>
            <FormField label="Weight (kg)" error={detailErrors.weightKg}>
              <input type="number" name="weightKg" min="30" max="300" step="0.1" value={details.weightKg} onChange={handleDetailsChange} />
            </FormField>
            <FormField label="Activity level" error={detailErrors.activity}>
              <select name="activity" value={details.activity} onChange={handleDetailsChange}>
                {ACTIVITY_LEVELS.map((level) => (
                  <option key={level.id} value={level.id}>{level.label}</option>
                ))}
              </select>
            </FormField>
            <FormField label="Goal" error={detailErrors.goal}>
              <select name="goal" value={details.goal} onChange={handleDetailsChange}>
                {GOALS.map((goal) => (
                  <option key={goal.id} value={goal.id}>{goal.label}</option>
                ))}
              </select>
            </FormField>
          </div>

          <div className="confirm-actions">
            <button type="submit" className="btn btn-dark btn-small">Save details</button>
            <button type="button" className="btn btn-ghost btn-small" onClick={() => setEditing(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      <dl className="summary-band">
        <div>
          <dt>{targets.calories}</dt>
          <dd>kcal daily target</dd>
        </div>
        <div>
          <dt>{targets.protein} g</dt>
          <dd>Protein target</dd>
        </div>
        <div>
          <dt>{targets.carbs} g</dt>
          <dd>Carbs target</dd>
        </div>
        <div>
          <dt>{targets.fat} g</dt>
          <dd>Fat target</dd>
        </div>
      </dl>
      <p className="diet-note">
        Resting burn ≈ {targets.resting} kcal · maintenance ≈ {targets.maintenance} kcal ·
        water around {targets.waterLitres} L a day. These are estimates from the
        Mifflin-St Jeor equation, a guide rather than medical advice.
      </p>

      {/* Goal feedback: appears as soon as any nutrient nears its target. */}
      {feedback.title && (
        <div
          className="goal-banner"
          data-tone={feedback.allComplete ? 'complete' : 'partial'}
          aria-live="polite"
        >
          <span className="goal-banner-mark" aria-hidden="true">
            ✓
          </span>
          <div>
            <p className="goal-banner-title">
              <strong>{feedback.title}</strong>
            </p>
            <p>{feedback.message}</p>
          </div>
        </div>
      )}

      {advice && (
        <section className="panel bmi-panel" aria-label="Your BMI and goal suggestion">
          <div className="panel-heading">
            <div>
              <h2>Your height &amp; weight check</h2>
              <p>Where you stand, and a suggestion you are free to ignore.</p>
            </div>
            <span className="bmi-tag">BMI from your saved details</span>
          </div>

          <div className="bmi-grid">
            <div className="bmi-figure" data-tone={advice.category.tone}>
              <strong>{advice.bmi}</strong>
              <span>Your BMI</span>
              <em className="bmi-chip">{advice.category.label}</em>
            </div>

            <div className="bmi-copy">
              <p className="bmi-range">
                Healthy range for {user.heightCm} cm:{' '}
                <strong>
                  {formatKg(advice.range.minKg)}–{formatKg(advice.range.maxKg)} kg
                </strong>
                . You are at {user.weightKg} kg.
              </p>
              <h3>{advice.headline}</h3>
              <p>{advice.detail}</p>

              <div className="bmi-goal">
                {user.goal === advice.suggestedGoal ? (
                  <span className="suggestion-match">
                    ✓ Your goal — {goalLabel(user.goal)} — lines up with this suggestion.
                  </span>
                ) : (
                  <>
                    <button
                      type="button"
                      className="btn btn-dark btn-small"
                      onClick={applySuggestedGoal}
                    >
                      Set my goal to {goalLabel(advice.suggestedGoal)}
                    </button>
                    <span>
                      You chose {goalLabel(user.goal)}. Suggested:{' '}
                      {goalLabel(advice.suggestedGoal)}.
                    </span>
                  </>
                )}
              </div>

              <p className="bmi-caution">
                BMI is a rough screening number for adults and can't tell muscle from fat —
                athletes often read high. If you are pregnant, still growing, or unsure,
                treat this as a prompt to talk to a professional, not a diagnosis.
              </p>
            </div>
          </div>

          <details className="guide-details">
            <summary>See the full height–weight table</summary>
            <HeightWeightTable profileHeight={user.heightCm} />
          </details>
        </section>
      )}

      <div className="builder-layout">
        <section className="panel" aria-label="Food log">
          <div className="panel-heading">
            <div>
              <h2>Food log</h2>
              <p>
                {dayLabel} · aiming for {targets.calories} kcal and {targets.protein} g protein
              </p>
            </div>
            <div className="log-day">
              <FormField label="Day">
                <input type="date" value={day} onChange={(event) => changeDay(event.target.value)} />
              </FormField>
              {day !== today && (
                <button type="button" className="btn btn-ghost btn-small" onClick={() => setDay(today)}>
                  Today
                </button>
              )}
            </div>
          </div>

          <div className="nutrient-list">
            {feedback.items.map((row) => {
              const { percent, tone } = row;
              return (
                <div key={row.key} className="nutrient" data-tone={tone}>
                  <div className="nutrient-head">
                    <strong>{row.label}</strong>
                    <span>
                      {oneDecimal(row.consumed)} / {row.target} {row.unit}
                    </span>
                  </div>
                  <div className="nutrient-track" aria-hidden="true">
                    <div className="nutrient-fill" style={{ width: `${Math.min(100, percent)}%` }} />
                  </div>
                  <p className="nutrient-note">{statusNote(row.key, row.consumed, row.target)}</p>
                </div>
              );
            })}
          </div>

          <h3 className="log-title">Meals &amp; snacks</h3>
          {entries.length ? (
            <ul className="food-list">
              {entries.map((entry) => {
                const label = entry.servings !== 1 ? `${entry.name} × ${entry.servings}` : entry.name;
                return (
                  <li key={entry.id} className="food-row">
                    <div className="food-name">
                      <strong>{label}</strong>
                      <span>{entry.serving || 'Custom food'}</span>
                    </div>
                    <div className="food-macros">
                      <strong>{entry.calories} kcal</strong>
                      <span>
                        P {oneDecimal(entry.protein)} · C {oneDecimal(entry.carbs)} · F{' '}
                        {oneDecimal(entry.fat)}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="remove-button"
                      aria-label={`Remove ${label}`}
                      onClick={() => handleRemove(entry)}
                    >
                      Remove
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="empty-state">
              <strong>Nothing logged yet.</strong>
              <p>
                Add your first meal or snack from the Add food panel. A rough log still
                beats guessing.
              </p>
            </div>
          )}
        </section>

        <aside className="panel picker" aria-label="Add food">
          <div className="panel-heading">
            <div>
              <h2>Add food</h2>
              <p>Typical servings and rough values. Pick a food, then a portion.</p>
            </div>
          </div>

          <form className="preset-form" onSubmit={handlePreset}>
            <FormField label="Food">
              <select value={presetId} onChange={(event) => setPresetId(event.target.value)}>
                {FOOD_PRESETS.map((food) => (
                  <option key={food.id} value={food.id}>
                    {food.name} — {food.serving}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="Servings">
              <input
                type="number"
                min="0.25"
                max="10"
                step="0.25"
                value={servings}
                onChange={(event) => setServings(event.target.value)}
              />
            </FormField>
            <button type="submit" className="btn btn-lime">+ Add to log</button>
          </form>

          <button
            type="button"
            className="btn btn-ghost btn-small custom-toggle"
            aria-expanded={customOpen}
            onClick={() => setCustomOpen((open) => !open)}
          >
            {customOpen ? 'Hide custom food' : 'Add a custom food'}
          </button>

          {customOpen && (
            <form className="custom-form" onSubmit={handleCustom} noValidate>
              <FormField label="Food name">
                <input
                  name="name"
                  value={custom.name}
                  onChange={handleCustomChange}
                  placeholder="Mum's rajma"
                />
              </FormField>
              <div className="custom-grid">
                <FormField label="Calories (kcal)">
                  <input type="number" name="calories" min="0" value={custom.calories} onChange={handleCustomChange} placeholder="180" />
                </FormField>
                <FormField label="Protein (g)">
                  <input type="number" name="protein" min="0" value={custom.protein} onChange={handleCustomChange} placeholder="9" />
                </FormField>
                <FormField label="Carbs (g)">
                  <input type="number" name="carbs" min="0" value={custom.carbs} onChange={handleCustomChange} placeholder="22" />
                </FormField>
                <FormField label="Fat (g)">
                  <input type="number" name="fat" min="0" value={custom.fat} onChange={handleCustomChange} placeholder="4" />
                </FormField>
              </div>
              {customError && (
                <p className="form-error" role="alert">
                  {customError}
                </p>
              )}
              <button type="submit" className="btn btn-dark btn-small">Add custom food</button>
            </form>
          )}

          <p className="picker-note">
            Portion sizes and values are rough averages for home cooking. Logging most
            days matters more than getting every gram right.
          </p>
        </aside>
      </div>
    </div>
  );
}
