/**
 * Client entry — mounts the Solid app and registers the service worker.
 */

import { render } from 'solid-js/web';
import './styles/tokens.css';
import './styles/global.css';
import { App } from './App';

// Netlify's deploy-preview toolbar is a full-width bar along the bottom edge,
// over the person badge and the EMULATOR marker. Lift both above it on preview
// hosts only; every other host keeps the offset at its 0px default.
if (window.location.hostname.startsWith('deploy-preview-')) {
    document.documentElement.style.setProperty('--preview-toolbar-offset', '72px');
}

render(() => <App />, document.getElementById('app')!);

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        void navigator.serviceWorker.register('/service-worker.js');
    });
}
