import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import ErrorBoundary from './components/ErrorBoundary';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
// import { RealtimePredictionProvider } from './components/realtime/RealtimePredictionProvider';
// Commented out: Prediction tables not yet implemented
import AuthGuard from './components/auth/AuthGuard';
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
import TestingSupport from './components/testing/TestingSupport';
import { SupportTicketSystem } from './components/support/SupportTicketSystem';
import { 
  IndividualLanding, 
  MatchmakingLanding, 
  CouplesLanding as NewCouplesLanding,
  LandingSelector 
} from './components/landing';

function App() {
  const handleRegistrationComplete = (coupleId: string, partnerLabel: 'A' | 'B') => {
    // Navigate to consent management with couple info
    window.location.href = `/consents?couple=${coupleId}&label=${partnerLabel}`;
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
                <AuthGuard allowedRoles={['couple_creator', 'couple_invitee']}>
                  <ConsentManagement />
                </AuthGuard>
              } />
              
              <Route path="/spiritual-data" element={
                <AuthGuard allowedRoles={['couple_creator', 'couple_invitee']}>
                  <SpiritualDataCollection />
                </AuthGuard>
              } />
              
              <Route path="/dashboard" element={
                <AuthGuard allowedRoles={['couple_creator', 'couple_invitee']}>
                  <CouplesDashboard />
                </AuthGuard>
              } />

              <Route path="/assessment" element={
                <AuthGuard allowedRoles={['couple_creator', 'couple_invitee']}>
                  <AssessmentModule />
                </AuthGuard>
              } />
              
              <Route path="/enhanced-assessment" element={
                <AuthGuard allowedRoles={['couple_creator', 'couple_invitee']}>
                  <EnhancedAssessmentModule />
                </AuthGuard>
              } />

              {/* Individual Profile Management */}
              <Route path="/profile" element={
                <AuthGuard allowedRoles={['couple_creator', 'couple_invitee', 'coach', 'admin']}>
                  <IndividualProfile />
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

              {/* Testing and Support Routes */}
              <Route path="/test" element={
                <AuthGuard allowedRoles={['couple_creator', 'couple_invitee', 'coach', 'admin', 'tester', 'support', 'developer']}>
                  <TestingSupport />
                </AuthGuard>
              } />
              
              <Route path="/issue" element={
                <AuthGuard allowedRoles={['couple_creator', 'couple_invitee', 'coach', 'admin', 'tester', 'support', 'developer']}>
                  <SupportTicketSystem />
                </AuthGuard>
              } />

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