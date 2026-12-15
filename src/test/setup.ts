import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

afterEach(() => {
  cleanup();
  window.history.replaceState(null, '', '/');
});

// Par défaut, mouvement réduit : le premier jet s'affiche sans animation.
(window as unknown as { __mouvementReduit: boolean }).__mouvementReduit = true;
window.matchMedia = ((query: string) => ({
  matches: query.includes('reduce') ? (window as unknown as { __mouvementReduit: boolean }).__mouvementReduit : false,
  media: query,
  onchange: null,
  addEventListener: () => {},
  removeEventListener: () => {},
  addListener: () => {},
  removeListener: () => {},
  dispatchEvent: () => false,
})) as unknown as typeof window.matchMedia;
