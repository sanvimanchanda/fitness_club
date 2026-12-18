import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { FitnessProvider } from './context/FitnessContext.jsx';
import { NutritionProvider } from './context/NutritionContext.jsx';
// Fonts are bundled with the app (no Google Fonts request), so they always load.
import '@fontsource/bebas-neue/latin-400.css';
import '@fontsource/fraunces/latin-600.css';
import '@fontsource/fraunces/latin-700.css';
import '@fontsource/fraunces/latin-500-italic.css';
import '@fontsource/plus-jakarta-sans/latin-400.css';
import '@fontsource/plus-jakarta-sans/latin-500.css';
import '@fontsource/plus-jakarta-sans/latin-600.css';
import '@fontsource/plus-jakarta-sans/latin-700.css';
import '@fontsource/plus-jakarta-sans/latin-800.css';
import '@fontsource/montserrat/latin-700.css';
import '@fontsource/montserrat/latin-800.css';
import '@fontsource/montserrat/latin-900.css';
import '@fontsource/ibm-plex-mono/latin-500.css';
import '@fontsource/ibm-plex-mono/latin-600.css';
import './index.css';

// HashRouter keeps deep links and the 404 working when the built file is
// opened without server rewrites. Tests swap in a MemoryRouter instead, so
// App itself stays router-agnostic.
//
// Providers, outside in: Auth (who is signed in) → Fitness (routine) →
// Nutrition (food log for the signed-in account). App reads all three.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <AuthProvider>
        <FitnessProvider>
          <NutritionProvider>
            <App />
          </NutritionProvider>
        </FitnessProvider>
      </AuthProvider>
    </HashRouter>
  </StrictMode>,
);
