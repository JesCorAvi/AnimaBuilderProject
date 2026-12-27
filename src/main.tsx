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

// Registro seguro del Service Worker offline (solo en producción HTTPS/localhost)
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => undefined);
  });
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
