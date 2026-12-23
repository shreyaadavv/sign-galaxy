import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ExpressionLab } from './pages/ExpressionLab';
import { FirstLesson } from './pages/FirstLesson';
import { HomePage } from './pages/HomePage';
import { Onboarding } from './pages/Onboarding';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/lab" element={<ExpressionLab />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/lesson/first" element={<FirstLesson />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
