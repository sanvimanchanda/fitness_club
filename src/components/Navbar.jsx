import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useFitness } from '../context/FitnessContext.jsx';

export default function Navbar() {
  // The menu toggle matters to nobody else, so it stays as local state.
  const [menuOpen, setMenuOpen] = useState(false);
  const { routine, showToast, theme, toggleTheme, openTrial } = useFitness();
  const { user, logout } = useAuth();
  const closeMenu = () => setMenuOpen(false);

  // Clearing the session is enough. On a public page you simply stay there;
  // on the protected diet page the route guard shows the login form, and
  // logging back in returns you to the food log via the remembered route.
  const handleLogout = () => {
    logout();
    closeMenu();
    showToast('Logged out. Your diet log stays saved on this device.');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={closeMenu} aria-label="Fitness Club home">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <path d="M6.5 6.5v11M3.5 9v6M17.5 6.5v11M20.5 9v6M6.5 12h11" />
            </svg>
          </span>
          <span className="brand-text">
            Fitness Club
            <small>Train · Rest · Repeat</small>
          </span>
        </Link>

        <button
          type="button"
          className="menu-button"
          aria-expanded={menuOpen}
          aria-controls="main-nav"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span aria-hidden="true">{menuOpen ? '×' : '☰'}</span>
          {menuOpen ? 'Close' : 'Menu'}
        </button>

        <div id="main-nav" className={`nav-panel${menuOpen ? ' open' : ''}`}>
          <nav className="nav-links" aria-label="Main">
            <NavLink to="/" end onClick={closeMenu}>
              Splits
            </NavLink>
            <NavLink to="/exercises" onClick={closeMenu}>
              Exercises
            </NavLink>
            <NavLink to="/routine" onClick={closeMenu}>
              My routine
              {routine.length > 0 && (
                <span className="nav-badge" aria-label={`${routine.length} exercises`}>
                  {routine.length}
                </span>
              )}
            </NavLink>
            <NavLink to="/diet" onClick={closeMenu}>
              Diet tracker
            </NavLink>
          </nav>

          <div className="account">
            <button
              type="button"
              className="theme-toggle"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            >
              <span aria-hidden="true">{theme === 'dark' ? '☀' : '☾'}</span>
            </button>
            {user ? (
              <>
                <span className="account-chip" title={user.email}>
                  Hi, {user.name.split(' ')[0]}
                </span>
                <button type="button" className="account-button" onClick={handleLogout}>
                  Log out
                </button>
              </>
            ) : (
              <Link to="/login" className="account-button" onClick={closeMenu}>
                Log in
              </Link>
            )}
            <button
              type="button"
              className="btn btn-lime btn-small join-button"
              onClick={() => {
                closeMenu();
                openTrial();
              }}
            >
              Join now
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
