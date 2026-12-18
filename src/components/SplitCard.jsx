import { DAYS } from '../data/fitnessData.jsx';

export default function SplitCard({
  split,
  index,
  isCurrent,
  needsConfirm,
  onLoad,
  onConfirm,
  onCancel,
}) {
  const trainingDays = new Set(split.schedule.map((session) => session.day));

  return (
    <article className={`split-card${split.featured ? ' featured' : ''}`} data-accent={split.accent}>
      <div className="split-top">
        <span className="split-number">{String(index + 1).padStart(2, '0')}</span>
        {isCurrent ? (
          <span className="split-badge current">● Your current plan</span>
        ) : (
          split.featured && <span className="split-badge">Start here</span>
        )}
      </div>

      <h3>{split.name}</h3>
      <p className="split-chips">
        <span>{split.schedule.length} days / week</span>
        <span>{split.level}</span>
        <span>{split.duration}</span>
      </p>
      <p className="split-fits">{split.fits}</p>

      <div className="week-strip" aria-hidden="true">
        {DAYS.map((day) => (
          <span key={day} className={trainingDays.has(day) ? 'training' : ''}>
            {day.slice(0, 3)}
          </span>
        ))}
      </div>

      <ul className="split-schedule">
        {split.schedule.map((session) => (
          <li key={session.day}>
            <span className="schedule-day">{session.day.slice(0, 3)}</span>
            <strong>{session.focus}</strong>
            <span className="schedule-count">{session.exerciseIds.length} moves</span>
          </li>
        ))}
      </ul>

      {needsConfirm ? (
        <div className="confirm-box">
          <p>This replaces the routine you have now. Sure?</p>
          <div className="confirm-actions">
            <button type="button" className="btn btn-lime btn-small" onClick={() => onConfirm(split)}>
              Yes, load it
            </button>
            <button type="button" className="btn btn-ghost btn-small" onClick={onCancel}>
              Keep mine
            </button>
          </div>
        </div>
      ) : (
        <button type="button" className="btn btn-lime split-button" onClick={() => onLoad(split)}>
          {isCurrent ? 'Reload this split' : 'Load this split'}
          <span aria-hidden="true">→</span>
        </button>
      )}
    </article>
  );
}
