import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import { useCharacterStore } from '@/store/useCharacterStore';
import { applyThemePreference, getStoredThemePreference } from '@/ui/lib/theme';
import './index.css';

// Sincronizar tema entre pestañas (Modern Web Guidance: storage event)
window.addEventListener('storage', (e) => {
  if (e.key === 'color-scheme') {
    const pref = getStoredThemePreference();
    applyThemePreference(pref);
    useCharacterStore.setState({ themePref: pref });
  }
});

// Registro seguro del Service Worker offline (compatible con Cloudflare Workers y subruta GitHub Pages)
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    const baseUrl = import.meta.env.BASE_URL || '/';
    void navigator.serviceWorker.register(`${baseUrl}sw.js`, { scope: baseUrl }).catch(() => undefined);
  });
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
