// All gym details live here so you can change them in one place.
// Values come from .env (VITE_*) when set, otherwise the defaults below are used.
// TODO: replace the placeholder phone, email and social links with the real ones.
import { env } from '../utils/env.jsx';


export const CLUB = {
  name: 'Fitness Club',
  city: 'Rajpura, Punjab',
  address: 'Fitness Club, Rajpura, Punjab 140401',
  phone: env.VITE_CLUB_PHONE || '+91 98765 43210',
  email: env.VITE_CLUB_EMAIL || 'hello@fitnessclub.example',
  hours: 'Mon–Sat 5:30 AM – 10:00 PM · Sun 7:00 AM – 12:00 PM',
  mapUrl: 'https://www.google.com/maps/search/?api=1&query=Rajpura%2C+Punjab',
  socials: [
    { id: 'instagram', label: 'Instagram', url: env.VITE_CLUB_INSTAGRAM || 'https://www.instagram.com/' },
    { id: 'youtube', label: 'YouTube', url: env.VITE_CLUB_YOUTUBE || 'https://www.youtube.com/' },
    { id: 'facebook', label: 'Facebook', url: env.VITE_CLUB_FACEBOOK || 'https://www.facebook.com/' },
  ],
};

// Free-trial slots shown in the booking form.
export const TRIAL_SLOTS = ['Morning (6–10 AM)', 'Afternoon (12–4 PM)', 'Evening (5–9 PM)'];
