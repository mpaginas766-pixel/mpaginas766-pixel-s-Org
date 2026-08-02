import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { pushNotificationService } from './utils/pushNotificationService.ts';

// Register Service Worker for Real-Time Background Push Notifications
pushNotificationService.register();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
