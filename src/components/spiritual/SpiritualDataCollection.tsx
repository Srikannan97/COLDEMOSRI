import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { 
  Hand, 
  Star, 
  Hash, 
  PenTool, 
  ArrowRight, 
  ArrowLeft, 
  CheckCircle, 
  Upload, 
  Calendar, 
  MapPin, 
  Clock,
  Shield,
  Heart,
  Loader,
  AlertTriangle,
  Target,
  Camera,
  Download,
  Info,
  Eye,
  User,
  Mic
} from 'lucide-react';
import * as database from '../../lib/database';
import { supabase, getIndividualUserProfile } from '../../lib/database';
import { usePageVisibilityFix, StyledSelect, StyledTextArea, StyledInput, StyledOption } from './SpiritualDataCollectionFix';
import { logger } from '../../lib/logger';
import { VoiceAnalysisCapture } from './VoiceAnalysisCapture';
import { VoiceAnalysisDisplay } from './VoiceAnalysisDisplay';
import AcharyaChatWidget from '../chatbot/AcharyaChatWidget';
import HandDetectionCamera from './HandDetectionCamera';
import FaceCamera from './FaceCamera';
import { BirthDatePicker } from '../ui/BirthDatePicker';
import {
  enhancePredictionsOnPalmistryComplete,
  enhancePredictionsOnHandwritingComplete,
  enhancePredictionsOnVoiceComplete
} from '../../lib/predictions/enhancementService';
import {
  analyzePalmistryData,
  analyzeAstrologyData,
  analyzeNumerologyData,
  analyzeHandwritingData,
  analyzeVoiceData
} from '../../lib/analysis-service';

const SpiritualDataCollection: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const coupleId = searchParams.get('couple') || '';
  const partnerLabel = (searchParams.get('label') as 'A' | 'B') || 'A';

  const [currentStep, setCurrentStep] = useState(1);
  const [consents, setConsents] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{left?: number, right?: number}>({});
  const [error, setError] = useState<string | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
  const [showHandDetectionCamera, setShowHandDetectionCamera] = useState<'left' | 'right' | null>(null);
  const [showFaceCamera, setShowFaceCamera] = useState(false);
  const [backgroundAnalysis, setBackgroundAnalysis] = useState<{
    palmistry: { status: 'idle' | 'processing' | 'completed', progress: number }
  }>({
    palmistry: { status: 'idle', progress: 0 }
  });
  
  // Page visibility fix for loading state issues
  usePageVisibilityFix(isLoading, setIsLoading);

  // Enhanced spiritual data states
  const [palmistryData, setPalmistryData] = useState({
    dominantHand: '',
    leftPalmImage: null as File | null,
    rightPalmImage: null as File | null,
    leftPalmPreview: '',
    rightPalmPreview: '',
    notes: '',
    palmistryQuestions: {
      handedness: '',
      palmReading: '',
      specificConcerns: '',
      relationshipFocus: ''
    }
  });
  
  const [astrologyData, setAstrologyData] = useState({
    birthDate: '',
    birthTime: '',
    birthPlace: '',
    timeZone: '',
    coordinates: { lat: '', lng: '' },
    birthCertificateAccuracy: false,
    astrologyQuestions: {
      previousReadings: '',
      specificInterests: '',
      beliefLevel: '',
      partnerBirthKnown: ''
    }
  });
  
  const [numerologyData, setNumerologyData] = useState({
    fullBirthName: '',
    birthDate: '',
    currentName: '',
    nicknameUsed: '',
    calculatedNumbers: null as any,
    numerologyQuestions: {
      nameChanges: '',
      significantNumbers: '',
      numberBeliefs: '',
      relationshipNumbers: ''
    }
  });
  
  const [handwritingData, setHandwritingData] = useState({
    samples: {
      emotional: '',
      conflict: '',
      future: '',
      daily: '',
      signature: ''
    },
    writingDetails: {
      preferredHand: '',
      writingStyle: '',
      writingSpeed: '',
      pressureLevel: ''
    },
    handwritingQuestions: {
      writingChanges: '',
      stressWriting: '',
      emotionalWriting: '',
      communicationStyle: ''
    },
    emotionalPatterns: [] as string[],
    conflictWritingStyle: '',
    analysisGoals: '',
    handwritingImage: null as File | null,
    handwritingImagePreview: '',
    faceImage: null as File | null,
    faceImagePreview: ''
  });

  // Voice Analysis Data
  const [voiceAnalysisData, setVoiceAnalysisData] = useState({
    currentContext: 'palmistry' as 'palmistry' | 'numerology' | 'handwriting' | 'astrology',
    analyses: {} as Record<string, any>,
    completedAnalyses: new Set<string>()
  });

  useEffect(() => {
    // Prevent multiple loads with loading state check
    if (user && !isLoading) {
      if (coupleId) {
        loadConsents();
      } else {
        // Individual user mode - load individual spiritual preferences
        loadIndividualPreferences();
      }
    }
  }, [user, coupleId]); // Removed isLoading from dependencies to prevent loops

  const loadConsents = async () => {
    if (!user || !coupleId) return;

    try {
      const consentsData = await database.getConsents(coupleId, user.id);
      setConsents(consentsData);

      // Skip to assessment if no spiritual insights are enabled
      if (!consentsData || (!consentsData.allow_palmistry && !consentsData.allow_astrology &&
          !consentsData.allow_numerology && !consentsData.allow_handwriting)) {
        navigate(`/assessment?couple=${coupleId}&label=${partnerLabel}`);
      }
    } catch (error) {
      console.error('Failed to load consents:', error);
    }
  };

  const loadIndividualPreferences = async () => {
    if (!user) return;

    try {
      // Check if user already provided birth information during registration
      const userProfile = await getIndividualUserProfile(user.id);
      const hasCompleteProfile = userProfile && userProfile.birth_date && userProfile.display_name;

      if (hasCompleteProfile) {
        // If user already has complete profile data, allow them to proceed with additional spiritual analysis
        // but don't redirect to avoid infinite loops
        console.log('✅ User already has complete profile data - allowing additional spiritual analysis');
        // Continue with spiritual data collection instead of redirecting
      }

      // For individual users, enable all spiritual insights by default
      const defaultPreferences = {
        allow_palmistry: true,
        allow_astrology: true,
        allow_numerology: true,
        allow_handwriting: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      setConsents(defaultPreferences);

      // Load existing birth data from user profile to avoid duplicate entry
      await loadExistingBirthData();
    } catch (error) {
      console.error('Failed to load individual preferences:', error);
      // Set default preferences even if there's an error
      setConsents({
        allow_palmistry: true,
        allow_astrology: true,
        allow_numerology: true,
        allow_handwriting: true
      });
    }
  };

  const loadExistingBirthData = async () => {
    if (!user) return;

    try {
      // Add timeout to prevent hanging
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Profile load timeout')), 3000)
      );

      const profilePromise = getIndividualUserProfile(user.id);
      const userProfile = await Promise.race([profilePromise, timeoutPromise]).catch(() => null);

      if (userProfile && userProfile.birth_date) {
        // Convert birth_date to format expected by the form
        const birthDate = userProfile.birth_date.split('T')[0]; // Extract YYYY-MM-DD part

        // Pre-populate astrology data with existing birth date
        setAstrologyData(prev => ({
          ...prev,
          birthDate: birthDate,
          birthTime: userProfile.birth_time || prev.birthTime,
          // If location is available, use it
          birthPlace: userProfile.location_city && userProfile.location_state
            ? `${userProfile.location_city}, ${userProfile.location_state}`
            : prev.birthPlace
        }));

        // Pre-populate numerology data with existing birth date
        setNumerologyData(prev => ({
          ...prev,
          birthDate: birthDate,
          // If display name is available, use it
          fullBirthName: userProfile.display_name || prev.fullBirthName,
          currentName: userProfile.display_name || prev.currentName
        }));

        // Check if astrology and numerology analyses already exist
        const [astrologyResults, numerologyResults] = await Promise.all([
          supabase.from('astrology_birthdata').select('*').eq('user_id', user.id).single(),
          supabase.from('numerology_profiles').select('*').eq('user_id', user.id).single()
        ]);

        // Mark steps as completed if data already exists
        const newCompletedSteps = new Set<number>();

        if (astrologyResults.data && userProfile.birth_time && userProfile.location_city) {
          newCompletedSteps.add(2); // Astrology step completed
          console.log('✅ Astrology analysis already completed - skipping step 2');
        }

        if (numerologyResults.data && userProfile.display_name) {
          newCompletedSteps.add(3); // Numerology step completed
          console.log('✅ Numerology analysis already completed - skipping step 3');
        }

        setCompletedSteps(newCompletedSteps);

        console.log('✅ Loaded existing birth data:', {
          birthDate,
          hasLocation: !!(userProfile.location_city && userProfile.location_state),
          hasDisplayName: !!userProfile.display_name,
          astrologyCompleted: newCompletedSteps.has(2),
          numerologyCompleted: newCompletedSteps.has(3)
        });
      }
    } catch (error) {
      console.error('Failed to load existing birth data:', error);
      // Don't throw error, just log it - this is optional enhancement
    }
  };

  // File validation helper
  const validateImageFile = (file: File): string | null => {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const maxSize = 5 * 1024 * 1024; // 5MB
    
    if (!allowedTypes.includes(file.type)) {
      return 'Please upload a JPEG, PNG, or WebP image file.';
    }
    
    if (file.size > maxSize) {
      return 'Image file must be smaller than 5MB.';
    }
    
    return null; // Valid file
  };


  const handlePalmistrySubmit = async () => {
    if (!user) return;
    
    try {
      setIsLoading(true);
      
      // Validate required fields
      if (!palmistryData.dominantHand) {
        throw new Error('Please select your dominant hand');
      }
      
      if (!palmistryData.leftPalmImage && !palmistryData.rightPalmImage) {
        throw new Error('Please upload at least one palm image');
      }
      // Upload images to Supabase Storage using secure helper functions
      let leftPalmPath: string | undefined;
      let rightPalmPath: string | undefined;
      let leftPalmUrl: string | undefined;
      let rightPalmUrl: string | undefined;

      // For individual users, use user.id as couple ID
      const effectiveCoupleId = coupleId || user.id;

      if (palmistryData.leftPalmImage) {
        try {
          const uploadResult = await database.uploadPalmistryPhoto(
            user.id,
            effectiveCoupleId,
            'left',
            palmistryData.leftPalmImage
          );
          leftPalmPath = uploadResult.filePath;
          leftPalmUrl = uploadResult.publicUrl;
        } catch (error: any) {
          throw new Error(`Left palm upload failed: ${error.message}`);
        }
      }

      if (palmistryData.rightPalmImage) {
        try {
          const uploadResult = await database.uploadPalmistryPhoto(
            user.id,
            effectiveCoupleId,
            'right',
            palmistryData.rightPalmImage
          );
          rightPalmPath = uploadResult.filePath;
          rightPalmUrl = uploadResult.publicUrl;
        } catch (error: any) {
          throw new Error(`Right palm upload failed: ${error.message}`);
        }
      }

      await database.savePalmistrySubmission(effectiveCoupleId, user.id, {
        dominantHand: palmistryData.dominantHand,
        leftPalmPath,
        rightPalmPath,
        notes: palmistryData.notes,
        additionalData: {
          questions: palmistryData.palmistryQuestions,
          analysisPreferences: {
            focusAreas: ['personality', 'compatibility', 'relationship_patterns'],
            detailLevel: 'comprehensive'
          }
        }
      });

      // Enhance existing predictions with palmistry data
      try {
        await enhancePredictionsOnPalmistryComplete(user.id, palmistryData);
        console.log('Enhanced predictions with palmistry analysis');
      } catch (enhancementError) {
        console.error('Failed to enhance predictions:', enhancementError);
      }

      // Trigger AI-powered palmistry analysis in background
      analyzePalmistryData(user.id, {
        dominant_hand: palmistryData.dominantHand,
        additional: {
          questions: palmistryData.palmistryQuestions,
          notes: palmistryData.notes,
          has_left_image: !!palmistryData.leftPalmImage,
          has_right_image: !!palmistryData.rightPalmImage,
        }
      }).then(result => {
        if (result.success) logger.info('spiritual', 'Palmistry AI analysis completed');
        else logger.warn('spiritual', 'Palmistry AI analysis failed', { error: result.error });
      }).catch(err => logger.warn('spiritual', 'Palmistry AI analysis error', { error: err.message }));

      setCompletedSteps(prev => new Set(prev).add(1));
      nextStep();
    } catch (error: any) {
      setError('Failed to save palmistry data: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAstrologySubmit = async () => {
    if (!user) return;
    
    try {
      setIsLoading(true);
      
      // Validate required fields
      if (!astrologyData.birthDate || !astrologyData.birthTime || !astrologyData.birthPlace) {
        throw new Error('Please fill in all birth details (date, time, place)');
      }

      // Calculate timezone offset from birth place (simplified)
      const timezoneOffset = new Date().getTimezoneOffset();
      
      const effectiveCoupleId = coupleId || user.id;
      await database.saveAstrologyData(effectiveCoupleId, user.id, {
        dob: astrologyData.birthDate,
        tob: astrologyData.birthTime,
        pob: astrologyData.birthPlace,
        tzOffset: timezoneOffset,
        additionalData: {
          coordinates: astrologyData.coordinates,
          accuracy: astrologyData.birthCertificateAccuracy,
          questions: astrologyData.astrologyQuestions,
          analysisPreferences: {
            analysisType: 'vedic',
            focusAreas: ['compatibility', 'timing', 'personality'],
            includeRemedies: true
          }
        }
      });
      
      // Trigger AI-powered astrology analysis in background
      analyzeAstrologyData(user.id, {
        date: astrologyData.birthDate,
        time: astrologyData.birthTime,
        place: astrologyData.birthPlace,
        latitude: astrologyData.coordinates.lat ? parseFloat(astrologyData.coordinates.lat) : undefined,
        longitude: astrologyData.coordinates.lng ? parseFloat(astrologyData.coordinates.lng) : undefined,
      }).then(result => {
        if (result.success) logger.info('spiritual', 'Astrology AI analysis completed');
        else logger.warn('spiritual', 'Astrology AI analysis failed', { error: result.error });
      }).catch(err => logger.warn('spiritual', 'Astrology AI analysis error', { error: err.message }));

      setCompletedSteps(prev => new Set(prev).add(2));
      nextStep();
    } catch (error: any) {
      setError('Failed to save astrology data: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNumerologySubmit = async () => {
    if (!user) return;
    
    try {
      setIsLoading(true);
      
      // Validate required fields
      if (!numerologyData.fullBirthName || !numerologyData.birthDate) {
        throw new Error('Please provide your full birth name and birth date');
      }

      // Calculate comprehensive numerology numbers
      const lifePath = calculateLifePath(numerologyData.birthDate);
      const expression = calculateExpression(numerologyData.fullBirthName);
      const soulUrge = calculateSoulUrge(numerologyData.fullBirthName);
      const personality = calculatePersonality(numerologyData.fullBirthName);
      const maturity = calculateMaturity(lifePath, expression);
      
      const calculatedNumbers = {
        lifePath,
        expression,
        soulUrge,
        personality,
        maturity
      };
      
      setNumerologyData(prev => ({ ...prev, calculatedNumbers }));
      
      const effectiveCoupleId = coupleId || user.id;
      await database.saveNumerologyProfile(effectiveCoupleId, user.id, {
        dob: numerologyData.birthDate,
        fullBirthName: numerologyData.fullBirthName,
        currentName: numerologyData.currentName,
        lifePath,
        expression,
        soulUrge,
        summary: generateNumerologySummary(calculatedNumbers),
        additionalData: {
          personality,
          maturity,
          nameAnalysis: {
            birthName: numerologyData.fullBirthName,
            currentName: numerologyData.currentName,
            nickname: numerologyData.nicknameUsed
          },
          questions: numerologyData.numerologyQuestions
        }
      });
      
      // Trigger AI-powered numerology analysis in background
      analyzeNumerologyData(user.id, {
        birthDate: numerologyData.birthDate,
        fullName: numerologyData.fullBirthName,
        currentName: numerologyData.currentName,
      }).then(result => {
        if (result.success) logger.info('spiritual', 'Numerology AI analysis completed');
        else logger.warn('spiritual', 'Numerology AI analysis failed', { error: result.error });
      }).catch(err => logger.warn('spiritual', 'Numerology AI analysis error', { error: err.message }));

      setCompletedSteps(prev => new Set(prev).add(3));
      nextStep();
    } catch (error: any) {
      setError('Failed to save numerology data: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleHandwritingSubmit = async () => {
    if (!user) return;
    
    try {
      setIsLoading(true);
      
      // Validate required fields
      if (!handwritingData.samples.emotional || !handwritingData.samples.conflict || !handwritingData.samples.future) {
        throw new Error('Please complete at least the first three writing samples');
      }

      if (!handwritingData.writingDetails.preferredHand) {
        throw new Error('Please specify your preferred writing hand');
      }
      
      const effectiveCoupleId = coupleId || user.id;
      await database.saveHandwritingData(effectiveCoupleId, user.id, {
        samples: handwritingData.samples,
        writingDetails: handwritingData.writingDetails,
        questions: handwritingData.handwritingQuestions,
        analysisPreferences: {
          focusAreas: ['personality', 'communication_style', 'emotional_patterns', 'conflict_style'],
          analysisDepth: 'comprehensive'
        }
      });

      // Optional media uploads: handwriting image and face photo
      const ts = Date.now();
      if (handwritingData.handwritingImage) {
        const path = `couples/${effectiveCoupleId}/${user.id}/handwriting-${ts}-${handwritingData.handwritingImage.name}`;
        const { data: up, error: upErr } = await supabase.storage
          .from('palmistry')
          .upload(path, handwritingData.handwritingImage, { upsert: false, contentType: handwritingData.handwritingImage.type });
        if (upErr) throw new Error(`Handwriting photo upload failed: ${upErr.message}`);
        await database.saveAttachment(
          user.id,
          effectiveCoupleId,
          'handwriting_photo',
          `handwriting-${ts}-${handwritingData.handwritingImage.name}`,
          up?.path || path,
          'Handwriting sample image'
        );
      }

      if (handwritingData.faceImage) {
        const path = `couples/${effectiveCoupleId}/${user.id}/face-${ts}-${handwritingData.faceImage.name}`;
        const { data: up, error: upErr } = await supabase.storage
          .from('palmistry')
          .upload(path, handwritingData.faceImage, { upsert: false, contentType: handwritingData.faceImage.type });
        if (upErr) throw new Error(`Face photo upload failed: ${upErr.message}`);
        await database.saveAttachment(
          user.id,
          effectiveCoupleId,
          'face_photo',
          `face-${ts}-${handwritingData.faceImage.name}`,
          up?.path || path,
          'Face photo for profile/spiritual analysis'
        );
      }

      // Enhance existing predictions with handwriting data
      try {
        await enhancePredictionsOnHandwritingComplete(user.id, handwritingData);
        console.log('Enhanced predictions with handwriting analysis');
      } catch (enhancementError) {
        console.error('Failed to enhance predictions:', enhancementError);
      }

      // Trigger AI-powered handwriting analysis in background
      analyzeHandwritingData(user.id, {
        writing_samples: handwritingData.samples,
        writing_details: {
          hand: handwritingData.writingDetails.preferredHand,
          style: handwritingData.writingDetails.writingStyle,
          speed: handwritingData.writingDetails.writingSpeed,
          pressure: handwritingData.writingDetails.writingPressure,
          slant: handwritingData.writingDetails.writingSlant,
          size: handwritingData.writingDetails.writingSize,
          spacing: handwritingData.writingDetails.writingSpacing,
        }
      }).then(result => {
        if (result.success) logger.info('spiritual', 'Handwriting AI analysis completed');
        else logger.warn('spiritual', 'Handwriting AI analysis failed', { error: result.error });
      }).catch(err => logger.warn('spiritual', 'Handwriting AI analysis error', { error: err.message }));

      setCompletedSteps(prev => new Set(prev).add(4));
      nextStep();
    } catch (error: any) {
      setError('Failed to save handwriting data: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVoiceAnalysisComplete = async (analysis: any) => {
    if (!user) return;
    
    try {
      setIsLoading(true);
      
      // Save voice analysis data
      setVoiceAnalysisData(prev => ({
        ...prev,
        analyses: {
          ...prev.analyses,
          [prev.currentContext]: analysis
        },
        completedAnalyses: new Set([...prev.completedAnalyses, prev.currentContext])
      }));
      
      // Save to database via document attachments
      const timestamp = Date.now();
      const filename = `voice-analysis-${prev.currentContext}-${timestamp}.json`;
      const effectiveCoupleId = coupleId || user.id;

      await database.saveAttachment(
        user.id,
        effectiveCoupleId,
        'voice_analysis',
        filename,
        JSON.stringify({
          context: voiceAnalysisData.currentContext,
          analysis: analysis,
          timestamp,
          userId: user.id,
          coupleId: effectiveCoupleId
        }),
        `Voice analysis for ${voiceAnalysisData.currentContext} spiritual insights`
      );
      
      // Check if we've analyzed all available contexts
      const enabledContexts = [];
      if (consents.allow_palmistry) enabledContexts.push('palmistry');
      if (consents.allow_astrology) enabledContexts.push('astrology');
      if (consents.allow_numerology) enabledContexts.push('numerology');
      if (consents.allow_handwriting) enabledContexts.push('handwriting');
      
      const completedCount = voiceAnalysisData.completedAnalyses.size + 1;
      
      if (completedCount >= enabledContexts.length) {
        // All voice analyses complete
        // Enhance existing predictions with voice data
        try {
          await enhancePredictionsOnVoiceComplete(user.id, voiceAnalysisData.analyses);
          console.log('Enhanced predictions with voice analysis');
        } catch (enhancementError) {
          console.error('Failed to enhance predictions:', enhancementError);
        }

        // Trigger AI-powered voice analysis in background
        analyzeVoiceData(user.id, {
          speakingPace: analysis?.pace || 'moderate',
          toneDescription: analysis?.tone || 'warm',
          volume: analysis?.volume || 'moderate',
          emotionalExpression: analysis?.emotion || 'balanced',
          voiceQualities: analysis?.qualities || [],
        }).then(result => {
          if (result.success) logger.info('spiritual', 'Voice AI analysis completed');
          else logger.warn('spiritual', 'Voice AI analysis failed', { error: result.error });
        }).catch(err => logger.warn('spiritual', 'Voice AI analysis error', { error: err.message }));

        setCompletedSteps(prev => new Set(prev).add(5));
        // Navigate appropriately
        if (coupleId) {
          navigate(`/couples-dashboard?couple=${coupleId}&label=${partnerLabel}`);
        } else {
          // Individual user - go back to dashboard
          navigate('/dashboard');
        }
      } else {
        // Move to next context
        const nextContext = enabledContexts.find(ctx => 
          !voiceAnalysisData.completedAnalyses.has(ctx) && ctx !== voiceAnalysisData.currentContext
        );
        if (nextContext) {
          setVoiceAnalysisData(prev => ({
            ...prev,
            currentContext: nextContext as any
          }));
        }
      }
      
    } catch (error: any) {
      setError('Failed to save voice analysis: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Enhanced calculation functions
  const calculateLifePath = (birthDate: string): number => {
    const digits = birthDate.replace(/[^\d]/g, '').split('').map(Number);
    let sum = digits.reduce((acc, digit) => acc + digit, 0);
    
    while (sum > 9 && sum !== 11 && sum !== 22 && sum !== 33) {
      sum = sum.toString().split('').map(Number).reduce((acc, digit) => acc + digit, 0);
    }
    
    return sum;
  };

  const calculateExpression = (name: string): number => {
    const letterValues: { [key: string]: number } = {
      A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8, I: 9,
      J: 1, K: 2, L: 3, M: 4, N: 5, O: 6, P: 7, Q: 8, R: 9,
      S: 1, T: 2, U: 3, V: 4, W: 5, X: 6, Y: 7, Z: 8
    };
    
    let sum = 0;
    for (let char of name.toUpperCase().replace(/[^A-Z]/g, '')) {
      sum += letterValues[char] || 0;
    }
    
    while (sum > 9 && sum !== 11 && sum !== 22 && sum !== 33) {
      sum = sum.toString().split('').map(Number).reduce((acc, digit) => acc + digit, 0);
    }
    
    return sum;
  };

  const calculateSoulUrge = (name: string): number => {
    const vowelValues: { [key: string]: number } = {
      A: 1, E: 5, I: 9, O: 6, U: 3, Y: 7
    };
    
    let sum = 0;
    for (let char of name.toUpperCase().replace(/[^A-Z]/g, '')) {
      if (vowelValues[char]) {
        sum += vowelValues[char];
      }
    }
    
    while (sum > 9 && sum !== 11 && sum !== 22 && sum !== 33) {
      sum = sum.toString().split('').map(Number).reduce((acc, digit) => acc + digit, 0);
    }
    
    return sum;
  };

  const calculatePersonality = (name: string): number => {
    const consonantValues: { [key: string]: number } = {
      B: 2, C: 3, D: 4, F: 6, G: 7, H: 8, J: 1, K: 2, L: 3, M: 4, N: 5, P: 7, Q: 8, R: 9,
      S: 1, T: 2, V: 4, W: 5, X: 6, Z: 8
    };
    
    let sum = 0;
    for (let char of name.toUpperCase().replace(/[^A-Z]/g, '')) {
      if (consonantValues[char]) {
        sum += consonantValues[char];
      }
    }
    
    while (sum > 9 && sum !== 11 && sum !== 22 && sum !== 33) {
      sum = sum.toString().split('').map(Number).reduce((acc, digit) => acc + digit, 0);
    }
    
    return sum;
  };

  const calculateMaturity = (lifePath: number, expression: number): number => {
    let sum = lifePath + expression;
    while (sum > 9 && sum !== 11 && sum !== 22 && sum !== 33) {
      sum = sum.toString().split('').map(Number).reduce((acc, digit) => acc + digit, 0);
    }
    return sum;
  };

  const generateNumerologySummary = (numbers: any): string => {
    return `Life Path ${numbers.lifePath}, Expression ${numbers.expression}, Soul Urge ${numbers.soulUrge} combination reveals a personality focused on personal growth and relationship harmony.`;
  };

  const nextStep = () => {
    const enabledInsights = getEnabledInsights();
    const currentIndex = enabledInsights.findIndex(step => step.step === currentStep);

    if (currentIndex < enabledInsights.length - 1) {
      setCurrentStep(enabledInsights[currentIndex + 1].step);
    } else {
      // All spiritual insights complete, proceed appropriately
      if (coupleId) {
        navigate(`/assessment?couple=${coupleId}&label=${partnerLabel}`);
      } else {
        // Individual user - go back to dashboard
        navigate('/dashboard');
      }
    }
  };

  const prevStep = () => {
    const enabledInsights = getEnabledInsights();
    const currentIndex = enabledInsights.findIndex(step => step.step === currentStep);

    if (currentIndex > 0) {
      setCurrentStep(enabledInsights[currentIndex - 1].step);
    } else {
      if (coupleId) {
        navigate(`/consents?couple=${coupleId}&label=${partnerLabel}`);
      } else {
        // Individual user - go back to dashboard
        navigate('/dashboard');
      }
    }
  };

  const getEnabledInsights = () => {
    if (!consents) return [];

    const insights = [];

    // Only add steps that haven't been completed yet or don't have existing data
    if (consents.allow_palmistry) {
      insights.push({ step: 1, name: 'Palmistry', icon: Hand });
    }

    // Skip astrology if user already has birth data and astrology analysis is completed
    if (consents.allow_astrology && !(astrologyData.birthDate && astrologyData.birthTime && astrologyData.birthPlace)) {
      insights.push({ step: 2, name: 'Astrology', icon: Star });
    }

    // Skip numerology if user already has birth data and numerology analysis is completed
    if (consents.allow_numerology && !(numerologyData.birthDate && numerologyData.fullBirthName)) {
      insights.push({ step: 3, name: 'Numerology', icon: Hash });
    }

    if (consents.allow_handwriting) {
      insights.push({ step: 4, name: 'Handwriting', icon: PenTool });
    }

    // Always add voice analysis as final step if any spiritual insights are enabled
    if (insights.length > 0) {
      insights.push({ step: 5, name: 'Voice Analysis', icon: Mic });
    }

    return insights;
  };

  const handleImageUpload = (file: File, hand: 'left' | 'right') => {
    // Validate the file first
    const validationError = validateImageFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      if (hand === 'left') {
        setPalmistryData(prev => ({ 
          ...prev, 
          leftPalmImage: file,
          leftPalmPreview: result
        }));
      } else {
        setPalmistryData(prev => ({
          ...prev,
          rightPalmImage: file,
          rightPalmPreview: result
        }));
      }
    };
    reader.readAsDataURL(file);

    // Trigger background analysis when palm images are uploaded
    setTimeout(() => {
      startBackgroundPalmAnalysis();
    }, 500); // Small delay to ensure state is updated
  };

  // Hand detection camera functionality
  const handleHandDetectionCapture = (file: File) => {
    if (showHandDetectionCamera) {
      handleImageUpload(file, showHandDetectionCamera);
      setShowHandDetectionCamera(null);
    }
  };

  const handleHandDetectionCancel = () => {
    setShowHandDetectionCamera(null);
  };

  // Face camera functionality
  const handleFaceCameraCapture = (file: File) => {
    handleAdditionalImageUpload(file, 'face');
    setShowFaceCamera(false);
  };

  const handleFaceCameraCancel = () => {
    setShowFaceCamera(false);
  };

  // Background palm analysis functionality
  const startBackgroundPalmAnalysis = async () => {
    if (!user || !palmistryData.leftPalmImage && !palmistryData.rightPalmImage) return;

    // Don't start if already processing or completed
    if (backgroundAnalysis.palmistry.status !== 'idle') return;

    console.log('🤲 Starting background palm analysis...');
    setBackgroundAnalysis(prev => ({
      ...prev,
      palmistry: { status: 'processing', progress: 10 }
    }));

    try {
      const effectiveCoupleId = coupleId || user.id;

      // Start analysis in background without blocking the UI
      setTimeout(async () => {
        try {
          setBackgroundAnalysis(prev => ({
            ...prev,
            palmistry: { status: 'processing', progress: 50 }
          }));

          // Start enhancement process in background
          await enhancePredictionsOnPalmistryComplete(user.id, palmistryData);

          console.log('✅ Background palm analysis completed');
          setBackgroundAnalysis(prev => ({
            ...prev,
            palmistry: { status: 'completed', progress: 100 }
          }));
        } catch (error) {
          console.error('❌ Background palm analysis failed:', error);
          setBackgroundAnalysis(prev => ({
            ...prev,
            palmistry: { status: 'idle', progress: 0 }
          }));
        }
      }, 2000); // Start after 2 seconds to not block UI

      setBackgroundAnalysis(prev => ({
        ...prev,
        palmistry: { status: 'processing', progress: 20 }
      }));

    } catch (error) {
      console.error('Failed to start background palm analysis:', error);
      setBackgroundAnalysis(prev => ({
        ...prev,
        palmistry: { status: 'idle', progress: 0 }
      }));
    }
  };


  const handleAdditionalImageUpload = (file: File, type: 'handwriting' | 'face') => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      if (type === 'handwriting') {
        setHandwritingData(prev => ({ ...prev, handwritingImage: file, handwritingImagePreview: result }));
      } else {
        setHandwritingData(prev => ({ ...prev, faceImage: file, faceImagePreview: result }));
      }
    };
    reader.readAsDataURL(file);
  };

  if (!consents) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <Loader className="h-8 w-8 animate-spin text-teal-600 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Loading your preferences...</p>
        </div>
      </div>
    );
  }

  const enabledInsights = getEnabledInsights();
  const currentStepData = enabledInsights.find(step => step.step === currentStep);
  const progress = ((enabledInsights.findIndex(s => s.step === currentStep) + 1) / enabledInsights.length) * 100;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-5xl mx-auto px-4">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-600 to-teal-600 p-6 text-white">
            <div className="text-center">
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                  {currentStepData && <currentStepData.icon className="h-8 w-8" />}
                </div>
              </div>
              <h1 className="text-3xl font-bold mb-2">
                Spiritual Insights Collection
              </h1>
              <p className="text-purple-100">
                {coupleId
                  ? `Partner ${partnerLabel} - Comprehensive spiritual analysis for deeper relationship understanding`
                  : 'Personal spiritual insights for self-discovery and growth'
                }
              </p>
              
              {enabledInsights.length > 0 && (
                <div className="mt-4">
                  <div className="bg-white/20 rounded-lg px-4 py-2 inline-block">
                    <span className="text-sm font-medium">
                      Step {enabledInsights.findIndex(s => s.step === currentStep) + 1} of {enabledInsights.length}: {currentStepData?.name}
                    </span>
                  </div>
                  <div className="w-full bg-white/20 rounded-full h-2 mt-3">
                    <div
                      className="bg-white h-2 rounded-full transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    ></div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="p-8">
            {error && (
              <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                  <p className="text-red-700 dark:text-red-400 text-sm">{error}</p>
                </div>
              </div>
            )}

            {/* Enhanced Palmistry Collection */}
            {currentStep === 1 && consents.allow_palmistry && (
              <div className="space-y-8">
                <div className="text-center mb-8">
                  <Hand className="h-16 w-16 text-amber-600 mx-auto mb-4" />
                  <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
                    Professional Palmistry Analysis
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                    Our certified palmists will analyse your hand features to reveal personality traits,
                    relationship patterns, and compatibility insights.
                  </p>

                  {/* Background Analysis Status */}
                  {backgroundAnalysis.palmistry.status === 'processing' && (
                    <div className="mt-4 bg-teal-50 dark:bg-teal-900/20 border border-teal-200 dark:border-teal-800 rounded-lg p-4">
                      <div className="flex items-center gap-3">
                        <Loader className="h-4 w-4 animate-spin text-teal-600" />
                        <div className="flex-1">
                          <p className="text-sm text-teal-800 dark:text-teal-200 font-medium">
                            Palm analysis in progress...
                          </p>
                          <div className="w-full bg-teal-200 dark:bg-teal-800 rounded-full h-2 mt-2">
                            <div
                              className="bg-teal-600 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${backgroundAnalysis.palmistry.progress}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {backgroundAnalysis.palmistry.status === 'completed' && (
                    <div className="mt-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                      <div className="flex items-center gap-3">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        <p className="text-sm text-green-800 dark:text-green-200 font-medium">
                          Palm analysis completed! Your insights are ready.
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Dominant Hand Selection */}
                <div className="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-6 border border-amber-200 dark:border-amber-800">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Step 1: Dominant Hand</h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">
                    Your dominant hand shows your conscious personality and current life path, while your non-dominant hand reveals your subconscious traits and potential.
                  </p>
                  <div className="grid grid-cols-2 gap-4">
                    {['left', 'right'].map((hand) => (
                      <button
                        key={hand}
                        onClick={() => setPalmistryData(prev => ({ ...prev, dominantHand: hand }))}
                        className={`p-4 border-2 rounded-lg transition-colors ${
                          palmistryData.dominantHand === hand
                            ? 'border-amber-600 bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400'
                            : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500 text-gray-900 dark:text-gray-100'
                        }`}
                      >
                        <Hand className={`h-8 w-8 mx-auto mb-2 ${hand === 'left' ? 'scale-x-[-1]' : ''}`} />
                        <span className="font-medium capitalize">{hand} Hand Dominant</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Palm Photo Upload */}
                <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-6">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Step 2: Palm Photography</h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm mb-6">
                    Upload clear photos of both palms. Use natural light and ensure all lines are visible.
                  </p>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Left Palm */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                        Left Palm Photo
                      </label>
                      <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center hover:border-amber-400 transition-colors">
                        {palmistryData.leftPalmPreview ? (
                          <div className="space-y-3">
                            <img 
                              src={palmistryData.leftPalmPreview} 
                              alt="Left palm preview"
                              className="w-32 h-32 object-cover rounded-lg mx-auto"
                            />
                            <button
                              onClick={() => {
                                const input = document.getElementById('left-palm') as HTMLInputElement;
                                input?.click();
                              }}
                              className="text-sm text-amber-600 hover:text-amber-700"
                            >
                              Change Photo
                            </button>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            <Camera className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                            
                            {/* Camera option */}
                            <button
                              type="button"
                              onClick={() => setShowHandDetectionCamera('left')}
                              className="bg-amber-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-amber-700 transition-colors"
                            >
                              <Camera className="h-4 w-4 inline mr-2" />
                              Take Photo
                            </button>
                            
                            {/* File upload option */}
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0], 'left')}
                              className="hidden"
                              id="left-palm"
                            />
                            <label htmlFor="left-palm" className="cursor-pointer block">
                              <div className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200">
                                📁 Choose from Gallery
                              </div>
                            </label>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Right Palm */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                        Right Palm Photo
                      </label>
                      <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center hover:border-amber-400 transition-colors">
                        {palmistryData.rightPalmPreview ? (
                          <div className="space-y-3">
                            <img 
                              src={palmistryData.rightPalmPreview} 
                              alt="Right palm preview"
                              className="w-32 h-32 object-cover rounded-lg mx-auto"
                            />
                            <button
                              onClick={() => {
                                const input = document.getElementById('right-palm') as HTMLInputElement;
                                input?.click();
                              }}
                              className="text-sm text-amber-600 hover:text-amber-700"
                            >
                              Change Photo
                            </button>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            <Camera className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                            
                            {/* Camera option */}
                            <button
                              type="button"
                              onClick={() => setShowHandDetectionCamera('right')}
                              className="bg-amber-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-amber-700 transition-colors"
                            >
                              <Camera className="h-4 w-4 inline mr-2" />
                              Take Photo
                            </button>
                            
                            {/* File upload option */}
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0], 'right')}
                              className="hidden"
                              id="right-palm"
                            />
                            <label htmlFor="right-palm" className="cursor-pointer block">
                              <div className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200">
                                📁 Choose from Gallery
                              </div>
                            </label>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Palmistry Questions */}
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-6 border border-blue-200 dark:border-blue-800">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Step 3: Additional Information</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Have you had palm readings before?
                      </label>
                      <StyledSelect
                        value={palmistryData.palmistryQuestions.palmReading}
                        onChange={(e) => setPalmistryData(prev => ({
                          ...prev,
                          palmistryQuestions: { ...prev.palmistryQuestions, palmReading: e.target.value }
                        }))}
                      >
                        <StyledOption value="">Select an option</StyledOption>
                        <StyledOption value="never">Never had a reading</StyledOption>
                        <StyledOption value="once">Had one reading before</StyledOption>
                        <StyledOption value="multiple">Had multiple readings</StyledOption>
                        <StyledOption value="experienced">Very experienced with palmistry</StyledOption>
                      </StyledSelect>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        What relationship insights are you most curious about?
                      </label>
                      <textarea
                        value={palmistryData.palmistryQuestions.relationshipFocus}
                        onChange={(e) => setPalmistryData(prev => ({
                          ...prev,
                          palmistryQuestions: { ...prev.palmistryQuestions, relationshipFocus: e.target.value }
                        }))}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 dark:bg-gray-700 dark:text-white"
                        rows={3}
                        placeholder="e.g., compatibility with my partner, relationship timing, personality traits..."
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Additional notes or questions for the palmist
                      </label>
                      <textarea
                        value={palmistryData.notes}
                        onChange={(e) => setPalmistryData(prev => ({ ...prev, notes: e.target.value }))}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 dark:bg-gray-700 dark:text-white"
                        rows={3}
                        placeholder="Any specific questions about your palms or additional context..."
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-between">
                  <button
                    onClick={prevStep}
                    className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Previous
                  </button>
                  <button
                    onClick={handlePalmistrySubmit}
                    disabled={!palmistryData.dominantHand || (!palmistryData.leftPalmImage && !palmistryData.rightPalmImage) || isLoading}
                    className="bg-amber-600 hover:bg-amber-700 disabled:bg-gray-400 text-white px-8 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2"
                  >
                    {isLoading ? (
                      <>
                        <Loader className="h-4 w-4 animate-spin" />
                        Saving Palmistry Data...
                      </>
                    ) : (
                      <>
                        Save & Continue
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Enhanced Astrology Collection */}
            {currentStep === 2 && consents.allow_astrology && (
              <div className="space-y-8">
                <div className="text-center mb-8">
                  <Star className="h-16 w-16 text-purple-600 mx-auto mb-4" />
                  <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
                    Vedic Astrology Analysis
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                    Provide precise birth details for comprehensive compatibility analysis and relationship timing insights
                  </p>
                </div>

                {/* Birth Data Collection */}
                <div className="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-6 border border-purple-200 dark:border-purple-800">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Birth Information</h3>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Birth Date *
                      </label>
                      <BirthDatePicker
                        value={astrologyData.birthDate}
                        onChange={(value) => setAstrologyData(prev => ({ ...prev, birthDate: value }))}
                        placeholder="Select your birth date"
                        required
                      />
                      {astrologyData.birthDate && (
                        <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                          ✓ Using existing birth date from your profile
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Birth Time * (as precise as possible)
                      </label>
                      <input
                        type="time"
                        value={astrologyData.birthTime}
                        onChange={(e) => setAstrologyData(prev => ({ ...prev, birthTime: e.target.value }))}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white"
                        required
                      />
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        Check your birth certificate for accuracy. Time affects rising sign and house positions.
                      </p>
                    </div>
                  </div>

                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Birth Place * (City, State/Province, Country)
                    </label>
                    <input
                      type="text"
                      value={astrologyData.birthPlace}
                      onChange={(e) => setAstrologyData(prev => ({ ...prev, birthPlace: e.target.value }))}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white"
                      placeholder="e.g., Sydney, NSW, Australia"
                      required
                    />
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="birth-accuracy"
                      checked={astrologyData.birthCertificateAccuracy}
                      onChange={(e) => setAstrologyData(prev => ({ ...prev, birthCertificateAccuracy: e.target.checked }))}
                      className="w-4 h-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                    />
                    <label htmlFor="birth-accuracy" className="text-sm text-gray-700 dark:text-gray-300">
                      I have verified this information from my birth certificate
                    </label>
                  </div>
                </div>

                {/* Astrology Questions */}
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-6 border border-blue-200 dark:border-blue-800">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Additional Context</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Experience with astrology
                      </label>
                      <select
                        value={astrologyData.astrologyQuestions.previousReadings}
                        onChange={(e) => setAstrologyData(prev => ({
                          ...prev,
                          astrologyQuestions: { ...prev.astrologyQuestions, previousReadings: e.target.value }
                        }))}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                      >
                        <option value="">Select your experience level</option>
                        <option value="beginner">Complete beginner</option>
                        <option value="some">Some knowledge</option>
                        <option value="experienced">Quite experienced</option>
                        <option value="expert">Very knowledgeable</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        What aspects of astrology interest you most?
                      </label>
                      <textarea
                        value={astrologyData.astrologyQuestions.specificInterests}
                        onChange={(e) => setAstrologyData(prev => ({
                          ...prev,
                          astrologyQuestions: { ...prev.astrologyQuestions, specificInterests: e.target.value }
                        }))}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                        rows={3}
                        placeholder="e.g., compatibility analysis, relationship timing, personality insights..."
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4 border border-purple-200 dark:border-purple-800">
                  <div className="flex items-center gap-2 mb-2">
                    <Shield className="h-4 w-4 text-purple-600" />
                    <span className="text-sm font-medium text-purple-900 dark:text-purple-300">Privacy Guarantee</span>
                  </div>
                  <p className="text-xs text-purple-800 dark:text-purple-200">
                    Your birth information is used solely for astrological calculations and is stored securely. 
                    This data is never shared without your explicit consent.
                  </p>
                </div>

                <div className="flex justify-between">
                  <button
                    onClick={prevStep}
                    className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Previous
                  </button>
                  <button
                    onClick={handleAstrologySubmit}
                    disabled={!astrologyData.birthDate || !astrologyData.birthTime || !astrologyData.birthPlace || isLoading}
                    className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 text-white px-8 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2"
                  >
                    {isLoading ? (
                      <>
                        <Loader className="h-4 w-4 animate-spin" />
                        Saving Astrology Data...
                      </>
                    ) : (
                      <>
                        Save & Continue
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Enhanced Numerology Collection */}
            {currentStep === 3 && consents.allow_numerology && (
              <div className="space-y-8">
                <div className="text-center mb-8">
                  <Hash className="h-16 w-16 text-blue-600 mx-auto mb-4" />
                  <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
                    Comprehensive Numerology Analysis
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                    Your birth date and name reveal powerful insights about your life purpose, 
                    communication style, and relationship compatibility patterns
                  </p>
                </div>

                {/* Name and Date Collection */}
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-6 border border-blue-200 dark:border-blue-800">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Essential Information</h3>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Full Birth Name * (as on birth certificate)
                      </label>
                      <input
                        type="text"
                        value={numerologyData.fullBirthName}
                        onChange={(e) => setNumerologyData(prev => ({ ...prev, fullBirthName: e.target.value }))}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                        placeholder="Your complete birth name"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Birth Date *
                      </label>
                      <BirthDatePicker
                        value={numerologyData.birthDate}
                        onChange={(value) => setNumerologyData(prev => ({ ...prev, birthDate: value }))}
                        placeholder="Select your birth date"
                        required
                      />
                      {numerologyData.birthDate && (
                        <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                          ✓ Using existing birth date from your profile
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6 mt-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Current Name (if different from birth name)
                      </label>
                      <input
                        type="text"
                        value={numerologyData.currentName}
                        onChange={(e) => setNumerologyData(prev => ({ ...prev, currentName: e.target.value }))}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                        placeholder="Name you currently use"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Preferred nickname/short name
                      </label>
                      <input
                        type="text"
                        value={numerologyData.nicknameUsed}
                        onChange={(e) => setNumerologyData(prev => ({ ...prev, nicknameUsed: e.target.value }))}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                        placeholder="Nickname used by friends/family"
                      />
                    </div>
                  </div>
                </div>

                {/* Live Number Calculation */}
                {numerologyData.fullBirthName && numerologyData.birthDate && (
                  <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl p-6 border border-blue-200 dark:border-blue-800">
                    <h3 className="font-semibold text-blue-900 dark:text-blue-300 mb-4">Your Core Numbers Preview</h3>
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-center">
                      <div className="bg-white dark:bg-gray-800 rounded-lg p-3">
                        <div className="text-2xl font-bold text-blue-600">{calculateLifePath(numerologyData.birthDate)}</div>
                        <div className="text-xs text-gray-600 dark:text-gray-400">Life Path</div>
                      </div>
                      <div className="bg-white dark:bg-gray-800 rounded-lg p-3">
                        <div className="text-2xl font-bold text-purple-600">{calculateExpression(numerologyData.fullBirthName)}</div>
                        <div className="text-xs text-gray-600 dark:text-gray-400">Expression</div>
                      </div>
                      <div className="bg-white dark:bg-gray-800 rounded-lg p-3">
                        <div className="text-2xl font-bold text-rose-600">{calculateSoulUrge(numerologyData.fullBirthName)}</div>
                        <div className="text-xs text-gray-600 dark:text-gray-400">Soul Urge</div>
                      </div>
                      <div className="bg-white dark:bg-gray-800 rounded-lg p-3">
                        <div className="text-2xl font-bold text-green-600">{calculatePersonality(numerologyData.fullBirthName)}</div>
                        <div className="text-xs text-gray-600 dark:text-gray-400">Personality</div>
                      </div>
                      <div className="bg-white dark:bg-gray-800 rounded-lg p-3">
                        <div className="text-2xl font-bold text-amber-600">
                          {calculateMaturity(calculateLifePath(numerologyData.birthDate), calculateExpression(numerologyData.fullBirthName))}
                        </div>
                        <div className="text-xs text-gray-600 dark:text-gray-400">Maturity</div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Numerology Questions */}
                <div className="bg-teal-50 dark:bg-teal-900/20 rounded-xl p-6 border border-teal-200 dark:border-teal-800">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Context Questions</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Have you changed your name significantly since birth?
                      </label>
                      <textarea
                        value={numerologyData.numerologyQuestions.nameChanges}
                        onChange={(e) => setNumerologyData(prev => ({
                          ...prev,
                          numerologyQuestions: { ...prev.numerologyQuestions, nameChanges: e.target.value }
                        }))}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white"
                        rows={2}
                        placeholder="e.g., marriage, legal name change, preferred name..."
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Do any numbers have special significance in your life?
                      </label>
                      <textarea
                        value={numerologyData.numerologyQuestions.significantNumbers}
                        onChange={(e) => setNumerologyData(prev => ({
                          ...prev,
                          numerologyQuestions: { ...prev.numerologyQuestions, significantNumbers: e.target.value }
                        }))}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white"
                        rows={2}
                        placeholder="e.g., lucky numbers, meaningful dates, recurring numbers..."
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-between">
                  <button
                    onClick={prevStep}
                    className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Previous
                  </button>
                  <button
                    onClick={handleNumerologySubmit}
                    disabled={!numerologyData.fullBirthName || !numerologyData.birthDate || isLoading}
                    className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-8 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2"
                  >
                    {isLoading ? (
                      <>
                        <Loader className="h-4 w-4 animate-spin" />
                        Calculating Numbers...
                      </>
                    ) : (
                      <>
                        Save & Continue
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Enhanced Handwriting Collection */}
            {currentStep === 4 && consents.allow_handwriting && (
              <div className="space-y-8">
                <div className="text-center mb-8">
                  <PenTool className="h-16 w-16 text-indigo-600 mx-auto mb-4" />
                  <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
                    Handwriting Analysis (Graphology)
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                    Your handwriting reveals personality traits, communication patterns, and emotional characteristics 
                    that provide deep insights into your relationship style
                  </p>
                </div>

                {/* Writing Details */}
                <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-xl p-6 border border-indigo-200 dark:border-indigo-800">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Writing Information</h3>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Preferred Writing Hand *
                      </label>
                      <select
                        value={handwritingData.writingDetails.preferredHand}
                        onChange={(e) => setHandwritingData(prev => ({
                          ...prev,
                          writingDetails: { ...prev.writingDetails, preferredHand: e.target.value }
                        }))}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                        required
                      >
                        <option value="">Select your writing hand</option>
                        <option value="right">Right hand</option>
                        <option value="left">Left hand</option>
                        <option value="ambidextrous">Both hands equally</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Writing Style Preference
                      </label>
                      <select
                        value={handwritingData.writingDetails.writingStyle}
                        onChange={(e) => setHandwritingData(prev => ({
                          ...prev,
                          writingDetails: { ...prev.writingDetails, writingStyle: e.target.value }
                        }))}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                      >
                        <option value="">Select style</option>
                        <option value="cursive">Primarily cursive</option>
                        <option value="print">Primarily print</option>
                        <option value="mixed">Mix of both</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Writing Samples */}
                <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-6">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Writing Samples</h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm mb-6">
                    Please write in your natural handwriting style. Don't worry about perfect handwriting - 
                    we're analysing your natural patterns and personality traits.
                  </p>
                  
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Sample 1: Emotional Expression *
                      </label>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                        Write about: "Describe a moment when you felt truly connected to someone you love."
                      </p>
                      <textarea
                        value={handwritingData.samples.emotional}
                        onChange={(e) => setHandwritingData(prev => ({
                          ...prev,
                          samples: { ...prev.samples, emotional: e.target.value }
                        }))}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                        rows={4}
                        placeholder="Write naturally about a moment of deep connection..."
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Sample 2: Conflict Style *
                      </label>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                        Write about: "How do you typically handle disagreements in relationships?"
                      </p>
                      <textarea
                        value={handwritingData.samples.conflict}
                        onChange={(e) => setHandwritingData(prev => ({
                          ...prev,
                          samples: { ...prev.samples, conflict: e.target.value }
                        }))}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                        rows={4}
                        placeholder="Describe your natural approach to handling relationship conflicts..."
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Sample 3: Future Vision *
                      </label>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                        Write about: "What does your ideal relationship and future look like?"
                      </p>
                      <textarea
                        value={handwritingData.samples.future}
                        onChange={(e) => setHandwritingData(prev => ({
                          ...prev,
                          samples: { ...prev.samples, future: e.target.value }
                        }))}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                        rows={4}
                        placeholder="Write about your dreams and hopes for love and relationships..."
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Sample 4: Daily Communication
                      </label>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                        Write about: "How do you prefer to communicate in daily life?"
                      </p>
                      <textarea
                        value={handwritingData.samples.daily}
                        onChange={(e) => setHandwritingData(prev => ({
                          ...prev,
                          samples: { ...prev.samples, daily: e.target.value }
                        }))}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                        rows={3}
                        placeholder="Describe your communication preferences and style..."
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Sample 5: Your Signature
                      </label>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                        Type your full name as you would sign it (this helps with signature analysis)
                      </p>
                      <input
                        type="text"
                        value={handwritingData.samples.signature}
                        onChange={(e) => setHandwritingData(prev => ({
                          ...prev,
                          samples: { ...prev.samples, signature: e.target.value }
                        }))}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                        placeholder="Type your signature style..."
                      />
                    </div>
                  </div>
                </div>

                {/* Handwriting Analysis Questions */}
                <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-6 border border-green-200 dark:border-green-800">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Analysis Context</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        How does your handwriting change when you're stressed or emotional?
                      </label>
                      <textarea
                        value={handwritingData.handwritingQuestions.stressWriting}
                        onChange={(e) => setHandwritingData(prev => ({
                          ...prev,
                          handwritingQuestions: { ...prev.handwritingQuestions, stressWriting: e.target.value }
                        }))}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 dark:bg-gray-700 dark:text-white"
                        rows={2}
                        placeholder="e.g., becomes messier, more pressure, different slant..."
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        What would you like to understand about your communication style?
                      </label>
                      <textarea
                        value={handwritingData.handwritingQuestions.communicationStyle}
                        onChange={(e) => setHandwritingData(prev => ({
                          ...prev,
                          handwritingQuestions: { ...prev.handwritingQuestions, communicationStyle: e.target.value }
                        }))}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 dark:bg-gray-700 dark:text-white"
                        rows={2}
                        placeholder="e.g., how I express emotions, conflict resolution style..."
                      />
                    </div>
                  </div>
                </div>

                {/* Optional uploads for handwriting image and face photo */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="border rounded-xl p-4">
                    <h4 className="font-medium text-gray-900 dark:text-white mb-2">Upload Handwriting Image (optional)</h4>
                    {handwritingData.handwritingImagePreview ? (
                      <img src={handwritingData.handwritingImagePreview} alt="Handwriting preview" className="w-full h-40 object-cover rounded-lg mb-3" />
                    ) : null}
                    <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                      <Upload className="h-4 w-4" />
                      <span>Select Image</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleAdditionalImageUpload(f, 'handwriting');
                        }}
                      />
                    </label>
                  </div>
                  <div className="border rounded-xl p-4">
                    <h4 className="font-medium text-gray-900 dark:text-white mb-2">Upload Face Photo (optional)</h4>
                    {handwritingData.faceImagePreview ? (
                      <div className="space-y-3">
                        <img src={handwritingData.faceImagePreview} alt="Face preview" className="w-full h-40 object-cover rounded-lg" />
                        <button
                          type="button"
                          onClick={() => {
                            const input = document.createElement('input');
                            input.type = 'file';
                            input.accept = 'image/*';
                            input.onchange = (e) => {
                              const f = (e.target as HTMLInputElement).files?.[0];
                              if (f) handleAdditionalImageUpload(f, 'face');
                            };
                            input.click();
                          }}
                          className="text-sm text-teal-600 hover:text-teal-700"
                        >
                          Change Photo
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <Camera className="h-8 w-8 text-gray-400 mx-auto mb-2" />

                        {/* Camera option */}
                        <button
                          type="button"
                          onClick={() => setShowFaceCamera(true)}
                          className="bg-teal-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-teal-700 transition-colors w-full mb-2"
                        >
                          <Camera className="h-4 w-4 inline mr-2" />
                          Take Photo
                        </button>

                        {/* File upload option */}
                        <input
                          type="file"
                          accept="image/*"
                          id="face-photo"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleAdditionalImageUpload(f, 'face');
                          }}
                        />
                        <label htmlFor="face-photo" className="cursor-pointer block">
                          <div className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 text-center">
                            📁 Choose from Gallery
                          </div>
                        </label>
                      </div>
                    )}
                  </div>
                </div>

                {/* Enhanced Handwriting Questions */}
                <div className="bg-teal-50 dark:bg-teal-900/20 rounded-xl p-6 border border-teal-200 dark:border-teal-800">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Detailed Analysis Preferences</h3>
                  
                  {/* Enhanced Handwriting Questions */}
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        How does your handwriting change with your emotions?
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        {[
                          'Gets messier when stressed',
                          'Becomes smaller when anxious',
                          'Pressure increases when angry',
                          'Speed changes with excitement',
                          'Spacing changes with mood',
                          'No noticeable changes'
                        ].map((pattern) => (
                          <label key={pattern} className="flex items-center">
                            <input
                              type="checkbox"
                              checked={handwritingData.emotionalPatterns?.includes(pattern) || false}
                              onChange={(e) => {
                                const patterns = handwritingData.emotionalPatterns || [];
                                if (e.target.checked) {
                                  setHandwritingData(prev => ({
                                    ...prev,
                                    emotionalPatterns: [...patterns, pattern]
                                  }));
                                } else {
                                  setHandwritingData(prev => ({
                                    ...prev,
                                    emotionalPatterns: patterns.filter(p => p !== pattern)
                                  }));
                                }
                              }}
                              className="mr-2 rounded"
                            />
                            <span className="text-sm text-gray-700 dark:text-gray-300">{pattern}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        How do you typically handle relationship conflicts in writing (texts, emails)?
                      </label>
                      <select
                        value={handwritingData.conflictWritingStyle || ''}
                        onChange={(e) => setHandwritingData(prev => ({ ...prev, conflictWritingStyle: e.target.value }))}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white"
                      >
                        <option value="">Select your style</option>
                        <option value="direct">Direct and to the point</option>
                        <option value="diplomatic">Careful and diplomatic</option>
                        <option value="emotional">Express emotions freely</option>
                        <option value="avoidant">Prefer to avoid written conflict</option>
                        <option value="detailed">Write long, detailed explanations</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        What relationship patterns would you like handwriting analysis to reveal?
                      </label>
                      <textarea
                        value={handwritingData.analysisGoals || ''}
                        onChange={(e) => setHandwritingData(prev => ({ ...prev, analysisGoals: e.target.value }))}
                        placeholder="e.g., My communication style, how I handle stress, compatibility with partner, emotional patterns..."
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 resize-none dark:bg-gray-700 dark:text-white"
                        rows={3}
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-lg p-4 border border-indigo-200 dark:border-indigo-800">
                  <div className="flex items-center gap-2 mb-2">
                    <PenTool className="h-4 w-4 text-indigo-600" />
                    <span className="text-sm font-medium text-indigo-900 dark:text-indigo-300">Handwriting Tips</span>
                  </div>
                  <ul className="text-xs text-indigo-800 dark:text-indigo-200 space-y-1">
                    <li>• Write naturally - don't try to make it perfect or neat</li>
                    <li>• Use your normal writing speed and pressure</li>
                    <li>• Write as you would in your personal journal</li>
                    <li>• The content AND your natural writing patterns reveal insights</li>
                    <li>• Certified graphologists will analyse letter formation, spacing, and pressure</li>
                  </ul>
                </div>

                <div className="flex justify-between">
                  <button
                    onClick={prevStep}
                    className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Previous
                  </button>
                  <button
                    onClick={handleHandwritingSubmit}
                    disabled={!handwritingData.samples.emotional || !handwritingData.samples.conflict || !handwritingData.samples.future || !handwritingData.writingDetails.preferredHand || isLoading}
                    className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white px-8 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2"
                  >
                    {isLoading ? (
                      <>
                        <Loader className="h-4 w-4 animate-spin" />
                        Saving Handwriting Analysis...
                      </>
                    ) : (
                      <>
                        Save & Continue to Assessment
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Voice Analysis Step */}
            {currentStep === 5 && enabledInsights.length > 1 && (
              <div className="space-y-8">
                <div className="text-center mb-8">
                  <Mic className="h-16 w-16 text-purple-600 mx-auto mb-4" />
                  <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
                    Voice Analysis for Spiritual Insights
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                    Complete your spiritual profile with voice analysis. Your voice patterns reveal unique insights 
                    about your communication style, emotional expression, and relationship compatibility.
                  </p>
                </div>

                {/* Current Context Display */}
                <div className="bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20 rounded-xl p-6 border border-purple-200 dark:border-purple-800">
                  <h3 className="font-semibold text-purple-900 dark:text-purple-300 mb-4">
                    Voice Analysis Context: {voiceAnalysisData.currentContext.charAt(0).toUpperCase() + voiceAnalysisData.currentContext.slice(1)}
                  </h3>
                  <p className="text-purple-800 dark:text-purple-200">
                    Share your thoughts about {voiceAnalysisData.currentContext} and how it relates to your relationships and personal growth.
                  </p>
                  
                  {/* Progress Indicator */}
                  <div className="mt-4">
                    <div className="flex justify-between text-sm text-purple-700 dark:text-purple-300 mb-2">
                      <span>Voice Analysis Progress</span>
                      <span>{voiceAnalysisData.completedAnalyses.size + 1} of {getEnabledInsights().length - 1}</span>
                    </div>
                    <div className="w-full bg-purple-200 dark:bg-purple-700 rounded-full h-2">
                      <div 
                        className="bg-purple-600 dark:bg-purple-400 h-2 rounded-full transition-all duration-300"
                        style={{ 
                          width: `${((voiceAnalysisData.completedAnalyses.size + 1) / (getEnabledInsights().length - 1)) * 100}%` 
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Voice Analysis Component */}
                <VoiceAnalysisCapture
                  onAnalysisComplete={handleVoiceAnalysisComplete}
                  spiritualContext={voiceAnalysisData.currentContext}
                />

                {/* Display Previous Analyses */}
                {Object.keys(voiceAnalysisData.analyses).length > 0 && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      Completed Voice Analyses
                    </h3>
                    {Object.entries(voiceAnalysisData.analyses).map(([context, analysis]) => (
                      <div key={context} className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                        <div className="bg-gray-50 dark:bg-gray-800 px-4 py-2 border-b border-gray-200 dark:border-gray-700">
                          <h4 className="font-medium text-gray-900 dark:text-white capitalize">
                            {context} Voice Analysis
                          </h4>
                        </div>
                        <div className="p-4">
                          <VoiceAnalysisDisplay 
                            analysis={analysis} 
                            spiritualContext={context}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Navigation */}
                <div className="flex flex-col sm:flex-row gap-4 justify-between">
                  <button
                    onClick={previousStep}
                    disabled={isLoading}
                    className="border-2 border-gray-300 hover:border-purple-600 text-gray-700 hover:text-purple-600 px-6 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2 justify-center"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Previous
                  </button>
                  
                  {voiceAnalysisData.completedAnalyses.size >= (getEnabledInsights().length - 1) && (
                    <button
                      onClick={() => navigate(`/couples-dashboard?couple=${coupleId}&label=${partnerLabel}`)}
                      disabled={isLoading}
                      className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 text-white px-8 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2 justify-center"
                    >
                      {isLoading ? (
                        <>
                          <Loader className="h-4 w-4 animate-spin" />
                          Completing Analysis...
                        </>
                      ) : (
                        <>
                          Complete Spiritual Profile
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* No spiritual insights enabled */}
            {enabledInsights.length === 0 && (
              <div className="text-center py-12">
                <Target className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No Spiritual Insights Selected</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  You can proceed directly to the relationship assessment, or go back to enable spiritual insights.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <button
                    onClick={() => navigate(`/consents?couple=${coupleId}&label=${partnerLabel}`)}
                    className="border-2 border-gray-300 hover:border-purple-600 text-gray-700 hover:text-purple-600 px-6 py-3 rounded-lg font-semibold transition-colors"
                  >
                    Enable Spiritual Insights
                  </button>
                  <button
                    onClick={() => navigate(`/assessment?couple=${coupleId}&label=${partnerLabel}`)}
                    className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
                  >
                    Continue to Assessment
                  </button>
                </div>
              </div>
            )}

            {/* Progress Summary */}
            {completedSteps.size > 0 && (
              <div className="mt-8 bg-gradient-to-r from-green-50 to-teal-50 dark:from-green-900/20 dark:to-teal-900/20 rounded-xl p-6 border border-green-200 dark:border-green-800">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4 text-center">
                  Spiritual Insights Progress
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 text-center">
                  {[
                    { step: 1, name: 'Palmistry', icon: Hand, enabled: consents.allow_palmistry },
                    { step: 2, name: 'Astrology', icon: Star, enabled: consents.allow_astrology },
                    { step: 3, name: 'Numerology', icon: Hash, enabled: consents.allow_numerology },
                    { step: 4, name: 'Handwriting', icon: PenTool, enabled: consents.allow_handwriting },
                    { step: 5, name: 'Voice Analysis', icon: Mic, enabled: enabledInsights.length > 1 }
                  ].map((insight) => {
                    const IconComponent = insight.icon;
                    const isCompleted = completedSteps.has(insight.step);
                    const isActive = currentStep === insight.step;
                    
                    if (!insight.enabled) return null;
                    
                    return (
                      <div key={insight.step} className="flex flex-col items-center">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 ${
                          isCompleted ? 'bg-green-600 text-white' :
                          isActive ? 'bg-teal-600 text-white' :
                          'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
                        }`}>
                          {isCompleted ? (
                            <CheckCircle className="h-6 w-6" />
                          ) : (
                            <IconComponent className="h-6 w-6" />
                          )}
                        </div>
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          {insight.name}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Hand Detection Camera Modal */}
      {showHandDetectionCamera && (
        <HandDetectionCamera
          hand={showHandDetectionCamera}
          onCapture={handleHandDetectionCapture}
          onCancel={handleHandDetectionCancel}
        />
      )}

      {/* Face Camera Modal */}
      {showFaceCamera && (
        <FaceCamera
          onCapture={handleFaceCameraCapture}
          onCancel={handleFaceCameraCancel}
        />
      )}

      {/* Acharya Spiritual Advisor Chat Widget */}
      <AcharyaChatWidget
        position="bottom-right"
        theme="traditional"
      />
    </div>
  );
};

export default SpiritualDataCollection;
