import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { validateProfile, validateRegistration } from '../utils/authHelpers.jsx';

// A small local account system. There is no server in this project, so
// accounts and the session live in localStorage on this device only.

const AuthContext = createContext(null);
const USERS_KEY = 'fitness-club-users-v1';
const SESSION_KEY = 'fitness-club-session-v1';

function readUsers() {
  try {
    const saved = JSON.parse(localStorage.getItem(USERS_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

// Browser-only scrambling. A browser-only app cannot truly hide a password
// from someone using dev tools, so the login form asks people not to reuse
// a real one. A production app would verify passwords on a server instead.
function scramble(password) {
  let hash = 5381;
  for (let i = 0; i < password.length; i += 1) {
    hash = ((hash << 5) + hash + password.charCodeAt(i)) | 0;
  }
  return `demo-${(hash >>> 0).toString(16)}`;
}

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(readUsers);
  const [sessionEmail, setSessionEmail] = useState(
    () => localStorage.getItem(SESSION_KEY) || '',
  );

  useEffect(() => {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (sessionEmail) localStorage.setItem(SESSION_KEY, sessionEmail);
    else localStorage.removeItem(SESSION_KEY);
  }, [sessionEmail]);

  // The signed-in user never carries the password hash around.
  const user = useMemo(() => {
    const record = users.find((item) => item.email === sessionEmail);
    if (!record) return null;
    const { password, ...profile } = record;
    return profile;
  }, [users, sessionEmail]);

  const register = useCallback(
    (form) => {
      const errors = validateRegistration(
        form,
        users.map((item) => item.email),
      );
      if (Object.keys(errors).length) return { ok: false, errors };

      const email = form.email.trim().toLowerCase();
      const record = {
        name: form.name.trim(),
        email,
        password: scramble(form.password),
        age: Number(form.age),
        sex: form.sex,
        heightCm: Number(form.heightCm),
        weightKg: Number(form.weightKg),
        activity: form.activity,
        goal: form.goal,
        joinedAt: new Date().toISOString(),
      };

      setUsers((current) => [...current, record]);
      setSessionEmail(email);
      return { ok: true };
    },
    [users],
  );

  const login = useCallback(
    (email, password) => {
      const record = users.find((item) => item.email === email.trim().toLowerCase());
      if (!record || record.password !== scramble(password)) {
        return { ok: false, errors: { form: 'Email or password is incorrect.' } };
      }
      setSessionEmail(record.email);
      return { ok: true };
    },
    [users],
  );

  const logout = useCallback(() => setSessionEmail(''), []);

  const updateProfile = useCallback(
    (changes) => {
      if (!user) return { ok: false, errors: { form: 'Please log in again.' } };

      const errors = validateProfile({ ...user, ...changes });
      if (Object.keys(errors).length) return { ok: false, errors };

      const clean = {
        age: Number(changes.age),
        sex: changes.sex,
        heightCm: Number(changes.heightCm),
        weightKg: Number(changes.weightKg),
        activity: changes.activity,
        goal: changes.goal,
      };

      setUsers((current) =>
        current.map((item) => (item.email === user.email ? { ...item, ...clean } : item)),
      );
      return { ok: true };
    },
    [user],
  );

  const value = useMemo(
    () => ({ user, register, login, logout, updateProfile }),
    [user, register, login, logout, updateProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}
