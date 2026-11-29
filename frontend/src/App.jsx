 import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './features/auth/LoginPage';
import ProtectedRoute from './features/auth/ProtectedRoute';
import AppLayout from './app/AppLayout';
import DashboardPage from './features/dashboard/DashboardPage';
import HomeworkPage from './features/homework/HomeworkPage';
import MessagesPage from './features/messages/MessagesPage';
import AssistantPage from './features/ai/AssistantPage';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/homework" element={<HomeworkPage />} />
        <Route path="/messages" element={<MessagesPage />} />
         <Route path="/assistant" element={<AssistantPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}