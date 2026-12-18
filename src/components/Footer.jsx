import { Link } from 'react-router-dom';
import { useFitness } from '../context/FitnessContext.jsx';
import { CLUB } from '../data/clubInfo.jsx';

// Simple inline icons so no icon library is needed.
const ICONS = {
  instagram: (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
    </svg>
  ),
  youtube: (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
      <path d="M10 9.5v5l4.5-2.5z" fill="currentColor" stroke="none" />
    </svg>
  ),
  facebook: (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M14 8.5h2.5V5H14a3.5 3.5 0 0 0-3.5 3.5V11H8v3.5h2.5V21H14v-6.5h2.5L17 11h-3V8.5z" />
    </svg>
  ),
};

// Site footer. Link labels are deliberately different from the navbar's,
// which keeps the two easy to tell apart for screen readers and tests alike.
export default function Footer() {
  const year = new Date().getFullYear();
  const { openTrial } = useFitness();

  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <p className="footer-logo">
            <span className="footer-mark" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
                <path d="M6.5 6.5v11M3.5 9v6M17.5 6.5v11M20.5 9v6M6.5 12h11" />
              </svg>
            </span>
            {CLUB.name}
          </p>
          <p>
            Pick a split you can repeat on a busy week. Then eat like someone who wants to keep it.
          </p>
          <button type="button" className="btn btn-lime btn-small footer-cta" onClick={openTrial}>
            Start your free trial
          </button>
        </div>

        <nav className="footer-col" aria-label="Explore Fitness Club">
          <h2 className="footer-heading">Explore</h2>
          <ul className="footer-links">
            <li><Link to="/">Browse the splits</Link></li>
            <li><Link to="/exercises">All the exercises</Link></li>
            <li><Link to="/routine">Build a routine</Link></li>
            <li><Link to="/diet">Track today's food</Link></li>
          </ul>
        </nav>

        <div className="footer-col">
          <h2 className="footer-heading">Visit us</h2>
          <address className="footer-address">
            <p>{CLUB.address}</p>
            <p><a href={`tel:${CLUB.phone.replace(/\s/g, '')}`}>{CLUB.phone}</a></p>
            <p><a href={`mailto:${CLUB.email}`}>{CLUB.email}</a></p>
            <p className="footer-hours">{CLUB.hours}</p>
            <p><a href={CLUB.mapUrl} target="_blank" rel="noreferrer">Open in Google Maps</a></p>
          </address>
          <ul className="socials" aria-label="Follow us">
            {CLUB.socials.map((social) => (
              <li key={social.id}>
                <a href={social.url} target="_blank" rel="noreferrer" aria-label={`${CLUB.name} on ${social.label}`}>
                  {ICONS[social.id]}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="container footer-note-row">
        <p className="footer-note">
          Calorie targets, BMI and the height–weight guide are estimates for healthy adults, not
          medical advice. Everything you type stays in this browser.
        </p>
      </div>

      <div className="container footer-base">
        <p>© {year} {CLUB.name}, {CLUB.city} — train, rest, repeat.</p>
        <p>Photos from Pexels.</p>
      </div>
    </footer>
  );
}
