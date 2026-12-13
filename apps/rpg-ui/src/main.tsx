import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { CleanEpochAccountStore } from './game-shell/cleanEpochAccountStore.js';
import './index.css';
import './styles/main-menu-refinement.css';

declare const __LINEAGE_PRIMARY_HOSTED_BUILD__: boolean;

// Remove only the known ChatGPT launch tag before React selects the persistence owner.
if (import.meta.env.PROD && import.meta.env.MODE === 'primary-hosted-world' &&
    typeof __LINEAGE_PRIMARY_HOSTED_BUILD__ !== 'undefined' && __LINEAGE_PRIMARY_HOSTED_BUILD__) {
  const origin = 'https://lineage-reforged-preview.vagabond1215.chatgpt.site';
  const tag = '?utm_source=chatgpt.com';
  if (location.href === origin + '/' + tag || location.href === origin + '/index.html' + tag) {
    history.replaceState(history.state, '', location.pathname);
  }
}

if (import.meta.env.PROD && import.meta.env.MODE === 'world-source-review' &&
    (location.hostname === '127.0.0.1' || location.hostname === 'localhost')) {
  Object.defineProperty(window, 'prepareChronicleWorldSourceForReview', {
    value: CleanEpochAccountStore.prepareChronicleWorldSource,
  });
}

if (import.meta.env.PROD && import.meta.env.MODE === 'world-owner-review' &&
    (location.hostname === '127.0.0.1' || location.hostname === 'localhost')) {
  void import('./worldOwnerReview.js').then(({ openWorldOwnerReview, seedOriginalV7 }) => {
    Object.defineProperty(window, 'worldOwnerReview', { value: { openWorldOwnerReview, seedOriginalV7 } });
  });
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
