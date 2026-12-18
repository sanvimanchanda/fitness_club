import { useEffect, useRef, useState } from 'react';
import { useFitness } from '../context/FitnessContext.jsx';
import { CLUB, TRIAL_SLOTS } from '../data/clubInfo.jsx';
import FormField from './FormField.jsx';

const TRIAL_KEY = 'fitness-club-trial-v1';

// Validation is a plain function so it is easy to unit test.
export function validateTrial({ name, phone, slot }) {
  const errors = {};
  if (name.trim().length < 2) errors.name = 'Enter your name.';
  if (!/^[6-9]\d{9}$/.test(phone.replace(/[\s-]/g, '').replace(/^\+?91/, '')))
    errors.phone = 'Enter a 10-digit Indian mobile number.';
  if (!slot) errors.slot = 'Pick a time slot.';
  return errors;
}

export default function TrialModal() {
  const { trialOpen, closeTrial, showToast } = useFitness();
  const [form, setForm] = useState({ name: '', phone: '', slot: TRIAL_SLOTS[0] });
  const [errors, setErrors] = useState({});
  const firstField = useRef(null);

  // Close on Escape, focus the first field when the modal opens.
  useEffect(() => {
    if (!trialOpen) return undefined;
    firstField.current?.focus();
    const onKey = (event) => event.key === 'Escape' && closeTrial();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [trialOpen, closeTrial]);

  if (!trialOpen) return null;

  const update = (field) => (event) => setForm((f) => ({ ...f, [field]: event.target.value }));

  const handleSubmit = (event) => {
    event.preventDefault();
    const found = validateTrial(form);
    setErrors(found);
    if (Object.keys(found).length) {
      showToast('Fix the highlighted fields.', 'error');
      return;
    }
    try {
      const saved = JSON.parse(localStorage.getItem(TRIAL_KEY)) ?? [];
      localStorage.setItem(TRIAL_KEY, JSON.stringify([...saved, { ...form, at: Date.now() }]));
    } catch {
      /* storage unavailable: the toast still confirms the booking */
    }
    showToast(`Free trial booked, ${form.name.trim().split(' ')[0]}! See you in ${CLUB.city.split(',')[0]}.`);
    setForm({ name: '', phone: '', slot: TRIAL_SLOTS[0] });
    setErrors({});
    closeTrial();
  };

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && closeTrial()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="trial-title">
        <button type="button" className="modal-close" onClick={closeTrial} aria-label="Close free trial form">
          ×
        </button>
        <p className="eyebrow">Free trial</p>
        <h2 id="trial-title">Try a session on us</h2>
        <p className="modal-text">
          One free session at {CLUB.name}, {CLUB.city}. Leave your number and we will call to confirm.
        </p>
        <form onSubmit={handleSubmit} noValidate className="modal-form">
          <FormField label="Your name" error={errors.name}>
            <input ref={firstField} value={form.name} onChange={update('name')} autoComplete="name" />
          </FormField>
          <FormField label="Mobile number" error={errors.phone}>
            <input value={form.phone} onChange={update('phone')} inputMode="tel" autoComplete="tel" placeholder="98765 43210" />
          </FormField>
          <FormField label="Preferred time" error={errors.slot}>
            <select value={form.slot} onChange={update('slot')}>
              {TRIAL_SLOTS.map((slot) => (
                <option key={slot}>{slot}</option>
              ))}
            </select>
          </FormField>
          <button type="submit" className="btn btn-lime">
            Book my free trial
          </button>
        </form>
      </div>
    </div>
  );
}
