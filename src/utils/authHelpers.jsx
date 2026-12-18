import { ACTIVITY_LEVELS, GOALS } from '../data/nutritionData.jsx';

// Validation for the account forms. Returns an object keyed by field name;
// an empty object means everything is fine. No React in this file.

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const inRange = (value, min, max) => {
  if (String(value ?? '').trim() === '') return false;
  const number = Number(value);
  return Number.isFinite(number) && number >= min && number <= max;
};

// Used by both registration and the "Your details" form in the diet tracker,
// because the same numbers decide the daily targets.
export function validateProfile(profile) {
  const errors = {};

  if (!inRange(profile.age, 13, 100)) errors.age = 'Enter an age between 13 and 100.';
  if (!['female', 'male'].includes(profile.sex)) {
    errors.sex = 'Choose an option — it is only used for the energy estimate.';
  }
  if (!inRange(profile.heightCm, 100, 250)) errors.heightCm = 'Enter a height between 100 and 250 cm.';
  if (!inRange(profile.weightKg, 30, 300)) errors.weightKg = 'Enter a weight between 30 and 300 kg.';
  if (!ACTIVITY_LEVELS.some((level) => level.id === profile.activity)) {
    errors.activity = 'Choose an activity level.';
  }
  if (!GOALS.some((goal) => goal.id === profile.goal)) errors.goal = 'Choose a goal.';

  return errors;
}

export function validateRegistration(form, existingEmails = []) {
  const errors = {};

  if (!form.name || form.name.trim().length < 2) {
    errors.name = 'Enter your name (at least 2 letters).';
  }

  const email = (form.email || '').trim().toLowerCase();
  if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Enter a valid email address.';
  } else if (existingEmails.includes(email)) {
    errors.email = 'An account with this email already exists. Try logging in instead.';
  }

  if (!form.password || form.password.length < 6) errors.password = 'Use at least 6 characters.';
  if (form.confirmPassword !== form.password) errors.confirmPassword = 'Passwords do not match.';

  return { ...errors, ...validateProfile(form) };
}
