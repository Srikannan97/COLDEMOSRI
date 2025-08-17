import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import AuthGuard from './components/auth/AuthGuard';
import CouplesLanding from './components/couples/CouplesLanding';
import CoachesLanding from './components/coaches/CoachesLanding';
import CoupleRegistration from './components/couples/CoupleRegistration';
import ConsentManagement from './components/couples/ConsentManagement';
import CouplesDashboard from './components/couples/CouplesDashboard';
import AssessmentModule from './components/assessment/AssessmentModule';
import CoachLogin from './components/auth/CoachLogin';
import CoachDashboard from './components/coach/CoachDashboard';
import CoachClientDashboard from './components/coach/CoachClientDashboard';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <div className="min-h-screen bg-white dark:bg-gray-900 transition-colors duration-200">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<CouplesLanding />} />
              <Route path="/coaches" element={<CoachesLanding />} />
              <Route path="/register" element={<CoupleRegistration onComplete={(coupleId, label) => window.location.href = `/consents?couple=${coupleId}&label=${label}`} />} />
              <Route path="/coach/login" element={<CoachLogin />} />

              {/* Protected Couple Routes */}
              <Route path="/consents" element={
                <AuthGuard allowedRoles={['couple_creator', 'couple_invitee']}>
                  <ConsentManagement 
                    onComplete={() => window.location.href = '/dashboard'} 
                    partnerLabel={new URLSearchParams(window.location.search).get('label') as 'A' | 'B' || 'A'} 
                  />
                </AuthGuard>
              } />
              
              <Route path="/dashboard" element={
                <AuthGuard allowedRoles={['couple_creator', 'couple_invitee']}>
                  <CouplesDashboard />
                </AuthGuard>
              } />

              <Route path="/assessment" element={
                <AuthGuard allowedRoles={['couple_creator', 'couple_invitee']}>
                  <AssessmentModule 
                    coupleId={new URLSearchParams(window.location.search).get('couple') || ''}
                    userId={''} // Will be filled by component
                    partnerLabel={new URLSearchParams(window.location.search).get('label') as 'A' | 'B' || 'A'}
                    onComplete={() => window.location.href = '/dashboard'}
                  />
                </AuthGuard>
              } />

              {/* Protected Coach Routes */}
              <Route path="/coach/dashboard" element={
                <AuthGuard allowedRoles={['coach', 'admin']}>
                  <CoachDashboard />
                </AuthGuard>
              } />

              <Route path="/coach/client/:coupleId" element={
                <AuthGuard allowedRoles={['coach', 'admin']}>
                  <CoachClientDashboard />
                </AuthGuard>
              } />

              {/* Catch all - redirect to landing */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;