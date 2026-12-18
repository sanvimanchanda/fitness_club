import { useEffect, useState } from 'react';
import { HERO_SLIDES } from '../data/exercisePhotos.jsx';

// Sliding photo carousel for the home page. Auto-advances every 5 seconds,
// pauses on hover/focus, and does not auto-play if the visitor prefers
// reduced motion.
export default function HeroSlider() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = HERO_SLIDES.length;

  const go = (next) => setIndex((next + count) % count);

  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (paused || reduce) return undefined;
    const id = setInterval(() => setIndex((i) => (i + 1) % count), 5000);
    return () => clearInterval(id);
  }, [paused, count]);

  return (
    <div
      className="slider-wrap"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="slider" role="region" aria-roledescription="carousel" aria-label="Gym photos">
        <div className="slider-track" style={{ transform: `translateX(-${index * 100}%)` }}>
          {HERO_SLIDES.map((slide, i) => (
            <div className="slide" key={slide.id} aria-hidden={i !== index}>
              <img src={slide.src} alt={slide.alt} loading={i === 0 ? 'eager' : 'lazy'} onError={(e) => e.currentTarget.remove()} />
              <span className="slide-title">{slide.title}</span>
            </div>
          ))}
        </div>
        <button type="button" className="slider-arrow prev" onClick={() => go(index - 1)} aria-label="Previous photo">‹</button>
        <button type="button" className="slider-arrow next" onClick={() => go(index + 1)} aria-label="Next photo">›</button>
      </div>
      <div className="slider-dots">
        {HERO_SLIDES.map((slide, i) => (
          <button
            key={slide.id}
            type="button"
            className={i === index ? 'dot active' : 'dot'}
            aria-label={`Show photo ${i + 1} of ${count}`}
            aria-current={i === index}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>
    </div>
  );
}
