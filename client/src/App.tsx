import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ExpressionLab } from './pages/ExpressionLab';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/lab" element={<ExpressionLab />} />
        <Route path="*" element={<Navigate to="/lab" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
