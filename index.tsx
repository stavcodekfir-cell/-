import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { LanguageProvider } from './language/LanguageContext';
import { SoundProvider } from './hooks/useSounds';
import { ProfileProvider } from './hooks/useProfiles';
import { ToastProvider } from './hooks/useToast';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <ToastProvider>
      <SoundProvider>
        <LanguageProvider>
          <ProfileProvider>
            <App />
          </ProfileProvider>
        </LanguageProvider>
      </SoundProvider>
    </ToastProvider>
  </React.StrictMode>
);