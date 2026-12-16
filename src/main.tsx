import React from 'react';
import ReactDOM from 'react-dom/client';
import './infrastructure/assets/css/styles.css';
import App from './App.tsx';

const rootElement = document.getElementById('root');

if (rootElement) {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}
