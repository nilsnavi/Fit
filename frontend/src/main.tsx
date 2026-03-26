import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { bootstrapSessionAuth } from './entities/session/model/bootstrap-auth';
import { initTelegramWebApp } from './shared/lib/telegram/webapp';
import { initServiceWorkerRegistration } from './shared/pwa/register-service-worker';
import './styles.css';

initTelegramWebApp();
void bootstrapSessionAuth();
initServiceWorkerRegistration();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
);
