import { useState } from 'react';
import { Navigate, NavLink, useLocation } from 'react-router-dom';
import FormField from '../components/FormField.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { ACTIVITY_LEVELS, GOALS } from '../data/nutritionData.jsx';
import { formatKg, goalLabel, weightAdvice } from '../utils/nutritionHelpers.jsx';

// One component for both /login and /register; the route decides the mode.
// All of the form state below is local — no other screen needs a
// half-typed password. On success the AuthContext user changes, this
// component re-renders and the redirect below sends the person onward.

const EMPTY_REGISTER = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
  age: '',
  sex: '',
  heightCm: '',
  weightKg: '',
  activity: 'light',
  goal: 'maintain',
};

export default function Auth({ mode = 'login' }) {
  const isRegister = mode === 'register';
  const { user, login, register } = useAuth();
  const location = useLocation();

  // Protected pages send people here with the page they wanted.
  const redirectTo = location.state?.from || '/diet';

  const [form, setForm] = useState(EMPTY_REGISTER);
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});

  // Not a hook, so it can sit anywhere: as soon as height and weight are
  // both filled in, work out BMI and a suggested goal and show it below.
  // It is only a suggestion — the person still picks their own goal.
  const advice = isRegister ? weightAdvice(form) : null;

  if (user) return <Navigate to={redirectTo} replace />;

  const handleChange = (event) => {
    const { name, value } = event.target;
    const update = isRegister ? setForm : setLoginForm;
    update((current) => ({ ...current, [name]: value }));
  };

  const handleLogin = (event) => {
    event.preventDefault();
    const result = login(loginForm.email, loginForm.password);
    setErrors(result.ok ? {} : result.errors);
  };

  const handleRegister = (event) => {
    event.preventDefault();
    const result = register(form);
    setErrors(result.ok ? {} : result.errors);
  };

  return (
    <div className="container auth-page">
      <div className="auth-grid">
        <section className="auth-intro" aria-label="What an account unlocks">
          <p className="eyebrow">Fitness Club account</p>
          <h2>
            Your week,
            <br />
            <span>your numbers.</span>
          </h2>
          <p className="auth-intro-text">
            An account is only needed for the diet side of Fitness Club. Splits, exercises
            and the routine builder keep working without one.
          </p>
          <ul className="auth-perks">
            <li>A daily calorie target estimated from your age, height, weight and activity.</li>
            <li>Protein, carbs and fat targets that move with your body weight.</li>
            <li>A food log that shows where you stand against each target, day by day.</li>
          </ul>
        </section>

        <section className="auth-card" aria-label={isRegister ? 'Create account' : 'Log in'}>
          <div className="auth-tabs">
            <NavLink to="/login" end>
              Log in
            </NavLink>
            <NavLink to="/register" end>
              Create account
            </NavLink>
          </div>

          <h1>{isRegister ? 'Create your account' : 'Welcome back'}</h1>
          <p className="auth-lead">
            {isRegister
              ? 'A few basics first. We use them once to work out your daily numbers — after that you only need your email and password to log in.'
              : 'Log in to open your diet tracker and pick up where you left off.'}
          </p>

          {isRegister ? (
            <form className="auth-form" onSubmit={handleRegister} noValidate>
              <FormField label="Full name" error={errors.name}>
                <input
                  name="name"
                  autoComplete="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Asha Rao"
                />
              </FormField>

              <FormField label="Email" error={errors.email}>
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                />
              </FormField>

              <div className="field-row two">
                <FormField label="Password" error={errors.password}>
                  <input
                    type="password"
                    name="password"
                    autoComplete="new-password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="At least 6 characters"
                  />
                </FormField>
                <FormField label="Confirm password" error={errors.confirmPassword}>
                  <input
                    type="password"
                    name="confirmPassword"
                    autoComplete="new-password"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    placeholder="Repeat password"
                  />
                </FormField>
              </div>

              <div className="field-row three">
                <FormField label="Age" error={errors.age}>
                  <input
                    type="number"
                    name="age"
                    min="13"
                    max="100"
                    value={form.age}
                    onChange={handleChange}
                    placeholder="28"
                  />
                </FormField>
                <FormField label="Sex" error={errors.sex}>
                  <select name="sex" value={form.sex} onChange={handleChange}>
                    <option value="">Select</option>
                    <option value="female">Female</option>
                    <option value="male">Male</option>
                  </select>
                </FormField>
                <FormField label="Height (cm)" error={errors.heightCm}>
                  <input
                    type="number"
                    name="heightCm"
                    min="100"
                    max="250"
                    value={form.heightCm}
                    onChange={handleChange}
                    placeholder="162"
                  />
                </FormField>
              </div>

              <div className="field-row two">
                <FormField label="Weight (kg)" error={errors.weightKg}>
                  <input
                    type="number"
                    name="weightKg"
                    min="30"
                    max="300"
                    step="0.1"
                    value={form.weightKg}
                    onChange={handleChange}
                    placeholder="62"
                  />
                </FormField>
                <FormField label="Activity level" error={errors.activity}>
                  <select name="activity" value={form.activity} onChange={handleChange}>
                    {ACTIVITY_LEVELS.map((level) => (
                      <option key={level.id} value={level.id}>
                        {level.label}
                      </option>
                    ))}
                  </select>
                </FormField>
              </div>

              <FormField label="Goal" error={errors.goal}>
                <select name="goal" value={form.goal} onChange={handleChange}>
                  {GOALS.map((goal) => (
                    <option key={goal.id} value={goal.id}>
                      {goal.label}
                    </option>
                  ))}
                </select>
              </FormField>

              {advice && (
                <div className="suggestion" data-tone={advice.category.tone}>
                  <p className="suggestion-title">
                    Your BMI is {advice.bmi} · {advice.category.label}
                  </p>
                  <p>
                    {advice.headline} {advice.detail}
                  </p>
                  <p className="suggestion-range">
                    Healthy weight range for {form.heightCm} cm:{' '}
                    <strong>
                      {formatKg(advice.range.minKg)}–{formatKg(advice.range.maxKg)} kg
                    </strong>
                    .
                  </p>
                  <div className="suggestion-actions">
                    {form.goal === advice.suggestedGoal ? (
                      <span className="suggestion-match">
                        ✓ Your goal — {goalLabel(advice.suggestedGoal)} — matches this suggestion
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-ghost btn-small"
                        onClick={() =>
                          setForm((current) => ({ ...current, goal: advice.suggestedGoal }))
                        }
                      >
                        Use suggested goal: {goalLabel(advice.suggestedGoal)}
                      </button>
                    )}
                  </div>
                  <p className="suggestion-note">
                    BMI is a rough screening number for adults and can't tell muscle from
                    fat. It is a guide, not a diagnosis.
                  </p>
                </div>
              )}

              <p className="auth-help">
                Sex is used only for the resting-energy estimate. Your weight and activity
                are what move the calorie and protein targets.
              </p>

              <button type="submit" className="btn btn-dark">
                Create my account <span aria-hidden="true">→</span>
              </button>
            </form>
          ) : (
            <form className="auth-form" onSubmit={handleLogin} noValidate>
              {errors.form && (
                <p className="form-error" role="alert">
                  {errors.form}
                </p>
              )}
              <FormField label="Email">
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  value={loginForm.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                />
              </FormField>
              <FormField label="Password">
                <input
                  type="password"
                  name="password"
                  autoComplete="current-password"
                  value={loginForm.password}
                  onChange={handleChange}
                  placeholder="Your password"
                />
              </FormField>
              <button type="submit" className="btn btn-dark">
                Log in <span aria-hidden="true">→</span>
              </button>
            </form>
          )}

          <p className="auth-local-note">
            Heads up: this account lives only in this browser and the password is lightly
            scrambled, not properly secured. Please don't reuse a real password.
          </p>
        </section>
      </div>
    </div>
  );
}
