// Optional real photos (Pexels, free to use). Only photos that really show the
// exercise are listed. Any other exercise shows an illustration, or a photo you
// drop into public/exercises/<exercise-id>.jpg (checked first).
const px = (id, w = 700, h = 440) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=${w}&h=${h}`;

// Home page slider: all gym photos from Pexels.
export const HERO_SLIDES = [
  { id: 4854257, title: 'Beginner friendly', alt: 'A club member lifting dumbbells during a strength session' },
  { id: 3931309, title: 'Strength basics', alt: 'A young woman exercising with dumbbells in a modern gym' },
  { id: 3931298, title: 'Build your week', alt: 'A fit young woman working out with dumbbells in a gym' },
  { id: 3931368, title: 'Train at your pace', alt: 'A young woman exercising with dumbbells near a large window' },
  { id: 2247179, title: 'Core and control', alt: 'A woman doing a plank row with dumbbells in a bright gym' },
].map((s) => ({ ...s, src: px(s.id, 1200, 800) }));
