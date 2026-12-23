import type { ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LoadingScreen } from './components/ui/LoadingScreen';
import { AddSignTemplate } from './pages/AddSignTemplate';
import { AuthPage } from './pages/AuthPage';
import { CameraLesson } from './pages/CameraLesson';
import { EmergencyPhrases } from './pages/EmergencyPhrases';
import { ExpressionLab } from './pages/ExpressionLab';
import { Fingerspell } from './pages/Fingerspell';
import { FirstLesson } from './pages/FirstLesson';
import { GalaxyMap } from './pages/GalaxyMap';
import { HomePage } from './pages/HomePage';
import { MirrorPractice } from './pages/MirrorPractice';
import { Onboarding } from './pages/Onboarding';
import { ProfilePage } from './pages/ProfilePage';
import { ReviewPage } from './pages/ReviewPage';
import { SharedMessageView } from './pages/SharedMessageView';
import { SignMessage } from './pages/SignMessage';
import { SupportedSigns } from './pages/SupportedSigns';
import { TalkToAgent } from './pages/TalkToAgent';

function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen bg-[#0E1230] flex items-center justify-center p-4">
        <LoadingScreen label="Checking your session..." />
      </div>
    );
  }
  if (!user) return <Navigate to="/auth" replace />;
  return <>{children}</>;
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/lab" element={<ExpressionLab />} />
          <Route path="/onboarding" element={<Onboarding />} />
          <Route path="/lesson/first" element={<FirstLesson />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/m/:token" element={<SharedMessageView />} />
          <Route path="/signs" element={<SupportedSigns />} />
          <Route path="/extras/fingerspell" element={<Fingerspell />} />
          <Route path="/extras/emergency" element={<EmergencyPhrases />} />

          <Route path="/galaxy" element={<RequireAuth><GalaxyMap /></RequireAuth>} />
          <Route path="/profile" element={<RequireAuth><ProfilePage /></RequireAuth>} />
          <Route path="/review" element={<RequireAuth><ReviewPage /></RequireAuth>} />
          <Route path="/lesson/camera/:lessonSlug" element={<RequireAuth><CameraLesson /></RequireAuth>} />
          <Route path="/mirror" element={<RequireAuth><MirrorPractice /></RequireAuth>} />
          <Route path="/message" element={<RequireAuth><SignMessage /></RequireAuth>} />
          <Route path="/agent" element={<RequireAuth><TalkToAgent /></RequireAuth>} />
          <Route path="/admin/add-sign" element={<RequireAuth><AddSignTemplate /></RequireAuth>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
