import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import ErrorBoundary from './components/ErrorBoundary';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
// import { RealtimePredictionProvider } from './components/realtime/RealtimePredictionProvider';
// Commented out: Prediction tables not yet implemented
import AuthGuard from './components/auth/AuthGuard';
import SmartRouteGuard from './components/routing/SmartRouteGuard';
import SmartDashboardSelector from './components/routing/SmartDashboardSelector';
import CouplesLanding from './components/couples/CouplesLanding';
import CoachesLanding from './components/coaches/CoachesLanding';
import CoupleRegistration from './components/couples/CoupleRegistration';
import ConsentManagement from './components/ConsentManagement';
import SpiritualDataCollection from './components/spiritual/SpiritualDataCollection';
import CouplesDashboard from './components/CouplesDashboard';
import AssessmentModule from './components/assessment/AssessmentModule';
import EnhancedAssessmentModule from './components/assessment/EnhancedAssessmentModule';
import CoachLogin from './components/coach/CoachLogin';
import CoachDashboard from './components/coach/CoachDashboard';
import CoachClientDashboard from './components/coach/CoachClientDashboard';
import CommunicationPatternsArticle from './components/articles/CommunicationPatternsArticle';
import ConflictNavigationArticle from './components/articles/ConflictNavigationArticle';
import ScienceOfLovingArticle from './components/articles/ScienceOfLovingArticle';
import EmotionalSafetyArticle from './components/articles/EmotionalSafetyArticle';
import TrustAfterBetrayalArticle from './components/articles/TrustAfterBetrayalArticle';
import LongDistanceRelationshipArticle from './components/articles/LongDistanceRelationshipArticle';
import RelationshipValuesAssessment from './components/worksheets/RelationshipValuesAssessment';
import WeeklyRelationshipCheckIn from './components/worksheets/WeeklyRelationshipCheckIn';
import DailyAppreciationGuide from './components/worksheets/DailyAppreciationGuide';
import ConflictResolutionToolkit from './components/worksheets/ConflictResolutionToolkit';
import BoundariesAssessment from './components/worksheets/BoundariesAssessment';
import FinancialValuesAlignment from './components/worksheets/FinancialValuesAlignment';
import EmotionalIntimacyGuide from './components/videos/EmotionalIntimacyGuide';
import DateNightIdeasGuide from './components/videos/DateNightIdeasGuide';
import MindfulCommunicationGuide from './components/videos/MindfulCommunicationGuide';
import LoveLanguagesGuide from './components/videos/LoveLanguagesGuide';
import PalmistryAnalysisGuide from './components/resources/PalmistryAnalysisGuide';
import VedicAstrologyGuide from './components/resources/VedicAstrologyGuide';
import NumerologyInsightsGuide from './components/resources/NumerologyInsightsGuide';
import HandwritingAnalysisGuide from './components/resources/HandwritingAnalysisGuide';
import PrivacyPolicy from './components/legal/PrivacyPolicy';
import IndividualProfile from './components/profile/IndividualProfile';
import { SupportTicketSystem } from './components/support/SupportTicketSystem';
import TestManagement from './pages/TestManagement';
import {
  IndividualLanding,
  MatchmakingLanding,
  CouplesLanding as NewCouplesLanding,
  LandingSelector
} from './components/landing';
import { IndividualUserDashboard } from './components/dashboards';
import UserOnboardingDashboard from './components/onboarding/UserOnboardingDashboard';
import CompatibilityResultsView from './components/compatibility/CompatibilityResultsView';
import ComprehensiveAdminDashboard from './components/admin/ComprehensiveAdminDashboard';
import { AdminDashboardView } from './components/analytics/admin/AdminDashboardView';
import { AdminSecurityDashboard } from './components/security/AdminSecurityDashboard';
import AdminLogin from './components/admin/AdminLogin';

function App() {
  const handleRegistrationComplete = (coupleId: string, partnerLabel: 'A' | 'B') => {
    // Navigate to consent management with couple info using React Router navigation
    // Note: This will be handled by CoupleRegistration component internally
    console.log('Registration complete for couple:', coupleId, 'label:', partnerLabel);
  };

  return (
    <ErrorBoundary componentName="App">
      <HelmetProvider>
        <ThemeProvider>
          <AuthProvider>
            {/* RealtimePredictionProvider removed - prediction tables not yet implemented */}
            <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
              <div className="min-h-screen bg-white dark:bg-gray-900 transition-colors duration-200">
            <Routes>
              {/* Smart Dashboard Selection - determines best dashboard based on user journey */}
              <Route path="/dashboard-selector" element={<SmartDashboardSelector />} />
              
              {/* Public Routes */}
              <Route path="/" element={<CouplesLanding />} />
              <Route path="/coaches" element={<CoachesLanding />} />
              <Route 
                path="/register" 
                element={<CoupleRegistration onComplete={handleRegistrationComplete} />} 
              />
              <Route path="/coach/login" element={<CoachLogin />} />

              {/* New Landing Pages */}
              <Route path="/landing" element={<LandingSelector />} />
              <Route path="/landing/individual" element={<IndividualLanding />} />
              <Route path="/landing/matchmaking" element={<MatchmakingLanding />} />
              <Route path="/landing/couples" element={<NewCouplesLanding />} />

              {/* Protected Couple Routes */}
              <Route path="/consents" element={
                <SmartRouteGuard allowedRoles={['couple_creator', 'couple_invitee']} requiresJourney="any">
                  <ConsentManagement />
                </SmartRouteGuard>
              } />

              {/* User Onboarding Flow */}
              <Route path="/onboarding" element={
                <SmartRouteGuard allowedRoles={['couple_creator', 'couple_invitee']} requiresJourney="any">
                  <UserOnboardingDashboard />
                </SmartRouteGuard>
              } />

              <Route path="/spiritual-data" element={
                <SmartRouteGuard allowedRoles={['couple_creator', 'couple_invitee']}>
                  <SpiritualDataCollection />
                </SmartRouteGuard>
              } />
              
              <Route path="/dashboard" element={
                <SmartRouteGuard allowedRoles={['couple_creator', 'couple_invitee']} requiresJourney="couples">
                  <CouplesDashboard />
                </SmartRouteGuard>
              } />

              {/* Individual User Dashboard */}
              <Route path="/individual/dashboard" element={
                <SmartRouteGuard allowedRoles={['couple_creator', 'couple_invitee', 'admin', 'coach', 'tester', 'support', 'developer']}>
                  <IndividualUserDashboard />
                </SmartRouteGuard>
              } />

              {/* Partner Compatibility Dashboard - View compatibility with specific partner */}
              <Route path="/compatibility/:partnerId" element={
                <SmartRouteGuard allowedRoles={['couple_creator', 'couple_invitee', 'admin', 'coach', 'tester', 'support', 'developer']}>
                  <CompatibilityResultsView />
                </SmartRouteGuard>
              } />

              {/* Partner Management - Overview of all partnerships */}
              <Route path="/partners" element={
                <SmartRouteGuard allowedRoles={['couple_creator', 'couple_invitee', 'admin', 'coach', 'tester', 'support', 'developer']}>
                  <IndividualUserDashboard />
                </SmartRouteGuard>
              } />

              <Route path="/assessment" element={
                <SmartRouteGuard allowedRoles={['couple_creator', 'couple_invitee', 'admin', 'coach', 'tester', 'support', 'developer']}>
                  <AssessmentModule />
                </SmartRouteGuard>
              } />
              
              <Route path="/enhanced-assessment" element={
                <SmartRouteGuard allowedRoles={['couple_creator', 'couple_invitee', 'admin', 'coach', 'tester', 'support', 'developer']}>
                  <EnhancedAssessmentModule />
                </SmartRouteGuard>
              } />

              {/* Individual Profile Management */}
              <Route path="/profile" element={
                <SmartRouteGuard allowedRoles={['couple_creator', 'couple_invitee', 'coach', 'admin']}>
                  <IndividualProfile />
                </SmartRouteGuard>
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

              {/* Protected Admin Routes */}
              <Route path="/admin" element={
                <AuthGuard allowedRoles={['admin']}>
                  <ComprehensiveAdminDashboard />
                </AuthGuard>
              } />

              <Route path="/admin/dashboard" element={
                <AuthGuard allowedRoles={['admin']}>
                  <ComprehensiveAdminDashboard />
                </AuthGuard>
              } />

              <Route path="/admin/analytics" element={
                <AuthGuard allowedRoles={['admin']}>
                  <AdminDashboardView timeRange="30d" />
                </AuthGuard>
              } />

              <Route path="/admin/security" element={
                <AuthGuard allowedRoles={['admin']}>
                  <AdminSecurityDashboard />
                </AuthGuard>
              } />

              <Route path="/admin/login" element={<AdminLogin />} />

              {/* Public Resource Routes */}
              <Route path="/resources/communication-patterns" element={<CommunicationPatternsArticle />} />
              <Route path="/resources/conflict-navigation" element={<ConflictNavigationArticle />} />
              <Route path="/resources/science-of-love" element={<ScienceOfLovingArticle />} />
              <Route path="/resources/emotional-safety" element={<EmotionalSafetyArticle />} />
              <Route path="/resources/trust-after-betrayal" element={<TrustAfterBetrayalArticle />} />
              <Route path="/resources/long-distance-relationships" element={<LongDistanceRelationshipArticle />} />
              <Route path="/resources/values-assessment" element={<RelationshipValuesAssessment />} />
              <Route path="/resources/weekly-checkin" element={<WeeklyRelationshipCheckIn />} />
              <Route path="/resources/daily-appreciation" element={<DailyAppreciationGuide />} />
              <Route path="/resources/conflict-toolkit" element={<ConflictResolutionToolkit />} />
              <Route path="/resources/boundaries-assessment" element={<BoundariesAssessment />} />
              <Route path="/resources/financial-alignment" element={<FinancialValuesAlignment />} />
              <Route path="/resources/emotional-intimacy-guide" element={<EmotionalIntimacyGuide />} />
              <Route path="/resources/date-night-ideas" element={<DateNightIdeasGuide />} />
              <Route path="/resources/mindful-communication" element={<MindfulCommunicationGuide />} />
              <Route path="/resources/love-languages-guide" element={<LoveLanguagesGuide />} />

              {/* Spiritual Insights Resources */}
              <Route path="/resources/palmistry-analysis" element={<PalmistryAnalysisGuide />} />
              <Route path="/resources/vedic-astrology" element={<VedicAstrologyGuide />} />
              <Route path="/resources/numerology-insights" element={<NumerologyInsightsGuide />} />
              <Route path="/privacy-policy" element={<PrivacyPolicy />} />

              {/* Support Routes - Allow unauthenticated access for support */}
              <Route path="/issue" element={<SupportTicketSystem />} />

              {/* Testing & Support Center - Role-based access controlled within component */}
              <Route path="/test" element={<TestManagement />} />

              {/* Catch all - redirect to landing */}
              <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </div>
            </Router>
            {/* End of RealtimePredictionProvider removal */}
          </AuthProvider>
        </ThemeProvider>
      </HelmetProvider>
    </ErrorBoundary>
  );
}

export default App;