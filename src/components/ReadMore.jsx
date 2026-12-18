import { useState } from 'react';

// Shows a paragraph clamped to a few lines, with a Read more / Show less
// toggle, but only when the text is long enough to need one.
export default function ReadMore({ text, limit = 90, lines = 2, className = '' }) {
  const [open, setOpen] = useState(false);
  const isLong = text.length > limit;

  return (
    <>
      <p
        className={`${className} read-more-text${isLong && !open ? ' clamped' : ''}`}
        style={{ '--lines': lines }}
      >
        {text}
      </p>
      {isLong && (
        <button type="button" className="read-more-btn" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          {open ? 'Show less' : 'Read more'}
        </button>
      )}
    </>
  );
}
