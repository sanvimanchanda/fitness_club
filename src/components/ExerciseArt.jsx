import { useState } from 'react';
import { poseFor } from '../data/exerciseArt.jsx';
import { env } from '../utils/env.jsx';

const BASE = env.BASE_URL ?? '/';

// Every exercise gets a clear pose illustration, so no card is ever empty.
// If you drop a real photo into public/exercises/<id>.jpg it is shown instead.
export default function ExerciseArt({ exercise }) {
  const [photoFailed, setPhotoFailed] = useState(false);
  const [photoLoaded, setPhotoLoaded] = useState(false);
  const pose = poseFor(exercise.id);

  return (
    <div className="exercise-art" data-muscle={exercise.muscle}>
      <svg viewBox="0 0 240 150" className="exercise-art-figure" role="img" aria-label={`${exercise.name} illustration`}>
        <circle cx="52" cy="40" r="60" className="art-glow" />
        <path d="M14 132h212" className="art-floor" />
        {pose.props.map((d, i) => (
          <path key={`p${i}`} d={d} className="art-prop" />
        ))}
        {pose.body.map((points, i) => (
          <polyline key={`b${i}`} points={points.map((p) => p.join(',')).join(' ')} className="art-limb" />
        ))}
        <circle cx={pose.head[0]} cy={pose.head[1]} r="11" className="art-head" />
      </svg>
      <span className="exercise-art-label">{exercise.muscle}</span>
      {!photoFailed && (
        <img
          src={`${BASE}exercises/${exercise.id}.jpg`}
          alt={`${exercise.name} demonstration`}
          loading="lazy"
          style={{ opacity: photoLoaded ? 1 : 0 }}
          onLoad={() => setPhotoLoaded(true)}
          onError={() => setPhotoFailed(true)}
        />
      )}
    </div>
  );
}
