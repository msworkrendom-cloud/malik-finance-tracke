import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

/**
 * PWA Service Worker Registration
 * 
 * Registers the service worker from the root ('/sw.js') to ensure it controls
 * the entire application scope, fixing potential 404s on deep links or PWA launch.
 */
if ('serviceWorker' in navigator && window.location.hostname !== 'localhost' && window.location.protocol.startsWith('http')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then((registration) => {
        registration.onupdatefound = () => {
          const installingWorker = registration.installing;
          if (installingWorker) {
            installingWorker.onstatechange = () => {
              if (installingWorker.state === 'installed' && navigator.serviceWorker.controller) {
                console.log('New Malik Finance update available.');
              }
            };
          }
        };
      })
      .catch((error) => {
        console.error('PWA Registration Failed:', error);
      });
  });
}