import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ExpressionLab } from './pages/ExpressionLab';
import { HomePage } from './pages/HomePage';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/lab" element={<ExpressionLab />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
