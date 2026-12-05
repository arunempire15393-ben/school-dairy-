 import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { theme } from './app/theme';
import { AuthProvider } from './features/auth/AuthContext';
import App from './App';
import { AlertProvider } from './shared/components/AlertProvider';
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
       <ThemeProvider theme={theme}>
      <CssBaseline />
      <AlertProvider>
        <BrowserRouter>
          <AuthProvider>
            <App />
          </AuthProvider>
        </BrowserRouter>
      </AlertProvider>
    </ThemeProvider>
  </React.StrictMode>
);