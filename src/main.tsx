import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

// Order matters: fonts, then tokens (which reference them), then the shared
// primitives, then the wiki's own layer, then print last so it wins.
import './ui/fonts.css';
import './ui/tokens.css';
import './ui/components.css';
import './ui/wiki.css';
import './ui/print.css';

import { App } from './App';
import { applyTheme, preferredTheme } from './ui/theme';

// Set the theme before the first paint so there is no flash of the wrong one.
applyTheme(preferredTheme());

const host = document.getElementById('root');
if (!host) throw new Error('#root missing from index.html');

createRoot(host).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
