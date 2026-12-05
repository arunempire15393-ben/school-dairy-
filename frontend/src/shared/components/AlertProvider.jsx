import { createContext, useCallback, useContext, useState } from 'react';
import { Alert, Snackbar } from '@mui/material';

const AlertContext = createContext(null);

export function AlertProvider({ children }) {
  const [alert, setAlert] = useState(null);

  const show = useCallback((message, severity = 'success') => {
    setAlert({ message, severity, key: Date.now() });
  }, []);

  return (
    <AlertContext.Provider value={{ show }}>
      {children}
      {alert && (
        <Snackbar
          key={alert.key}
          open
          autoHideDuration={4000}
          onClose={() => setAlert(null)}
          anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        >
          <Alert severity={alert.severity} variant="filled" onClose={() => setAlert(null)}>
            {alert.message}
          </Alert>
        </Snackbar>
      )}
    </AlertContext.Provider>
  );
}

export function useAlert() {
  return useContext(AlertContext);
}