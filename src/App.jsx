import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import TrialModal from './components/TrialModal.jsx';
import Footer from './components/Footer.jsx';
import Navbar from './components/Navbar.jsx';
import { useAuth } from './context/AuthContext.jsx';
import { useFitness } from './context/FitnessContext.jsx';
import Auth from './pages/Auth.jsx';
import Exercises from './pages/Exercises.jsx';
import Home from './pages/Home.jsx';
import NotFound from './pages/NotFound.jsx';

// The two secondary views are split out of the first bundle and fetched on
// demand. Home (splits and exercises) stays eager so the first paint is useful.
const RoutineBuilder = lazy(() => import('./pages/RoutineBuilder.jsx'));
const Diet = lazy(() => import('./pages/Diet.jsx'));

// Only the diet tracker needs an account. If someone is logged out, remember
// which page they wanted and send them to the login form instead.
function RequireAuth({ children }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return children;
}

function Toast() {
  const { toast, dismissToast } = useFitness();
  if (!toast) return null;
  return (
    <div className="toast" data-type={toast.type} role="status" key={toast.id}>
      <span className="toast-check" aria-hidden="true">
        {toast.type === 'error' ? '!' : toast.type === 'info' ? 'i' : '✓'}
      </span>
      <p>{toast.message}</p>
      <button type="button" onClick={dismissToast} aria-label="Dismiss message">
        ×
      </button>
      <span className="toast-bar" aria-hidden="true" />
    </div>
  );
}

export default function App() {
  return (
    <div className="app">
      <Navbar />
      <main>
        <Suspense
          fallback={
            <div className="page-loading" role="status">
              <span className="spinner" aria-hidden="true" />
              Loading…
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/exercises" element={<Exercises />} />
            <Route path="/routine" element={<RoutineBuilder />} />
            <Route path="/login" element={<Auth key="login" mode="login" />} />
            <Route path="/register" element={<Auth key="register" mode="register" />} />
            <Route
              path="/diet"
              element={
                <RequireAuth>
                  <Diet />
                </RequireAuth>
              }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <TrialModal />
      <Toast />
    </div>
  );
}
