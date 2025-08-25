# Individual Profile Management UI Components

This folder contains a comprehensive set of React/TypeScript components for managing individual user profiles in the HeartConnect application. These components provide a complete solution for profile creation, editing, matchmaking preferences, privacy settings, and relationship history tracking.

## 🎯 Overview

The individual profile management system allows users to:
- Create and edit personal profiles with detailed information
- Set matchmaking preferences including spiritual insights weighting
- Manage privacy settings and data sharing controls
- Track relationship history for pattern analysis and improved matching
- View profile completion progress with actionable recommendations

## 📁 Components

### 1. `IndividualProfile.tsx`
**Main container component that orchestrates the entire profile management experience**

- **Purpose**: Central hub for profile management with tabbed navigation
- **Features**:
  - Tab-based interface (Basic Info, Preferences, Privacy, History)
  - Profile completion indicator with real-time scoring
  - Status messages for success/error feedback
  - Integration with all sub-components
- **Route**: `/profile`
- **Auth**: Requires authenticated user (couple_creator, couple_invitee, coach, admin)

### 2. `ProfileForm.tsx`
**Comprehensive personal information form with validation**

- **Purpose**: Collect and edit basic profile information
- **Features**:
  - Photo upload with image validation and preview
  - Personal details (name, age, location, bio, interests)
  - Lifestyle information (education, occupation, health habits)
  - Comprehensive form validation with real-time feedback
  - Array inputs for interests and languages with tag management
- **Validation Rules**:
  - Required: First name, last name, age (18+), gender, location
  - Bio minimum 50 characters
  - At least 3 interests required
  - Image file validation (JPEG/PNG/WebP, max 5MB)

### 3. `MatchmakingPreferences.tsx`
**Advanced matchmaking and spiritual insights preferences**

- **Purpose**: Configure what users are looking for in matches
- **Features**:
  - Demographics preferences (age range, gender, distance)
  - Relationship goals and timeline expectations
  - Lifestyle compatibility importance ratings (1-5 scale)
  - Deal breakers selection
  - Spiritual insights weighting system
  - Personality traits and values prioritization
- **Sections**:
  - Demographics: Age range, gender preferences, location settings
  - Relationship Goals: Relationship type, timeline, family plans
  - Lifestyle Compatibility: Importance ratings for various factors
  - Spiritual Insights: Custom weighting for palmistry, astrology, numerology, handwriting
  - Advanced: Personality traits, values, cultural background importance

### 4. `PrivacySettings.tsx`
**Comprehensive privacy and data sharing controls**

- **Purpose**: Granular control over data privacy and sharing
- **Features**:
  - Profile visibility settings (public, members only, matches only, private)
  - Data sharing consents (partner, coach, raw text analysis)
  - Spiritual insights privacy controls
  - Communication preferences (who can message, contact info sharing)
  - Email notification preferences
  - Advanced privacy controls (data retention, analytics, marketing)
- **Sections**:
  - Profile Visibility: Who can see profile and what information
  - Data Sharing: Consent for sharing with partners and coaches
  - Spiritual Insights: Privacy controls for each spiritual modality
  - Communication: Message privacy and contact sharing rules
  - Notifications: Email notification preferences
  - Advanced: Data retention, analytics, and marketing preferences

### 5. `RelationshipHistory.tsx`
**Relationship pattern analysis and history tracking**

- **Purpose**: Track past relationships for better matching and personal growth
- **Features**:
  - Detailed relationship entry forms with ratings (1-10 scale)
  - Pattern analysis and insights generation
  - Private/public toggle for sensitive entries
  - Comprehensive reflection questions
  - Visual pattern analysis with recommendations
- **Tabs**:
  - Relationships: List and manage past relationship entries
  - Patterns: AI-generated pattern analysis from relationship data
  - Insights: Personalized recommendations for future relationships
- **Privacy**: Users can mark relationships as private (not used for matching)

### 6. `ProfileCompletionIndicator.tsx`
**Progress tracking and completion guidance**

- **Purpose**: Visual progress tracking with actionable recommendations
- **Features**:
  - Real-time completion percentage calculation
  - Section-by-section breakdown with progress indicators
  - Missing field identification with specific requirements
  - Personalized tips and recommendations for each section
  - Visual progress bars with color-coded status
- **Modes**:
  - Compact: Simple progress bar with percentage
  - Detailed: Full breakdown with recommendations and tips
- **Scoring Logic**:
  - 11 weighted sections (basic info: 25%, photos: 20%, etc.)
  - 80%+ required for full matchmaking access
  - Smart validation for each field type

## 🔧 Technical Implementation

### State Management
- Local component state for form data with change tracking
- Real-time validation and error handling
- Optimistic updates with rollback capability

### Database Integration
- Seamless integration with existing HeartConnect database schema
- Comprehensive CRUD operations via `database.ts`
- Image upload to Supabase Storage with validation
- Profile completion scoring with database persistence

### Form Validation
- Real-time validation with immediate user feedback
- Type-safe validation using TypeScript
- Accessibility-compliant error messages
- Progressive validation (warnings vs errors)

### File Uploads
- Secure image upload with validation
- File type restrictions (JPEG, PNG, WebP)
- Size limits (5MB) with user-friendly error messages
- Preview functionality for immediate feedback

### Responsive Design
- Mobile-first approach with Tailwind CSS
- Adaptive layouts for different screen sizes
- Touch-friendly interfaces for mobile users
- Consistent spacing and typography

## 🎨 UI/UX Features

### Design System
- **Colors**: Follows HeartConnect brand colors with semantic color usage
- **Typography**: Clear hierarchy with readable font sizes
- **Spacing**: Consistent spacing using Tailwind utilities
- **Icons**: Lucide React icons with semantic meanings

### User Experience
- **Progressive Disclosure**: Tab-based interface reduces cognitive load
- **Real-time Feedback**: Immediate validation and progress updates
- **Smart Defaults**: Sensible default values to reduce user effort
- **Help Text**: Contextual help and recommendations throughout
- **Accessibility**: WCAG 2.1 compliant with screen reader support

### Visual Feedback
- **Loading States**: Clear loading indicators during save operations
- **Success/Error Messages**: Prominent status messages with auto-dismiss
- **Progress Indicators**: Visual progress bars and completion badges
- **Form States**: Clear indication of required fields and validation status

## 🔐 Security & Privacy

### Data Protection
- Client-side file validation before upload
- Secure image storage with access controls
- No sensitive data in localStorage or client-side cache
- GDPR-compliant data handling

### Privacy Controls
- Granular privacy settings with clear explanations
- User control over data sharing with partners/coaches
- Optional spiritual insights with consent management
- Private relationship history options

### Authentication Integration
- Seamless integration with HeartConnect auth system
- Role-based access control (couples, coaches, admins)
- Session management with automatic token refresh

## 📊 Analytics & Insights

### Profile Completion Tracking
- Real-time completion scoring with weighted sections
- Identification of missing high-impact fields
- Personalized recommendations based on completion gaps

### Relationship Pattern Analysis
- AI-powered pattern recognition from relationship history
- Growth trajectory analysis over multiple relationships
- Compatibility insights based on past experiences
- Personalized recommendations for future relationships

### Spiritual Insights Integration
- Custom weighting system for different spiritual modalities
- Privacy controls for sensitive spiritual data
- Integration with existing HeartConnect spiritual analysis system

## 🚀 Usage Examples

### Basic Integration
```typescript
import { IndividualProfile } from './components/profile';

// In your routing component
<Route path="/profile" element={
  <AuthGuard allowedRoles={['couple_creator', 'couple_invitee', 'coach', 'admin']}>
    <IndividualProfile />
  </AuthGuard>
} />
```

### Standalone Component Usage
```typescript
import { ProfileCompletionIndicator } from './components/profile';

// Use the completion indicator anywhere
<ProfileCompletionIndicator
  score={completionScore}
  profileData={userProfile}
  showDetails={true}
  onSectionClick={(section) => handleSectionNavigation(section)}
/>
```

### Custom Profile Form
```typescript
import { ProfileForm } from './components/profile';

<ProfileForm
  profileData={currentProfile}
  onSave={handleProfileSave}
  saving={isSaving}
/>
```

## 🔧 Configuration

### Environment Variables
The components use the existing HeartConnect environment configuration:
- `VITE_SUPABASE_URL`: Supabase project URL
- `VITE_SUPABASE_ANON_KEY`: Supabase anonymous key

### Database Requirements
Requires the following HeartConnect database tables:
- `user_profiles`: Main profile data storage
- `palmistry_submissions`: Spiritual insights (palmistry)
- `astrology_birthdata`: Spiritual insights (astrology)  
- `numerology_profiles`: Spiritual insights (numerology)
- Supabase Storage bucket: `profiles` for image uploads

## 🧪 Testing Considerations

### Unit Testing
- Form validation logic testing
- Profile completion calculation testing
- Data transformation utility testing

### Integration Testing  
- Database operation testing
- File upload functionality testing
- Authentication flow testing

### User Experience Testing
- Mobile responsiveness testing
- Accessibility compliance testing
- Performance testing with large profile datasets

## 🔄 Future Enhancements

### Planned Features
- Batch photo upload for multiple profile images
- Advanced matchmaking algorithm integration
- Social media profile linking
- Video profile introductions
- Real-time compatibility scoring with other users

### Technical Improvements
- Offline support with sync capabilities
- Enhanced image processing (cropping, filters)
- Advanced pattern recognition for relationship analysis
- Integration with external personality assessment tools

## 📚 Dependencies

### Core Dependencies
- React 18+ with TypeScript
- React Router for navigation
- Supabase for backend services
- Tailwind CSS for styling
- Lucide React for icons

### HeartConnect Integration
- Existing authentication system
- Database schema and operations
- Spiritual insights system
- Theme and styling system

This comprehensive profile management system provides users with powerful tools to create detailed profiles, set meaningful preferences, and gain insights from their relationship patterns, all while maintaining complete control over their privacy and data sharing preferences.