import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container not-found">
      <p className="not-found-code" aria-hidden="true">404</p>
      <h1>This rack is empty.</h1>
      <p>The page you are looking for does not exist — but your routine is right where you left it.</p>
      <div className="hero-actions">
        <Link to="/" className="btn btn-dark">Back to home</Link>
        <Link to="/routine" className="btn btn-ghost">My routine</Link>
      </div>
    </div>
  );
}
