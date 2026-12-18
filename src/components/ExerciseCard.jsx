import { memo } from 'react';
import { youtubeUrl } from '../utils/routineHelpers.jsx';
import ExerciseArt from './ExerciseArt.jsx';
import ReadMore from './ReadMore.jsx';

// React.memo is worth it here: the list re-filters on every search
// keystroke, and a card whose props have not changed can skip re-rendering.
function ExerciseCard({ exercise, day, isAdded, onAdd }) {
  return (
    <article className="exercise-card" data-muscle={exercise.muscle}>
      <ExerciseArt exercise={exercise} />
      <div className="exercise-body">
        <p className="exercise-meta">
          <span className="muscle">{exercise.muscle}</span>
          <span aria-hidden="true">·</span>
          <span>{exercise.equipment}</span>
        </p>
        <h3>{exercise.name}</h3>
        <ReadMore text={exercise.cue} limit={70} lines={2} className="exercise-cue" />
        <a className="yt-link" href={youtubeUrl(exercise)} target="_blank" rel="noreferrer" aria-label={`Watch ${exercise.name} tutorial on YouTube`}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <rect x="2" y="5" width="20" height="14" rx="4" fill="currentColor" />
            <path d="M10 9.5v5l4.5-2.5z" fill="var(--paper)" />
          </svg>
          Watch on YouTube
        </a>
      </div>

      <div className="exercise-footer">
        <p className="dose">
          {exercise.sets} × {exercise.reps}
          <small>{exercise.unit}</small>
        </p>
        <button
          type="button"
          className={isAdded ? 'btn btn-added btn-small' : 'btn btn-dark btn-small'}
          disabled={isAdded}
          aria-label={
            isAdded
              ? `${exercise.name} is already in ${day}`
              : `Add ${exercise.name} to ${day}`
          }
          onClick={() => onAdd(exercise)}
        >
          {isAdded ? '✓ Added' : '+ Add'}
        </button>
      </div>
    </article>
  );
}

export default memo(ExerciseCard);
