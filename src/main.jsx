import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './app/App.jsx';
import { ThemeProvider } from './app/ThemeProvider.jsx';
import { AuthProvider } from './app/AuthProvider.jsx';
import './styles/index.css';
import './styles/screens.css';
import './styles/public.css';
import './styles/account.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider>
      <AuthProvider><BrowserRouter><App /></BrowserRouter></AuthProvider>
    </ThemeProvider>
  </React.StrictMode>,
);
