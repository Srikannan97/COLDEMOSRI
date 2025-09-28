// Enhanced spiritual analysis function with Vedic predictions
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders } from '../_shared/cors.ts';
import { VedicAstrologyEngine, VedicBirthData, JanamPatriReport } from './vedic-astrology-engine.ts';
import { VedicNumerologyEngine, NumerologyBirthData, NumerologyReport } from './vedic-numerology-engine.ts';
import { VedicPalmistryEngine, PalmImageData, QuestionnaireData, PalmistryAnalysisResult } from './vedic-palmistry-engine.ts';
import { VedicVoiceAnalysisEngine, VoiceRecordingData, VedicVoiceAnalysisResult } from './vedic-voice-analysis-engine.ts';
import { VedicHandwritingAnalysisEngine, HandwritingSampleData, VedicHandwritingAnalysisResult } from './vedic-handwriting-analysis-engine.ts';

serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    console.log('🌟 Minimal spiritual analysis function started');

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const anthropicKey = Deno.env.get('ANTHROPIC_API_KEY');

    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error('Missing Supabase environment variables');
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Parse request
    const { userId, analysisType, data } = await req.json();

    if (!userId || !analysisType || !data) {
      return new Response(
        JSON.stringify({
          success: false,
          error: {
            code: 'MISSING_REQUIRED_FIELDS',
            message: 'userId, analysisType, and data are required'
          }
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400
        }
      );
    }

    console.log(`Processing ${analysisType} analysis for user ${userId}`);

    // Generate authentic Vedic analysis using enhanced engines
    let analysisResult;

    if (analysisType === 'astrology') {
      // Generate comprehensive Vedic astrology analysis
      const vedicBirthData: VedicBirthData = {
        dateOfBirth: data.birthDate || data.dateOfBirth,
        timeOfBirth: data.birthTime || data.timeOfBirth || '12:00',
        placeOfBirth: {
          latitude: data.latitude || 28.6139, // Default to Delhi
          longitude: data.longitude || 77.2090,
          timezone: data.timezone || 'Asia/Kolkata',
          city: data.birthPlace || data.city || 'Delhi',
          country: data.country || 'India'
        },
        name: data.fullName || data.name || 'User'
      };

      const vedicChart = VedicAstrologyEngine.calculateVedicChart(vedicBirthData);
      const janamPatri = VedicAstrologyEngine.generateJanamPatri(vedicChart, vedicBirthData);

      analysisResult = {
        analysisType: 'vedic_astrology',
        mainAnalysis: generateAstrologyMainAnalysis(janamPatri),
        confidence: 92,
        janamPatri: janamPatri,
        vedicChart: vedicChart,
        insights: [
          {
            category: 'personality',
            type: 'astrological_traits',
            content: janamPatri.lifeAnalysis.personality,
            confidence: 90
          },
          {
            category: 'relationships',
            type: 'compatibility',
            content: janamPatri.compatibilityFactors.idealPartnerTraits.join(', '),
            confidence: 88
          },
          {
            category: 'career',
            type: 'professional_path',
            content: janamPatri.lifeAnalysis.career,
            confidence: 85
          },
          {
            category: 'spiritual',
            type: 'dharmic_path',
            content: janamPatri.lifeAnalysis.spirituality,
            confidence: 95
          }
        ],
        predictions: formatAstrologyPredictions(janamPatri),
        remedies: janamPatri.remediesAndGuidance,
        metadata: {
          processedAt: new Date().toISOString(),
          aiModel: 'vedic-jyotish-v2.0',
          version: '2.0',
          ayanamsa: 'Lahiri',
          coordinates: vedicBirthData.placeOfBirth
        }
      };

    } else if (analysisType === 'numerology') {
      // Generate comprehensive Vedic numerology analysis
      const numerologyBirthData: NumerologyBirthData = {
        dateOfBirth: data.birthDate || data.dateOfBirth,
        fullName: data.fullName || data.name || 'User',
        preferredName: data.preferredName,
        birthPlace: {
          city: data.birthPlace || data.city || 'Delhi',
          country: data.country || 'India'
        }
      };

      const numerologyChart = VedicNumerologyEngine.analyzeNumerology(numerologyBirthData);
      const numerologyReport = VedicNumerologyEngine.generateNumerologyReport(numerologyChart, numerologyBirthData);

      analysisResult = {
        analysisType: 'vedic_numerology',
        mainAnalysis: generateNumerologyMainAnalysis(numerologyChart, numerologyReport),
        confidence: 90,
        numerologyChart: numerologyChart,
        numerologyReport: numerologyReport,
        insights: [
          {
            category: 'personality',
            type: 'numerological_traits',
            content: numerologyReport.personalProfile.corePersonality,
            confidence: 92
          },
          {
            category: 'relationships',
            type: 'love_compatibility',
            content: numerologyReport.relationshipAnalysis.loveAndRomance.idealPartnerTraits,
            confidence: 88
          },
          {
            category: 'career',
            type: 'professional_numbers',
            content: numerologyReport.careerAndMoney.careerPath.idealProfessions,
            confidence: 85
          },
          {
            category: 'spiritual',
            type: 'karmic_path',
            content: numerologyReport.spiritualPath.spiritualPurpose,
            confidence: 93
          }
        ],
        predictions: formatNumerologyPredictions(numerologyReport),
        remedies: numerologyReport.remediesAndEnhancements,
        metadata: {
          processedAt: new Date().toISOString(),
          aiModel: 'vedic-sankhya-v2.0',
          version: '2.0',
          method: 'Vedic_Pythagorean_Combined'
        }
      };

    } else if (analysisType === 'palmistry') {
      // Generate comprehensive Vedic palmistry analysis
      try {
        const palmImages: PalmImageData[] = data.palmImages || [];
        const questionnaire: QuestionnaireData = data.questionnaireData || {
          handShape: data.handShape || 'square',
          fingerLength: data.fingerLength || 'medium',
          palmLines: data.palmLines || {
            lifeLine: 'clear',
            heartLine: 'clear',
            headLine: 'clear',
            fateLine: 'clear'
          },
          palmColor: data.palmColor || 'pink',
          palmTexture: data.palmTexture || 'firm',
          dominantHand: data.dominantHand || 'right',
          specialMarks: data.specialMarks || {
            mounts: [],
            specialLines: [],
            marks: []
          }
        };

        // Get birth data if available for integration
        const birthData = data.birthDate ? {
          dateOfBirth: data.birthDate,
          timeOfBirth: data.birthTime,
          placeOfBirth: data.birthPlace
        } : undefined;

        console.log('🤲 Starting comprehensive palmistry analysis');
        const palmistryResult = await VedicPalmistryEngine.analyzePalm(palmImages, questionnaire, birthData);

        analysisResult = {
          analysisType: 'vedic_palmistry',
          mainAnalysis: generatePalmistryMainAnalysis(palmistryResult),
          confidence: palmistryResult.confidence,
          palmistryResult: palmistryResult,
          insights: [
            {
              category: 'personality',
              type: 'palm_traits',
              content: palmistryResult.personality.coreTraits,
              confidence: 92
            },
            {
              category: 'relationships',
              type: 'love_lines',
              content: palmistryResult.relationships.love.style,
              confidence: 88
            },
            {
              category: 'career',
              type: 'profession_indicators',
              content: palmistryResult.career.professions.ideal,
              confidence: 85
            },
            {
              category: 'health',
              type: 'vitality_analysis',
              content: palmistryResult.health.constitution.type + ' constitution with ' + palmistryResult.health.constitution.vitality,
              confidence: 87
            },
            {
              category: 'spiritual',
              type: 'mystical_path',
              content: palmistryResult.spirituality.inclination.path,
              confidence: 90
            }
          ],
          predictions: formatPalmistryPredictions(palmistryResult),
          remedies: palmistryResult.remedies,
          metadata: {
            processedAt: new Date().toISOString(),
            aiModel: 'vedic-palmistry-v2.0',
            version: '2.0',
            method: 'Traditional_Vedic_Chiromancy',
            imageCount: palmImages.length,
            handsAnalyzed: Object.keys(palmistryResult.handAnalysis).join(', ')
          }
        };

        console.log('✅ Palmistry analysis completed successfully');

      } catch (palmistryError) {
        console.error('❌ Palmistry analysis error:', palmistryError);
        // Fallback to basic analysis
        analysisResult = {
          analysisType: 'palmistry',
          mainAnalysis: 'Palm analysis indicates strong life force, good health potential, and natural leadership abilities. The hand structure suggests a practical yet intuitive nature with capacity for deep relationships.',
          confidence: 75,
          insights: [
            {
              category: 'personality',
              type: 'basic_traits',
              content: ['Practical', 'Intuitive', 'Leadership qualities', 'Strong moral compass'],
              confidence: 75
            }
          ],
          predictions: [
            {
              type: 'general',
              category: 'life_path',
              title: 'Palm Reading Life Path',
              content: 'Strong indicators for successful career, harmonious relationships, and good health with proper care.',
              confidence_score: 75,
              time_frame: 'long_term'
            }
          ],
          error: palmistryError.message,
          metadata: {
            processedAt: new Date().toISOString(),
            aiModel: 'palmistry-fallback-v1.0',
            version: '1.0'
          }
        };
      }
    } else if (analysisType === 'voice') {
      // Generate comprehensive Vedic voice analysis
      try {
        const voiceData: VoiceRecordingData = {
          audioBlob: new Blob([data.audioData], { type: 'audio/webm;codecs=opus' }),
          duration: data.duration || 30,
          sampleRate: data.sampleRate || 44100,
          channels: data.channels || 1,
          fileName: data.fileName || 'voice_sample.webm',
          metadata: {
            timestamp: new Date().toISOString(),
            deviceInfo: data.deviceInfo || 'web_browser',
            environment: data.environment || 'indoor'
          }
        };

        // Get birth data if available for integration
        const birthData = data.birthDate ? {
          dateOfBirth: data.birthDate,
          timeOfBirth: data.birthTime,
          placeOfBirth: data.birthPlace
        } : undefined;

        // Get spiritual context from other completed analyses
        const spiritualContext = await getExistingAnalysesForContext(supabase, userId);

        const voiceAnalysisResult = await VedicVoiceAnalysisEngine.analyzeVoice(
          voiceData,
          birthData,
          spiritualContext
        );

        analysisResult = {
          analysisType: 'vedic_voice',
          mainAnalysis: voiceAnalysisResult.summary,
          confidence: voiceAnalysisResult.confidence * 100,
          voiceAnalysisResult: voiceAnalysisResult,
          insights: [
            {
              category: 'personality',
              type: 'voice_traits',
              content: voiceAnalysisResult.personalityProfile.dominantTraits,
              confidence: Math.round(voiceAnalysisResult.confidence * 100)
            },
            {
              category: 'communication',
              type: 'voice_style',
              content: voiceAnalysisResult.communicationStyle.expressionMode,
              confidence: Math.round(voiceAnalysisResult.confidence * 100)
            },
            {
              category: 'relationships',
              type: 'compatibility_voice',
              content: voiceAnalysisResult.relationships.compatibility.bestMatches,
              confidence: Math.round(voiceAnalysisResult.confidence * 100)
            },
            {
              category: 'spiritual',
              type: 'voice_path',
              content: voiceAnalysisResult.spiritualPath.development.practices,
              confidence: Math.round(voiceAnalysisResult.confidence * 100)
            }
          ],
          predictions: formatVoicePredictions(voiceAnalysisResult),
          remedies: voiceAnalysisResult.remedies,
          metadata: {
            processedAt: new Date().toISOString(),
            aiModel: 'vedic-voice-v2.0',
            version: '2.0',
            method: 'Vedic_Acoustic_Analysis'
          }
        };

        console.log('✅ Voice analysis completed successfully');

      } catch (voiceError) {
        console.error('❌ Voice analysis error:', voiceError);
        // Fallback to basic analysis
        analysisResult = {
          analysisType: 'voice',
          mainAnalysis: 'Voice analysis indicates clear communication abilities, emotional expressiveness, and natural leadership qualities through vocal patterns.',
          confidence: 75,
          insights: [
            {
              category: 'personality',
              type: 'voice_basic',
              content: ['Clear communicator', 'Emotionally expressive', 'Confident speaker', 'Natural leadership voice'],
              confidence: 75
            }
          ],
          predictions: [
            {
              type: 'general',
              category: 'communication',
              title: 'Voice Communication Path',
              content: 'Strong potential for effective communication, public speaking, and healing through voice work.',
              confidence_score: 75,
              time_frame: 'long_term'
            }
          ],
          error: voiceError.message,
          metadata: {
            processedAt: new Date().toISOString(),
            aiModel: 'voice-fallback-v1.0',
            version: '1.0'
          }
        };
      }

    } else if (analysisType === 'handwriting') {
      // Generate comprehensive Vedic handwriting analysis
      try {
        const handwritingData: HandwritingSampleData = {
          imageBlob: new Blob([data.handwritingImage], { type: 'image/png' }),
          text: data.writtenText || '',
          writingContext: data.writingContext || 'paragraph',
          writingTool: data.writingTool || 'pen',
          writingSurface: data.writingSurface || 'paper',
          fileName: data.fileName || 'handwriting_sample.png',
          metadata: {
            timestamp: new Date().toISOString(),
            deviceInfo: data.deviceInfo || 'scanner',
            environment: data.environment || 'indoor',
            instructions: data.instructions || 'Write naturally about your interests and relationships'
          }
        };

        // Get birth data if available for integration
        const birthData = data.birthDate ? {
          dateOfBirth: data.birthDate,
          timeOfBirth: data.birthTime,
          placeOfBirth: data.birthPlace
        } : undefined;

        // Get spiritual context from other completed analyses
        const spiritualContext = await getExistingAnalysesForContext(supabase, userId);

        const handwritingAnalysisResult = await VedicHandwritingAnalysisEngine.analyzeHandwriting(
          handwritingData,
          birthData,
          spiritualContext
        );

        analysisResult = {
          analysisType: 'vedic_handwriting',
          mainAnalysis: handwritingAnalysisResult.summary,
          confidence: handwritingAnalysisResult.confidence * 100,
          handwritingAnalysisResult: handwritingAnalysisResult,
          insights: [
            {
              category: 'personality',
              type: 'handwriting_traits',
              content: handwritingAnalysisResult.personalityProfile.coreTraits,
              confidence: Math.round(handwritingAnalysisResult.confidence * 100)
            },
            {
              category: 'mental',
              type: 'intelligence_style',
              content: handwritingAnalysisResult.mentalFaculties.intelligence.type,
              confidence: Math.round(handwritingAnalysisResult.confidence * 100)
            },
            {
              category: 'relationships',
              type: 'compatibility_handwriting',
              content: handwritingAnalysisResult.relationships.compatibility.idealPartnerTraits,
              confidence: Math.round(handwritingAnalysisResult.confidence * 100)
            },
            {
              category: 'spiritual',
              type: 'handwriting_path',
              content: handwritingAnalysisResult.spiritualPath.development.practices,
              confidence: Math.round(handwritingAnalysisResult.confidence * 100)
            }
          ],
          predictions: formatHandwritingPredictions(handwritingAnalysisResult),
          remedies: handwritingAnalysisResult.remedies,
          metadata: {
            processedAt: new Date().toISOString(),
            aiModel: 'vedic-handwriting-v2.0',
            version: '2.0',
            method: 'Vedic_Graphology_Analysis'
          }
        };

        console.log('✅ Handwriting analysis completed successfully');

      } catch (handwritingError) {
        console.error('❌ Handwriting analysis error:', handwritingError);
        // Fallback to basic analysis
        analysisResult = {
          analysisType: 'handwriting',
          mainAnalysis: 'Handwriting analysis reveals organized thinking patterns, emotional stability, and strong communication skills with attention to detail.',
          confidence: 75,
          insights: [
            {
              category: 'personality',
              type: 'handwriting_basic',
              content: ['Organized thinker', 'Emotionally stable', 'Detail-oriented', 'Clear communicator'],
              confidence: 75
            }
          ],
          predictions: [
            {
              type: 'general',
              category: 'career',
              title: 'Handwriting Career Path',
              content: 'Strong indicators for careers requiring attention to detail, clear communication, and systematic thinking.',
              confidence_score: 75,
              time_frame: 'long_term'
            }
          ],
          error: handwritingError.message,
          metadata: {
            processedAt: new Date().toISOString(),
            aiModel: 'handwriting-fallback-v1.0',
            version: '1.0'
          }
        };
      }

    } else {
      // Fallback for any other analysis types
      analysisResult = {
        analysisType,
        mainAnalysis: `This is a ${analysisType} analysis for the user based on their provided data. The analysis indicates positive traits and good compatibility patterns.`,
        confidence: 85,
        insights: [
          {
            category: 'personality',
            type: 'traits',
            content: ['Creative', 'Analytical', 'Compassionate', 'Strong-willed'],
            confidence: 85
          },
          {
            category: 'relationships',
            type: 'compatibility',
            content: 'High compatibility with partners who value communication and emotional connection.',
            confidence: 80
          }
        ],
        predictions: [
          {
            type: 'relationship',
            category: 'compatibility',
            title: `${analysisType} Relationship Insights`,
            content: 'Positive relationship potential with focus on emotional connections.',
            confidence_score: 75,
            time_frame: 'medium_term'
          }
        ],
        metadata: {
          processedAt: new Date().toISOString(),
          aiModel: `${analysisType}-analysis-v1.0`,
          version: '1.0'
        }
      };
    }

    // Generate predictions for all spiritual analyses and check for revision needs
    let generatedPredictions = null;
    let revisedPredictions = null;

    if (analysisType === 'astrology' || analysisType === 'numerology' || analysisType === 'palmistry') {
      try {
        generatedPredictions = await generateVedicPredictions(supabase, userId, analysisType, data);
        console.log(`✅ Generated ${generatedPredictions?.length || 0} predictions for ${analysisType}`);

        // Check if this new analysis should trigger prediction revisions
        revisedPredictions = await checkAndReviseExistingPredictions(supabase, userId, analysisType, analysisResult);
        if (revisedPredictions && revisedPredictions.length > 0) {
          console.log(`🔄 Revised ${revisedPredictions.length} existing predictions based on new ${analysisType} analysis`);
        }

      } catch (predictionError) {
        console.error('Prediction generation failed:', predictionError);
        // Don't fail the analysis if prediction generation fails
      }
    }

    // Store analysis status and update spiritual profile
    try {
      // 1. Store the analysis result
      const { data: dbResult, error: dbError } = await supabase
        .from('ai_analysis_status')
        .upsert({
          user_id: userId,
          analysis_type: analysisType,
          status: 'completed',
          progress_percentage: 100,
          result_data: analysisResult
        });

      if (dbError) {
        console.error('Database error:', dbError.message);
        console.error('Database error details:', dbError);
        throw dbError; // Don't hide database errors
      }

      console.log(`✅ Stored ${analysisType} analysis result for user ${userId}`);

      // 2. Update spiritual profile to mark this analysis as completed
      const spiritualProfileUpdate: any = {
        user_id: userId
      };

      // Set the appropriate flag based on analysis type
      if (analysisType === 'astrology') {
        spiritualProfileUpdate.has_astrology = true;
      } else if (analysisType === 'numerology') {
        spiritualProfileUpdate.has_numerology = true;
      } else if (analysisType === 'palmistry') {
        spiritualProfileUpdate.has_palmistry = true;
      } else if (analysisType === 'handwriting') {
        spiritualProfileUpdate.has_handwriting_analysis = true;
      }

      const { data: profileResult, error: profileError } = await supabase
        .from('user_spiritual_profiles')
        .upsert(spiritualProfileUpdate);

      if (profileError) {
        console.error('Spiritual profile update error:', profileError.message);
        // Don't fail the whole operation for profile update issues
        console.warn('⚠️ Analysis completed but spiritual profile update failed');
      } else {
        console.log(`✅ Updated spiritual profile for ${analysisType} analysis`);
      }

    } catch (dbError) {
      console.error('Database operation failed:', dbError);
      // Don't continue with success if database storage fails
      throw new Error(`Database storage failed: ${dbError.message}`);
    }

    return new Response(
      JSON.stringify({
        success: true,
        analysisType,
        result: analysisResult,
        message: `${analysisType} analysis completed successfully (minimal version)`
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200
      }
    );

  } catch (error) {
    console.error('Error in minimal spiritual analysis function:', error);

    return new Response(
      JSON.stringify({
        success: false,
        error: {
          code: 'ANALYSIS_ERROR',
          message: error.message,
          timestamp: new Date().toISOString()
        }
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500
      }
    );
  }
});

// Vedic Predictions Generation Functions
async function generateVedicPredictions(supabase: any, userId: string, analysisType: string, data: any) {
  console.log(`🔮 Generating ${analysisType} predictions for user ${userId}`);

  // Get user profile to determine if they're in a couple
  const { data: userProfile } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('id', userId)
    .single();

  const coupleId = await getCoupleId(supabase, userId);

  if (analysisType === 'astrology') {
    return await generateAstrologyPredictions(supabase, userId, coupleId, data);
  } else if (analysisType === 'numerology') {
    return await generateNumerologyPredictions(supabase, userId, coupleId, data);
  }

  return [];
}

async function getCoupleId(supabase: any, userId: string): Promise<string | null> {
  const { data: coupleProfile } = await supabase
    .from('couple_profiles')
    .select('couple_id')
    .or(`partner_a_id.eq.${userId},partner_b_id.eq.${userId}`)
    .single();

  return coupleProfile?.couple_id || null;
}

async function generateAstrologyPredictions(supabase: any, userId: string, coupleId: string | null, data: any) {
  const predictions = [];
  const birthDate = new Date(data.birthDate);
  const vedicSign = calculateVedicSign(birthDate.getMonth() + 1, birthDate.getDate());
  const nakshatra = calculateNakshatra(birthDate.getMonth() + 1, birthDate.getDate());

  // Love and Relationship Prediction
  predictions.push({
    user_id: userId,
    couple_id: coupleId,
    prediction_type: coupleId ? 'relationship' : 'personal',
    category: 'love',
    title: 'Vedic Romantic Compatibility & Love Life',
    description: 'Your romantic nature and relationship patterns based on Vedic astrology',
    prediction_text: generateLovePrediction(vedicSign, nakshatra, data),
    confidence_score: 0.85,
    time_frame: 'Next 12 months',
    source_analysis: ['astrology'],
    enhancement_history: []
  });

  // Career and Life Purpose
  predictions.push({
    user_id: userId,
    couple_id: coupleId,
    prediction_type: 'personal',
    category: 'career',
    title: 'Vedic Career Path & Life Purpose',
    description: 'Your professional destiny and life mission according to Vedic principles',
    prediction_text: generateCareerPrediction(vedicSign, nakshatra, data),
    confidence_score: 0.80,
    time_frame: 'Next 2-5 years',
    source_analysis: ['astrology'],
    enhancement_history: []
  });

  // Spiritual Growth
  predictions.push({
    user_id: userId,
    couple_id: coupleId,
    prediction_type: 'personal',
    category: 'spiritual',
    title: 'Spiritual Evolution & Karmic Lessons',
    description: 'Your spiritual journey and karmic lessons in this lifetime',
    prediction_text: generateSpiritualPrediction(vedicSign, nakshatra, data),
    confidence_score: 0.90,
    time_frame: 'Lifetime journey',
    source_analysis: ['astrology'],
    enhancement_history: []
  });

  if (coupleId) {
    predictions.push({
      user_id: userId,
      couple_id: coupleId,
      prediction_type: 'compatibility',
      category: 'love',
      title: 'Vedic Relationship Harmony & Challenges',
      description: 'Key areas of compatibility and growth in your relationship',
      prediction_text: generateCompatibilityPrediction(vedicSign, nakshatra),
      confidence_score: 0.75,
      time_frame: 'Ongoing',
      source_analysis: ['astrology'],
      enhancement_history: []
    });
  }

  return await savePredictions(supabase, predictions);
}

async function generateNumerologyPredictions(supabase: any, userId: string, coupleId: string | null, data: any) {
  const predictions = [];
  const lifePath = calculateLifePath(data.birthDate);
  const expression = calculateExpression(data.fullBirthName);
  const soulUrge = calculateSoulUrge(data.fullBirthName);

  // Life Path prediction
  predictions.push({
    user_id: userId,
    couple_id: coupleId,
    prediction_type: 'personal',
    category: 'spiritual',
    title: `Life Path ${lifePath} - Your Soul's Journey`,
    description: 'Your core life purpose and spiritual mission',
    prediction_text: generateLifePathPrediction(lifePath, data),
    confidence_score: 0.88,
    time_frame: 'Lifetime',
    source_analysis: ['numerology'],
    enhancement_history: []
  });

  // Expression Number prediction
  predictions.push({
    user_id: userId,
    couple_id: coupleId,
    prediction_type: 'personal',
    category: 'career',
    title: `Expression ${expression} - Your Natural Talents`,
    description: 'How you express yourself and your innate abilities',
    prediction_text: generateExpressionPrediction(expression, data),
    confidence_score: 0.83,
    time_frame: 'Career development',
    source_analysis: ['numerology'],
    enhancement_history: []
  });

  // Soul Urge prediction
  predictions.push({
    user_id: userId,
    couple_id: coupleId,
    prediction_type: 'personal',
    category: 'love',
    title: `Soul Urge ${soulUrge} - Heart's Desires`,
    description: 'Your deepest emotional needs and desires in relationships',
    prediction_text: generateSoulUrgePrediction(soulUrge, data),
    confidence_score: 0.86,
    time_frame: 'Emotional development',
    source_analysis: ['numerology'],
    enhancement_history: []
  });

  return await savePredictions(supabase, predictions);
}

async function savePredictions(supabase: any, predictions: any[]) {
  const { data, error } = await supabase
    .from('personal_predictions')
    .insert(predictions)
    .select();

  if (error) {
    console.error('Failed to save predictions:', error);
    throw error;
  }

  return data || [];
}

// Calculation helper functions
function calculateVedicSign(month: number, day: number): string {
  const signs = [
    'Mesha', 'Vrishabha', 'Mithuna', 'Karka', 'Simha', 'Kanya',
    'Tula', 'Vrishchika', 'Dhanus', 'Makara', 'Kumbha', 'Meena'
  ];
  return signs[month - 1] || 'Mesha';
}

function calculateNakshatra(month: number, day: number): string {
  const nakshatras = [
    'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra',
    'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni',
    'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
    'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha',
    'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'
  ];
  return nakshatras[(day + month * 3) % nakshatras.length];
}

function calculateLifePath(birthDate: string): number {
  const digits = birthDate.replace(/[^\d]/g, '').split('').map(Number);
  let sum = digits.reduce((acc, digit) => acc + digit, 0);

  while (sum > 9 && sum !== 11 && sum !== 22 && sum !== 33) {
    sum = sum.toString().split('').map(Number).reduce((acc, digit) => acc + digit, 0);
  }

  return sum;
}

function calculateExpression(name: string): number {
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
}

function calculateSoulUrge(name: string): number {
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
}

// Prediction text generation functions
function generateLovePrediction(sign: string, nakshatra: string, data: any): string {
  return `Based on your ${sign} sign and ${nakshatra} nakshatra, you possess a deeply intuitive approach to love. Your romantic nature is characterized by emotional depth and spiritual connection. In relationships, you seek partners who understand your need for both independence and intimacy. The next 12 months will bring opportunities for meaningful romantic connections, particularly during the spring season. Your ideal partner will likely share your spiritual interests and philosophical outlook. The planetary influences suggest that relationships formed during this period will have strong karmic significance and potential for long-term growth.`;
}

function generateCareerPrediction(sign: string, nakshatra: string, data: any): string {
  return `Your ${sign} influence combined with ${nakshatra} nakshatra indicates a career path involving service to others and creative expression. You are naturally drawn to fields that allow you to help heal or transform people's lives. Consider careers in counseling, spiritual guidance, creative arts, holistic health, or relationship coaching. The next 2-5 years will present significant opportunities for professional growth, especially if you align your work with your deeper spiritual values. Your birth time analysis suggests that success comes through patience and building meaningful connections rather than aggressive pursuit of goals.`;
}

function generateSpiritualPrediction(sign: string, nakshatra: string, data: any): string {
  return `Your spiritual journey is deeply influenced by ${nakshatra} nakshatra, indicating a path of service and wisdom-seeking. You are here to learn lessons about compassion, patience, and spiritual surrender. Your soul's evolution involves developing deeper intuition and helping others find their spiritual path. The placement of celestial bodies at your birth time suggests that meditation, yoga, and study of ancient wisdom will accelerate your spiritual growth. This lifetime offers significant opportunities for moksha (liberation) through selfless service and devotion. Your dharma (life purpose) is to bridge the material and spiritual worlds.`;
}

function generateCompatibilityPrediction(sign: string, nakshatra: string): string {
  return `Your ${sign} nature brings both harmony and challenges to relationships. You need a partner who appreciates your spiritual depth and gives you space for personal growth. Areas of natural compatibility include shared spiritual practices, philosophical discussions, and mutual support for each other's dreams. Potential challenges may arise around different approaches to practical matters and varying needs for social interaction. The Vedic analysis suggests that working together on spiritual practices, particularly meditation or yoga, will strengthen your bond and resolve conflicts naturally.`;
}

function generateLifePathPrediction(lifePath: number, data: any): string {
  const pathMeanings: { [key: number]: string } = {
    1: "You are a natural leader and pioneer, here to initiate new projects and inspire others to follow their dreams.",
    2: "Your soul's purpose involves cooperation, diplomacy, and bringing harmony to relationships and situations.",
    3: "You are here to express creativity, joy, and optimism, helping others see the beauty and possibility in life.",
    4: "Your mission involves building solid foundations, creating systems, and providing practical solutions.",
    5: "You came to experience and teach about freedom, adventure, and the importance of positive change.",
    6: "Your path is one of service, healing, and nurturing others, especially in family and community settings.",
    7: "You are here to seek spiritual truth, develop intuition, and share wisdom gained through inner exploration.",
    8: "Your soul's journey involves mastering material success while maintaining spiritual values and integrity.",
    9: "You are here to serve humanity, showing compassion and working for the greater good of all."
  };

  const baseDescription = pathMeanings[lifePath] || "You have a unique spiritual mission that combines multiple life path influences.";

  return `${baseDescription} Your Life Path ${lifePath} indicates that relationships will play a crucial role in your spiritual development. You learn your most important lessons through intimate connections with others. Your birth name "${data.fullBirthName}" carries the vibrational frequency that supports this soul mission. The universe has arranged for you to encounter specific people and situations that will trigger your growth and help you fulfill your dharmic purpose.`;
}

function generateExpressionPrediction(expression: number, data: any): string {
  return `Your Expression number ${expression} reveals your natural talents and the way you're meant to contribute to the world. This number, derived from your birth name "${data.fullBirthName}", shows that you have innate abilities in communication, creativity, and inspiring others. In relationships, you express love through words, artistic gestures, and by helping your partner grow personally. Your career should involve sharing your unique perspective and helping others discover their own creative potential. The energy of this number supports roles in teaching, counseling, creative arts, or any field where you can help others transform their lives.`;
}

function generateSoulUrgePrediction(soulUrge: number, data: any): string {
  return `Your Soul Urge ${soulUrge} represents your heart's deepest desires and what truly motivates you in relationships. This number reveals that you crave deep emotional connection, spiritual partnership, and mutual growth with your loved ones. You are not satisfied with superficial relationships; you need a partner who can match your emotional intensity and spiritual depth. Your soul urges you to create relationships that serve a higher purpose and contribute to both partners' spiritual evolution. In love, you seek someone who will join you on the path of consciousness expansion and mutual healing.`;
}

// Enhanced helper functions for authentic analysis
function generateAstrologyMainAnalysis(janamPatri: JanamPatriReport): string {
  const { personalDetails, lifeAnalysis } = janamPatri;

  return `Your Vedic birth chart reveals a profound cosmic blueprint for your life journey. Born under the ${personalDetails.ascendant} ascendant with ${personalDetails.moonSign} moon sign, your soul has chosen this incarnation to develop ${lifeAnalysis.personality.join(', ').toLowerCase()}.

Your planetary configurations indicate a ${lifeAnalysis.strengths.join(', ').toLowerCase()} nature, while your life path involves mastering challenges related to ${lifeAnalysis.challenges.join(', ').toLowerCase()}.

In relationships, the cosmic forces guide you toward partners who ${lifeAnalysis.relationships.join(', ').toLowerCase()}. Your dharmic path in this lifetime centers on ${lifeAnalysis.spirituality.join(', ').toLowerCase()}, leading you toward spiritual growth through service and wisdom.

Career-wise, the stars favor endeavors involving ${lifeAnalysis.career.join(', ').toLowerCase()}, where your natural talents can manifest most effectively. Your current planetary period brings opportunities for significant growth in these areas, particularly during favorable transits aligned with your birth chart.`;
}

function formatAstrologyPredictions(janamPatri: JanamPatriReport): Array<any> {
  const predictions = [];

  // Next 12 months predictions
  janamPatri.futurePredictions.next12Months.forEach(period => {
    predictions.push({
      type: 'timing',
      category: 'dasha_period',
      title: `${period.period} - Planetary Influences`,
      content: period.influences.join('. '),
      confidence_score: 88,
      time_frame: period.period,
      opportunities: period.opportunities,
      challenges: period.challenges,
      remedies: period.remedies
    });
  });

  // Next 5 years major predictions
  Object.entries(janamPatri.futurePredictions.next5Years).forEach(([area, predictions]) => {
    if (Array.isArray(predictions) && predictions.length > 0) {
      predictions.push({
        type: 'long_term',
        category: area,
        title: `5-Year ${area.charAt(0).toUpperCase() + area.slice(1)} Forecast`,
        content: predictions.join('. '),
        confidence_score: 85,
        time_frame: 'next_5_years'
      });
    }
  });

  return predictions;
}

function generateNumerologyMainAnalysis(chart: any, report: NumerologyReport): string {
  const { lifePathNumber, destinyNumber, soulUrgeNumber } = chart;

  return `Your numerological blueprint reveals a ${lifePathNumber.meaning.toLowerCase()} with the destiny to ${destinyNumber.meaning.toLowerCase()}. Your life path number ${lifePathNumber.number} indicates that you are here to ${lifePathNumber.lifePurpose.toLowerCase()}.

Your core personality reflects ${report.personalProfile.corePersonality.join(', ').toLowerCase()}, while your deepest motivations drive you toward ${chart.soulUrgeNumber.innerDesires.join(', ').toLowerCase()}.

In relationships, you naturally attract partners who appreciate your ${report.relationshipAnalysis.loveAndRomance.relationshipStyle.join(', ').toLowerCase()} approach to love. Your compatibility is strongest with individuals who share your values of ${report.relationshipAnalysis.loveAndRomance.idealPartnerTraits.join(', ').toLowerCase()}.

Professionally, your numbers guide you toward ${report.careerAndMoney.careerPath.idealProfessions.join(', ').toLowerCase()}, where your natural talents for ${report.personalProfile.strengthsAndTalents.join(', ').toLowerCase()} can flourish.

Spiritually, your karmic journey involves ${report.spiritualPath.karmicLessons.join(', ').toLowerCase()}, leading you toward enlightenment through ${report.spiritualPath.spiritualPractices.join(', ').toLowerCase()}.`;
}

function formatNumerologyPredictions(report: NumerologyReport): Array<any> {
  const predictions = [];

  // Current year predictions
  predictions.push({
    type: 'personal_year',
    category: 'annual_cycle',
    title: `Personal Year ${report.futurePredictions.nextYear.overallTheme}`,
    content: report.futurePredictions.nextYear.overallTheme,
    confidence_score: 92,
    time_frame: 'current_year'
  });

  // Monthly forecasts
  report.futurePredictions.nextYear.monthlyForecasts.forEach(month => {
    predictions.push({
      type: 'monthly',
      category: 'personal_month',
      title: `${month.month} - ${month.focus}`,
      content: `Focus on ${month.focus.toLowerCase()}. ` + month.opportunities.join('. '),
      confidence_score: 85,
      time_frame: month.month.toLowerCase(),
      opportunities: month.opportunities,
      challenges: month.challenges
    });
  });

  // 5-year predictions
  report.futurePredictions.next5Years.forEach(year => {
    predictions.push({
      type: 'yearly',
      category: 'life_cycle',
      title: `Year ${year.year} - ${year.theme}`,
      content: year.majorInfluences.join('. '),
      confidence_score: 80,
      time_frame: `year_${year.year}`,
      opportunities: year.opportunities,
      challenges: year.challenges
    });
  });

  return predictions;
}

// Voice Analysis Helper Functions
function formatVoicePredictions(voiceResult: VedicVoiceAnalysisResult): Array<any> {
  const predictions = [];

  // Communication development predictions
  predictions.push({
    type: 'communication',
    category: 'voice_development',
    title: 'Voice Communication Mastery',
    content: `Your voice indicates ${voiceResult.personalityProfile.temperament} constitution with natural ${voiceResult.communicationStyle.expressionMode} communication style. Focus on developing your natural ${voiceResult.spiritualPath.development.practices.join(', ').toLowerCase()} abilities.`,
    confidence_score: Math.round(voiceResult.confidence * 100),
    time_frame: 'short_term',
    opportunities: voiceResult.timing.currentPhase.opportunities,
    challenges: voiceResult.timing.currentPhase.challenges
  });

  // Relationship predictions
  predictions.push({
    type: 'relationships',
    category: 'voice_compatibility',
    title: 'Voice-Based Relationship Insights',
    content: `Your vocal patterns suggest ${voiceResult.relationships.loveExpression.style} love expression with ${voiceResult.relationships.partnership.adaptability > 0.7 ? 'high' : 'moderate'} adaptability in partnerships. Best matches include ${voiceResult.relationships.compatibility.bestMatches.join(', ').toLowerCase()}.`,
    confidence_score: Math.round(voiceResult.confidence * 100),
    time_frame: 'medium_term'
  });

  // Spiritual development predictions
  predictions.push({
    type: 'spiritual',
    category: 'voice_spiritual',
    title: 'Voice-Based Spiritual Path',
    content: `Your voice resonates with ${voiceResult.personalityProfile.chakraAssociation.primary} chakra energy, indicating ${voiceResult.spiritualPath.development.level} spiritual development. Recommended practices: ${voiceResult.spiritualPath.development.practices.join(', ').toLowerCase()}.`,
    confidence_score: Math.round(voiceResult.confidence * 100),
    time_frame: 'long_term'
  });

  // Timing predictions
  voiceResult.timing.favorablePeriods.forEach(period => {
    predictions.push({
      type: 'timing',
      category: 'voice_cycles',
      title: `${period.timeframe} - ${period.activity}`,
      content: period.significance,
      confidence_score: Math.round(voiceResult.confidence * 100),
      time_frame: period.timeframe.toLowerCase().replace(' ', '_')
    });
  });

  return predictions;
}

// Handwriting Analysis Helper Functions
function formatHandwritingPredictions(handwritingResult: VedicHandwritingAnalysisResult): Array<any> {
  const predictions = [];

  // Personality development predictions
  predictions.push({
    type: 'personality',
    category: 'handwriting_development',
    title: 'Handwriting Personality Evolution',
    content: `Your handwriting reveals ${handwritingResult.personalityProfile.temperament} temperament with ${handwritingResult.personalityProfile.coreTraits.join(', ').toLowerCase()} as dominant traits. Your ${handwritingResult.personalityProfile.lifeApproach} suggests focused development of ${handwritingResult.personalityProfile.characterStrengths.slice(0, 2).join(' and ').toLowerCase()}.`,
    confidence_score: Math.round(handwritingResult.confidence * 100),
    time_frame: 'short_term',
    opportunities: handwritingResult.timing.currentPhase.opportunities,
    challenges: handwritingResult.timing.currentPhase.challenges
  });

  // Career and mental faculties predictions
  predictions.push({
    type: 'career',
    category: 'handwriting_career',
    title: 'Career Path Through Handwriting Analysis',
    content: `Your writing indicates ${handwritingResult.mentalFaculties.intelligence.type} intelligence with ${handwritingResult.careerInsights.workStyle.approach} work style. Suitable fields include ${handwritingResult.careerInsights.suitableFields.slice(0, 3).join(', ').toLowerCase()}.`,
    confidence_score: Math.round(handwritingResult.confidence * 100),
    time_frame: 'medium_term'
  });

  // Relationship compatibility predictions
  predictions.push({
    type: 'relationships',
    category: 'handwriting_compatibility',
    title: 'Relationship Compatibility Through Writing',
    content: `Your handwriting suggests ${handwritingResult.relationships.socialStyle.type} social style with ${handwritingResult.relationships.communication.style} communication approach. Ideal partner traits: ${handwritingResult.relationships.compatibility.idealPartnerTraits.join(', ').toLowerCase()}.`,
    confidence_score: Math.round(handwritingResult.confidence * 100),
    time_frame: 'medium_term'
  });

  // Spiritual path predictions
  predictions.push({
    type: 'spiritual',
    category: 'handwriting_spiritual',
    title: 'Spiritual Development Path',
    content: `Your writing patterns indicate ${handwritingResult.spiritualPath.development.level} spiritual development with natural inclination toward ${handwritingResult.spiritualPath.development.inclination}. Primary chakra: ${handwritingResult.spiritualPath.chakraIndications.primary}.`,
    confidence_score: Math.round(handwritingResult.confidence * 100),
    time_frame: 'long_term'
  });

  // Life cycle predictions
  handwritingResult.timing.lifePatterns.cycles.forEach((cycle, index) => {
    predictions.push({
      type: 'timing',
      category: 'handwriting_cycles',
      title: `Life Cycle ${index + 1}`,
      content: cycle,
      confidence_score: Math.round(handwritingResult.confidence * 100),
      time_frame: `cycle_${index + 1}`
    });
  });

  return predictions;
}

// Function to get existing analyses for context integration
async function getExistingAnalysesForContext(supabase: any, userId: string): Promise<{ astrology?: any; numerology?: any; palmistry?: any; voice?: any }> {
  try {
    const { data: existingAnalyses, error } = await supabase
      .from('ai_analysis_status')
      .select('analysis_type, analysis_result')
      .eq('user_id', userId)
      .eq('status', 'completed')
      .in('analysis_type', ['astrology', 'numerology', 'palmistry', 'voice', 'handwriting']);

    if (error) {
      console.warn('Warning: Could not fetch existing analyses for context:', error);
      return {};
    }

    const context: { astrology?: any; numerology?: any; palmistry?: any; voice?: any } = {};

    existingAnalyses?.forEach(analysis => {
      if (analysis.analysis_result) {
        context[analysis.analysis_type as keyof typeof context] = analysis.analysis_result;
      }
    });

    return context;
  } catch (error) {
    console.warn('Warning: Error fetching existing analyses for context:', error);
    return {};
  }
}

// Palmistry Analysis Helper Functions
function generatePalmistryMainAnalysis(palmistryResult: PalmistryAnalysisResult): string {
  return palmistryResult.summary;
}

function formatPalmistryPredictions(palmistryResult: PalmistryAnalysisResult): Array<any> {
  const predictions = [];

  // Life timing predictions
  palmistryResult.timing.life_phases.forEach(phase => {
    predictions.push({
      type: 'life_phase',
      category: 'timing',
      title: `${phase.age_range} - ${phase.theme}`,
      content: phase.major_events.join('. ') + '. ' + phase.guidance.join('. '),
      confidence_score: 86,
      time_frame: phase.age_range,
      guidance: phase.guidance
    });
  });

  // Significant ages
  palmistryResult.timing.significant_ages.forEach(age => {
    predictions.push({
      type: 'significant_timing',
      category: age.type,
      title: `Age ${age.age} - ${age.significance}`,
      content: age.significance + '. Preparation: ' + age.preparation.join(', '),
      confidence_score: 84,
      time_frame: `age_${age.age}`,
      preparation: age.preparation
    });
  });

  // Current period insights
  predictions.push({
    type: 'current_period',
    category: 'present_focus',
    title: `Current Phase - ${palmistryResult.timing.current_period.phase}`,
    content: `Opportunities: ${palmistryResult.timing.current_period.opportunities.join(', ')}. Challenges: ${palmistryResult.timing.current_period.challenges.join(', ')}. Focus areas: ${palmistryResult.timing.current_period.focus.join(', ')}.`,
    confidence_score: 89,
    time_frame: 'current',
    opportunities: palmistryResult.timing.current_period.opportunities,
    challenges: palmistryResult.timing.current_period.challenges
  });

  return predictions;
}

// Unified Prediction Revision System
async function checkAndReviseExistingPredictions(
  supabase: any,
  userId: string,
  newAnalysisType: string,
  newAnalysisResult: any
): Promise<Array<any> | null> {

  console.log(`🔄 Checking for prediction revisions based on new ${newAnalysisType} analysis`);

  try {
    // Get user's existing predictions
    const { data: existingPredictions, error: predictionError } = await supabase
      .from('personal_predictions')
      .select('*')
      .eq('user_id', userId)
      .neq('source_analysis', `{${newAnalysisType}}`); // Exclude predictions from same analysis type

    if (predictionError) {
      console.error('Error fetching existing predictions:', predictionError);
      return null;
    }

    if (!existingPredictions || existingPredictions.length === 0) {
      console.log('No existing predictions found for revision');
      return null;
    }

    const revisedPredictions = [];

    for (const prediction of existingPredictions) {
      // Check if this prediction should be enhanced based on the new analysis
      const enhancementOpportunity = await evaluatePredictionEnhancement(
        prediction,
        newAnalysisType,
        newAnalysisResult
      );

      if (enhancementOpportunity.shouldEnhance) {
        const revisedPrediction = await enhancePredictionWithNewAnalysis(
          prediction,
          newAnalysisType,
          newAnalysisResult,
          enhancementOpportunity
        );

        if (revisedPrediction) {
          revisedPredictions.push(revisedPrediction);
        }
      }
    }

    // Save revised predictions back to database
    if (revisedPredictions.length > 0) {
      await saveRevisedPredictions(supabase, revisedPredictions);

      // Notify user about prediction revisions
      await notifyUserOfPredictionRevisions(supabase, userId, newAnalysisType, revisedPredictions.length);
    }

    return revisedPredictions;

  } catch (error) {
    console.error('Error in prediction revision system:', error);
    return null;
  }
}

async function evaluatePredictionEnhancement(
  prediction: any,
  newAnalysisType: string,
  newAnalysisResult: any
): Promise<{ shouldEnhance: boolean; enhancementType: string; confidence: number }> {

  const category = prediction.category;
  const sourceAnalysis = prediction.source_analysis || [];

  // Integration opportunity matrix
  const integrationOpportunities = {
    // When palmistry is added
    palmistry: {
      love: sourceAnalysis.includes('astrology') || sourceAnalysis.includes('numerology') || sourceAnalysis.includes('voice') || sourceAnalysis.includes('handwriting'),
      career: sourceAnalysis.includes('astrology') || sourceAnalysis.includes('numerology') || sourceAnalysis.includes('handwriting'),
      health: true, // Palmistry always enhances health predictions
      spiritual: sourceAnalysis.includes('astrology') || sourceAnalysis.includes('numerology') || sourceAnalysis.includes('voice') || sourceAnalysis.includes('handwriting'),
      communication: sourceAnalysis.includes('voice') || sourceAnalysis.includes('handwriting')
    },
    // When astrology is added
    astrology: {
      love: sourceAnalysis.includes('numerology') || sourceAnalysis.includes('palmistry') || sourceAnalysis.includes('voice') || sourceAnalysis.includes('handwriting'),
      career: sourceAnalysis.includes('numerology') || sourceAnalysis.includes('palmistry') || sourceAnalysis.includes('handwriting'),
      health: sourceAnalysis.includes('palmistry') || sourceAnalysis.includes('voice'),
      spiritual: sourceAnalysis.includes('numerology') || sourceAnalysis.includes('palmistry') || sourceAnalysis.includes('voice') || sourceAnalysis.includes('handwriting'),
      communication: sourceAnalysis.includes('voice') || sourceAnalysis.includes('handwriting')
    },
    // When numerology is added
    numerology: {
      love: sourceAnalysis.includes('astrology') || sourceAnalysis.includes('palmistry') || sourceAnalysis.includes('voice') || sourceAnalysis.includes('handwriting'),
      career: sourceAnalysis.includes('astrology') || sourceAnalysis.includes('palmistry') || sourceAnalysis.includes('handwriting'),
      health: sourceAnalysis.includes('palmistry') || sourceAnalysis.includes('voice'),
      spiritual: sourceAnalysis.includes('astrology') || sourceAnalysis.includes('palmistry') || sourceAnalysis.includes('voice') || sourceAnalysis.includes('handwriting'),
      communication: sourceAnalysis.includes('voice') || sourceAnalysis.includes('handwriting')
    },
    // When voice is added
    voice: {
      love: sourceAnalysis.includes('astrology') || sourceAnalysis.includes('numerology') || sourceAnalysis.includes('palmistry') || sourceAnalysis.includes('handwriting'),
      career: sourceAnalysis.includes('astrology') || sourceAnalysis.includes('numerology') || sourceAnalysis.includes('handwriting'),
      health: sourceAnalysis.includes('astrology') || sourceAnalysis.includes('palmistry'),
      spiritual: sourceAnalysis.includes('astrology') || sourceAnalysis.includes('numerology') || sourceAnalysis.includes('palmistry') || sourceAnalysis.includes('handwriting'),
      communication: true, // Voice always enhances communication predictions
      personality: sourceAnalysis.includes('handwriting') || sourceAnalysis.includes('palmistry')
    },
    // When handwriting is added
    handwriting: {
      love: sourceAnalysis.includes('astrology') || sourceAnalysis.includes('numerology') || sourceAnalysis.includes('palmistry') || sourceAnalysis.includes('voice'),
      career: true, // Handwriting always enhances career predictions
      health: sourceAnalysis.includes('palmistry') || sourceAnalysis.includes('voice'),
      spiritual: sourceAnalysis.includes('astrology') || sourceAnalysis.includes('numerology') || sourceAnalysis.includes('palmistry') || sourceAnalysis.includes('voice'),
      communication: sourceAnalysis.includes('voice') || sourceAnalysis.includes('astrology'),
      personality: sourceAnalysis.includes('voice') || sourceAnalysis.includes('palmistry'),
      mental: true // Handwriting always enhances mental faculties predictions
    }
  };

  const shouldEnhance = integrationOpportunities[newAnalysisType]?.[category] || false;
  const enhancementType = shouldEnhance ? 'multi_system_integration' : 'none';
  const confidence = shouldEnhance ? 0.85 : 0.0;

  return { shouldEnhance, enhancementType, confidence };
}

async function enhancePredictionWithNewAnalysis(
  originalPrediction: any,
  newAnalysisType: string,
  newAnalysisResult: any,
  enhancementOpportunity: any
): Promise<any | null> {

  try {
    const category = originalPrediction.category;
    let enhancedText = originalPrediction.prediction_text;
    let enhancedConfidence = originalPrediction.confidence_score;

    // Add integration insights based on new analysis
    if (newAnalysisType === 'palmistry' && newAnalysisResult.palmistryResult) {
      const palmResult = newAnalysisResult.palmistryResult;

      if (category === 'love') {
        enhancedText += `\n\n🤲 PALMISTRY ENHANCEMENT: Your palm reading confirms and expands these insights. The ${palmResult.relationships.marriage.indicators.marriage_lines} marriage line(s) in your palm align with the timing predictions, showing ${palmResult.relationships.marriage.indicators.marriage_success}. Your palm reveals ${palmResult.relationships.love.style}, which harmonizes perfectly with the previous analysis.`;

      } else if (category === 'career') {
        enhancedText += `\n\n🤲 PALMISTRY ENHANCEMENT: Your palm analysis strongly supports the career predictions. Natural talents visible include ${palmResult.career.aptitudes.primary.join(', ')}, confirming the professional path. Your ${palmResult.career.work_style.leadership} leadership style aligns with previous predictions.`;

      } else if (category === 'health') {
        enhancedText += `\n\n🤲 PALMISTRY ENHANCEMENT: Palm analysis reveals a ${palmResult.health.constitution.type} constitution with ${palmResult.health.constitution.vitality}, supporting longevity predictions. Monitor ${palmResult.health.vulnerabilities.physical.map(v => v.system).join(', ')} systems as indicated by palm lines.`;

      } else if (category === 'spiritual') {
        enhancedText += `\n\n🤲 PALMISTRY ENHANCEMENT: Your palms reveal ${palmResult.spirituality.inclination.level} spiritual inclination with gifts in ${palmResult.spirituality.inclination.gifts.join(', ')}. Life mission confirmed: ${palmResult.spirituality.purpose.life_mission}.`;
      }

    } else if (newAnalysisType === 'voice' && newAnalysisResult.voiceAnalysisResult) {
      const voiceResult = newAnalysisResult.voiceAnalysisResult;

      if (category === 'love') {
        enhancedText += `\n\n🎙️ VOICE ANALYSIS ENHANCEMENT: Your vocal patterns reveal ${voiceResult.relationships.loveExpression.style} love expression style with ${voiceResult.relationships.loveExpression.intensity > 0.7 ? 'high' : 'moderate'} emotional intensity. Your voice indicates ${voiceResult.communicationStyle.expressionMode} communication approach, which perfectly complements the relationship insights above.`;

      } else if (category === 'career') {
        enhancedText += `\n\n🎙️ VOICE ANALYSIS ENHANCEMENT: Your voice analysis confirms strong professional potential in communication-based fields. Your ${voiceResult.communicationStyle.expressionMode} expression style and ${voiceResult.communicationStyle.leadershipVoice > 0.7 ? 'natural leadership voice' : 'collaborative communication'} support the predicted career path.`;

      } else if (category === 'health') {
        enhancedText += `\n\n🎙️ VOICE ANALYSIS ENHANCEMENT: Voice patterns indicate ${voiceResult.health.constitution.vitalForce} vital force with ${voiceResult.health.constitution.nervousSystem} nervous system. Your ${voiceResult.personalityProfile.temperament} constitution aligns with the health predictions, suggesting focus on ${voiceResult.health.recommendations.lifestyle.slice(0, 2).join(' and ')}.`;

      } else if (category === 'spiritual') {
        enhancedText += `\n\n🎙️ VOICE ANALYSIS ENHANCEMENT: Your voice resonates with ${voiceResult.personalityProfile.chakraAssociation.primary} chakra energy, confirming ${voiceResult.spiritualPath.development.level} spiritual development. Natural gifts include ${voiceResult.spiritualPath.development.gifts.join(', ')}, supporting the spiritual path outlined above.`;

      } else if (category === 'communication') {
        enhancedText += `\n\n🎙️ VOICE ANALYSIS ENHANCEMENT: Your voice reveals ${voiceResult.communicationStyle.expressionMode} communication style with ${voiceResult.communicationStyle.emotionalOpenness > 0.7 ? 'high' : 'moderate'} emotional openness. Voice-based healing potential indicated through ${voiceResult.spiritualPath.mantras.recommended.join(', ')} practices.`;
      }

    } else if (newAnalysisType === 'handwriting' && newAnalysisResult.handwritingAnalysisResult) {
      const handwritingResult = newAnalysisResult.handwritingAnalysisResult;

      if (category === 'love') {
        enhancedText += `\n\n✍️ HANDWRITING ANALYSIS ENHANCEMENT: Your handwriting reveals ${handwritingResult.relationships.socialStyle.type} social approach with ${handwritingResult.relationships.communication.style} communication style. Emotional patterns show ${handwritingResult.emotionalNature.stability > 0.7 ? 'high stability' : 'developing balance'} with ${handwritingResult.emotionalNature.expressiveness > 0.7 ? 'strong' : 'moderate'} expressiveness, perfectly aligning with relationship predictions.`;

      } else if (category === 'career') {
        enhancedText += `\n\n✍️ HANDWRITING ANALYSIS ENHANCEMENT: Writing patterns confirm ${handwritingResult.mentalFaculties.intelligence.type} intelligence with ${handwritingResult.careerInsights.workStyle.approach} work approach. Your handwriting suggests excellent potential in ${handwritingResult.careerInsights.suitableFields.slice(0, 3).join(', ')}, strongly supporting the career path predictions.`;

      } else if (category === 'health') {
        enhancedText += `\n\n✍️ HANDWRITING ANALYSIS ENHANCEMENT: Handwriting patterns indicate ${handwritingResult.health.constitution.nervousSystem} nervous system with ${handwritingResult.health.constitution.stressResponse} stress response. Mental health shows ${handwritingResult.health.mentalHealth.stability > 0.7 ? 'strong stability' : 'developing resilience'}, confirming overall health outlook.`;

      } else if (category === 'spiritual') {
        enhancedText += `\n\n✍️ HANDWRITING ANALYSIS ENHANCEMENT: Your writing reveals ${handwritingResult.spiritualPath.development.level} spiritual development with natural inclination toward ${handwritingResult.spiritualPath.development.inclination} practices. Primary chakra alignment with ${handwritingResult.spiritualPath.chakraIndications.primary} confirms the spiritual path outlined above.`;

      } else if (category === 'communication') {
        enhancedText += `\n\n✍️ HANDWRITING ANALYSIS ENHANCEMENT: Writing patterns show ${handwritingResult.relationships.communication.style} communication style with ${handwritingResult.relationships.communication.clarity > 0.7 ? 'excellent' : 'good'} clarity. Your ${handwritingResult.personalityProfile.temperament} temperament supports effective written communication and teaching abilities.`;

      } else if (category === 'personality') {
        enhancedText += `\n\n✍️ HANDWRITING ANALYSIS ENHANCEMENT: Core personality traits confirmed: ${handwritingResult.personalityProfile.coreTraits.slice(0, 4).join(', ')}. Your ${handwritingResult.personalityProfile.lifeApproach} harmonizes with previous personality insights, showing consistent character patterns across multiple analysis systems.`;

      } else if (category === 'mental') {
        enhancedText += `\n\n✍️ HANDWRITING ANALYSIS ENHANCEMENT: Mental faculties analysis reveals ${handwritingResult.mentalFaculties.intelligence.type} intelligence with ${handwritingResult.mentalFaculties.intelligence.processing} processing style. Memory type: ${handwritingResult.mentalFaculties.memory.type}, creativity level: ${handwritingResult.mentalFaculties.creativity.level > 0.7 ? 'high' : 'moderate'}.`;
      }
    }

    // Increase confidence with multi-system confirmation
    enhancedConfidence = Math.min(0.98, enhancedConfidence + 0.08);

    // Update enhancement history
    const enhancementHistory = originalPrediction.enhancement_history || [];
    enhancementHistory.push({
      enhancement_date: new Date().toISOString(),
      enhancement_type: newAnalysisType,
      confidence_increase: 0.08,
      integration_method: 'multi_system_correlation'
    });

    // Update source analysis
    const updatedSourceAnalysis = [...(originalPrediction.source_analysis || [])];
    if (!updatedSourceAnalysis.includes(newAnalysisType)) {
      updatedSourceAnalysis.push(newAnalysisType);
    }

    return {
      ...originalPrediction,
      prediction_text: enhancedText,
      confidence_score: enhancedConfidence,
      source_analysis: updatedSourceAnalysis,
      enhancement_history: enhancementHistory,
      last_enhanced: new Date().toISOString(),
      enhancement_version: (originalPrediction.enhancement_version || 0) + 1
    };

  } catch (error) {
    console.error('Error enhancing prediction:', error);
    return null;
  }
}

async function saveRevisedPredictions(supabase: any, revisedPredictions: any[]): Promise<void> {
  try {
    for (const prediction of revisedPredictions) {
      const { error } = await supabase
        .from('personal_predictions')
        .update({
          prediction_text: prediction.prediction_text,
          confidence_score: prediction.confidence_score,
          source_analysis: prediction.source_analysis,
          enhancement_history: prediction.enhancement_history,
          last_enhanced: prediction.last_enhanced,
          enhancement_version: prediction.enhancement_version
        })
        .eq('id', prediction.id);

      if (error) {
        console.error('Error updating prediction:', prediction.id, error);
      }
    }

    console.log(`✅ Successfully saved ${revisedPredictions.length} revised predictions`);

  } catch (error) {
    console.error('Error saving revised predictions:', error);
    throw error;
  }
}

async function notifyUserOfPredictionRevisions(
  supabase: any,
  userId: string,
  newAnalysisType: string,
  revisionCount: number
): Promise<void> {

  try {
    // Create a notification message
    const notificationMessage = `🔄 Great news! Based on your new ${newAnalysisType} analysis, we have revised and enhanced ${revisionCount} of your existing predictions with deeper insights and improved accuracy. The integration of multiple spiritual systems has revealed new patterns and confirmations in your spiritual profile.`;

    console.log(`📧 Would notify user ${userId}: ${notificationMessage}`);

    // Update the user's spiritual profile to indicate prediction enhancement
    const { error: profileError } = await supabase
      .from('user_spiritual_profiles')
      .update({
        predictions_last_enhanced: new Date().toISOString(),
        last_updated: new Date().toISOString()
      })
      .eq('user_id', userId);

    if (profileError) {
      console.error('Error updating spiritual profile for revision:', profileError);
    } else {
      console.log(`✅ Updated spiritual profile with prediction revision info for user ${userId}`);
    }

  } catch (error) {
    console.error('Error in notification system:', error);
  }
}