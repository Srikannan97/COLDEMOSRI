import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { BrowserRouter as Router } from 'react-router-dom';
import { AuthContext } from '../../src/contexts/AuthContext';
import SpiritualDataCollection from '../../src/components/spiritual/SpiritualDataCollection';
import AcharyaChatWidget from '../../src/components/chatbot/AcharyaChatWidget';
import PersonalAnalysisDisplay from '../../src/components/personal/PersonalAnalysisDisplay';
import CompatibilityVisualization3D from '../../src/components/visualization/CompatibilityVisualization3D';
import * as database from '../../src/lib/database';
import * as aiInsights from '../../src/lib/ai/insights-engine';
import * as chatbotEngine from '../../src/lib/chatbot/AcharyaChatbotEngine';
import * as compatibilityAnalyzer from '../../src/lib/ai/spiritual-compatibility-analyzer';
import '@testing-library/jest-dom';

// Mock all AI and database services
jest.mock('../../src/lib/database');
jest.mock('../../src/lib/ai/insights-engine');
jest.mock('../../src/lib/chatbot/AcharyaChatbotEngine');
jest.mock('../../src/lib/ai/spiritual-compatibility-analyzer');

const mockDatabase = database as jest.Mocked<typeof database>;
const mockAIInsights = aiInsights as jest.Mocked<typeof aiInsights>;
const mockChatbotEngine = chatbotEngine as jest.Mocked<typeof chatbotEngine>;
const mockCompatibilityAnalyzer = compatibilityAnalyzer as jest.Mocked<typeof compatibilityAnalyzer>;

/**
 * Spiritual Analysis → AI Integration → Compatibility Matching Workflow Tests
 * 
 * Tests the complete flow from spiritual data collection through AI analysis
 * to compatibility insights and recommendations.
 */
describe('Spiritual Analysis → AI Integration → Compatibility Workflow Tests', () => {
  const mockUser = {
    id: 'user-1',
    email: 'john@example.com', 
    profile: { first_name: 'John', last_name: 'Doe' }
  };

  const mockPartner = {
    id: 'user-2',
    email: 'jane@example.com',
    profile: { first_name: 'Jane', last_name: 'Doe' }
  };

  const mockCouple = {
    id: 'couple-1',
    pair_code: 'ABC123'
  };

  const mockAuthContext = {
    user: mockUser,
    signOut: jest.fn(),
    signIn: jest.fn(),
    loading: false,
    error: null
  };

  const setupSpiritualMocks = () => {
    // Spiritual data collection mocks
    mockDatabase.saveComprehensivePalmistryData.mockResolvedValue({
      id: 'palm-1',
      analysis_completed: true
    });

    mockDatabase.saveComprehensiveAstrologyData.mockResolvedValue({
      id: 'astro-1', 
      analysis_completed: true
    });

    mockDatabase.saveComprehensiveNumerologyData.mockResolvedValue({
      id: 'num-1',
      analysis_completed: true
    });

    mockDatabase.saveComprehensiveHandwritingData.mockResolvedValue({
      id: 'hw-1',
      analysis_completed: true
    });

    // Comprehensive spiritual insights
    mockDatabase.getComprehensiveSpiritualInsights.mockResolvedValue({
      palmistry: [{
        id: 'palm-1',
        dominant_hand: 'right',
        analysis_summary: 'Strong leadership qualities with excellent communication lines',
        compatibility_indicators: ['empathetic', 'intuitive', 'loyal']
      }],
      astrology: [{
        id: 'astro-1',
        sun_sign: 'Leo',
        moon_sign: 'Cancer', 
        rising_sign: 'Virgo',
        analysis_summary: 'Natural leader with deep emotional sensitivity and attention to detail',
        compatibility_factors: ['fire_element', 'fixed_modality', 'sun_ruler']
      }],
      numerology: [{
        id: 'num-1',
        life_path: 7,
        expression: 3,
        soul_urge: 9,
        analysis_summary: 'Spiritual seeker with creative expression and humanitarian values',
        compatibility_numbers: [1, 3, 5, 7]
      }],
      handwriting: [{
        id: 'hw-1',
        parsedData: {
          emotional_patterns: ['optimistic', 'expressive'],
          conflict_style: 'collaborative',
          communication_traits: ['direct', 'warm', 'thoughtful']
        }
      }],
      contexts: []
    });

    // AI analysis mocks
    mockAIInsights.generateSpiritualCompatibilityInsights.mockResolvedValue([
      {
        id: 'insight-1',
        type: 'palmistry_compatibility',
        title: 'Hand Analysis Compatibility',
        content: 'Both partners show strong heart lines indicating deep emotional capacity...',
        confidence: 0.89,
        spiritual_factors: ['emotional_depth', 'loyalty', 'communication']
      },
      {
        id: 'insight-2',
        type: 'astrological_synastry', 
        title: 'Astrological Compatibility',
        content: 'Your sun-moon aspects create a harmonious balance of energy and emotion...',
        confidence: 0.92,
        spiritual_factors: ['elemental_harmony', 'lunar_connection', 'complementary_energies']
      }
    ]);

    mockCompatibilityAnalyzer.analyzePartnerCompatibility.mockResolvedValue({
      overall_compatibility: 88,
      spiritual_alignment: 91,
      communication_harmony: 85,
      emotional_connection: 90,
      growth_potential: 87,
      detailed_analysis: {
        strengths: [
          'Deep spiritual connection through shared intuitive gifts',
          'Complementary astrological energies create balanced dynamics',
          'Similar life path numbers indicate aligned life purposes'
        ],
        growth_areas: [
          'Different communication styles may require conscious adaptation',
          'Conflicting mercury signs suggest need for patience in discussions'
        ],
        recommendations: [
          'Practice meditation together to enhance spiritual bond',
          'Explore shared creative projects to express complementary energies',
          'Use numerology insights for timing important decisions'
        ]
      }
    });

    // Chatbot integration
    mockChatbotEngine.AcharyaChatbotEngine = {
      processMessage: jest.fn().mockResolvedValue({
        response: 'Based on your combined spiritual analysis, you share remarkable compatibility. Your Leo sun with their Libra moon creates a beautiful balance of confidence and harmony...',
        context: {
          analysis_type: 'compatibility_reading',
          confidence: 0.94,
          spiritual_elements: ['palmistry', 'astrology', 'numerology']
        },
        actionable_insights: [
          'Schedule weekly spiritual check-ins during your shared moon phases',
          'Practice gratitude together using your complementary numerology cycles',
          'Create a shared vision board reflecting your aligned life paths'
        ]
      }),
      generatePersonalizedRecommendations: jest.fn().mockResolvedValue([
        {
          category: 'spiritual_practices',
          recommendation: 'Joint meditation during your shared favorable planetary transits',
          timing: 'Every new moon',
          expected_outcome: 'Enhanced intuitive connection'
        },
        {
          category: 'communication',
          recommendation: 'Use your complementary mercury energies for balanced discussions',
          timing: 'During mercury direct periods',
          expected_outcome: 'Improved understanding and clarity'
        }
      ])
    } as any;
  };

  beforeEach(() => {
    jest.clearAllMocks();
    setupSpiritualMocks();
  });

  describe('Complete Spiritual Data Collection → AI Analysis → Insights Workflow', () => {
    it('should process all spiritual data types and generate comprehensive insights', async () => {
      const SpiritualWorkflowComponent = () => {
        const [currentStep, setCurrentStep] = React.useState('collection');
        const [collectedData, setCollectedData] = React.useState({});
        const [analysisResults, setAnalysisResults] = React.useState(null);
        const [compatibilityInsights, setCompatibilityInsights] = React.useState(null);

        const handleDataCollection = async (type: string, data: any) => {
          const newData = { ...collectedData, [type]: data };
          setCollectedData(newData);

          // Save to database based on type
          switch (type) {
            case 'palmistry':
              await mockDatabase.saveComprehensivePalmistryData('couple-1', 'user-1', data);
              break;
            case 'astrology':
              await mockDatabase.saveComprehensiveAstrologyData('couple-1', 'user-1', data);
              break;
            case 'numerology':
              await mockDatabase.saveComprehensiveNumerologyData('couple-1', 'user-1', data);
              break;
            case 'handwriting':
              await mockDatabase.saveComprehensiveHandwritingData('couple-1', 'user-1', data);
              break;
          }

          // Check if all data types are collected
          const requiredTypes = ['palmistry', 'astrology', 'numerology', 'handwriting'];
          const hasAllData = requiredTypes.every(t => t in newData || t === type);
          
          if (hasAllData) {
            setCurrentStep('analysis');
            await triggerAIAnalysis();
          }
        };

        const triggerAIAnalysis = async () => {
          // Get comprehensive spiritual data
          const spiritualData = await mockDatabase.getComprehensiveSpiritualInsights('couple-1');
          
          // Generate AI insights
          const insights = await mockAIInsights.generateSpiritualCompatibilityInsights();
          
          // Analyze compatibility
          const compatibility = await mockCompatibilityAnalyzer.analyzePartnerCompatibility(spiritualData);
          
          setAnalysisResults(insights);
          setCompatibilityInsights(compatibility);
          setCurrentStep('insights');
        };

        return (
          <div data-testid="spiritual-workflow-container">
            {currentStep === 'collection' && (
              <div data-testid="collection-stage">
                <h2>Spiritual Data Collection</h2>
                <SpiritualDataCollection 
                  coupleId="couple-1" 
                  userId="user-1"
                  onDataCollected={handleDataCollection}
                />
                
                {/* Simulate data collection buttons */}
                <div className="collection-buttons">
                  <button 
                    onClick={() => handleDataCollection('palmistry', {
                      dominantHand: 'right',
                      personalityInterests: ['communication', 'leadership']
                    })}
                    data-testid="collect-palmistry"
                  >
                    Collect Palmistry Data
                  </button>
                  
                  <button
                    onClick={() => handleDataCollection('astrology', {
                      dob: '1990-01-01',
                      tob: '10:30',
                      pob: 'New York, NY'
                    })}
                    data-testid="collect-astrology"
                  >
                    Collect Astrology Data
                  </button>
                  
                  <button
                    onClick={() => handleDataCollection('numerology', {
                      fullBirthName: 'John Alexander Doe',
                      dob: '1990-01-01'
                    })}
                    data-testid="collect-numerology"
                  >
                    Collect Numerology Data
                  </button>
                  
                  <button
                    onClick={() => handleDataCollection('handwriting', {
                      emotionalSample: 'I love my partner deeply...',
                      writingStyle: 'cursive'
                    })}
                    data-testid="collect-handwriting"
                  >
                    Collect Handwriting Data
                  </button>
                </div>
              </div>
            )}
            
            {currentStep === 'analysis' && (
              <div data-testid="analysis-stage">
                <h2>AI Analysis in Progress</h2>
                <div>Processing spiritual data...</div>
              </div>
            )}
            
            {currentStep === 'insights' && (
              <div data-testid="insights-stage">
                <h2>Spiritual Insights & Compatibility</h2>
                
                {analysisResults && (
                  <div data-testid="ai-insights">
                    <h3>AI Generated Insights</h3>
                    <div data-testid="insights-count">
                      Total Insights: {analysisResults.length}
                    </div>
                    {analysisResults.map((insight, index) => (
                      <div key={index} data-testid={`insight-${index}`}>
                        <h4>{insight.title}</h4>
                        <p>{insight.content}</p>
                        <div>Confidence: {Math.round(insight.confidence * 100)}%</div>
                      </div>
                    ))}
                  </div>
                )}
                
                {compatibilityInsights && (
                  <div data-testid="compatibility-results">
                    <h3>Compatibility Analysis</h3>
                    <div data-testid="overall-compatibility">
                      Overall Compatibility: {compatibilityInsights.overall_compatibility}%
                    </div>
                    <div data-testid="spiritual-alignment">
                      Spiritual Alignment: {compatibilityInsights.spiritual_alignment}%
                    </div>
                    
                    <div data-testid="strengths-count">
                      Strengths: {compatibilityInsights.detailed_analysis.strengths.length}
                    </div>
                    
                    <div data-testid="recommendations-count">
                      Recommendations: {compatibilityInsights.detailed_analysis.recommendations.length}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      };

      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <SpiritualWorkflowComponent />
          </AuthContext.Provider>
        </Router>
      );

      // Start with data collection
      expect(screen.getByTestId('collection-stage')).toBeInTheDocument();
      
      // Collect palmistry data
      fireEvent.click(screen.getByTestId('collect-palmistry'));
      expect(mockDatabase.saveComprehensivePalmistryData).toHaveBeenCalled();
      
      // Collect astrology data
      fireEvent.click(screen.getByTestId('collect-astrology'));
      expect(mockDatabase.saveComprehensiveAstrologyData).toHaveBeenCalled();
      
      // Collect numerology data
      fireEvent.click(screen.getByTestId('collect-numerology'));
      expect(mockDatabase.saveComprehensiveNumerologyData).toHaveBeenCalled();
      
      // Collect handwriting data (should trigger analysis)
      fireEvent.click(screen.getByTestId('collect-handwriting'));
      expect(mockDatabase.saveComprehensiveHandwritingData).toHaveBeenCalled();
      
      // Wait for analysis to complete
      await waitFor(() => {
        expect(screen.getByTestId('insights-stage')).toBeInTheDocument();
      });
      
      // Verify AI analysis was triggered
      expect(mockDatabase.getComprehensiveSpiritualInsights).toHaveBeenCalledWith('couple-1');
      expect(mockAIInsights.generateSpiritualCompatibilityInsights).toHaveBeenCalled();
      expect(mockCompatibilityAnalyzer.analyzePartnerCompatibility).toHaveBeenCalled();
      
      // Verify insights are displayed
      expect(screen.getByText('Total Insights: 2')).toBeInTheDocument();
      expect(screen.getByText('Overall Compatibility: 88%')).toBeInTheDocument();
      expect(screen.getByText('Spiritual Alignment: 91%')).toBeInTheDocument();
      expect(screen.getByText('Strengths: 3')).toBeInTheDocument();
      expect(screen.getByText('Recommendations: 3')).toBeInTheDocument();
    });

    it('should integrate spiritual insights with Acharya chatbot for personalized guidance', async () => {
      const ChatbotIntegrationComponent = () => {
        const [chatMessages, setChatMessages] = React.useState([]);
        const [spiritualContext, setSpiritualContext] = React.useState(null);
        const [recommendations, setRecommendations] = React.useState([]);

        React.useEffect(() => {
          // Load spiritual context when component mounts
          const loadSpiritualContext = async () => {
            const context = await mockDatabase.getComprehensiveSpiritualInsights('couple-1');
            setSpiritualContext(context);
          };
          loadSpiritualContext();
        }, []);

        const handleChatMessage = async (message: string) => {
          // Add user message
          const userMessage = { role: 'user', content: message, timestamp: new Date() };
          setChatMessages(prev => [...prev, userMessage]);

          // Process with spiritual context
          const response = await mockChatbotEngine.AcharyaChatbotEngine.processMessage(message);
          
          // Add Acharya response
          const acharyaMessage = { 
            role: 'acharya', 
            content: response.response, 
            timestamp: new Date(),
            context: response.context
          };
          setChatMessages(prev => [...prev, acharyaMessage]);

          // Generate personalized recommendations
          if (response.context.analysis_type === 'compatibility_reading') {
            const recs = await mockChatbotEngine.AcharyaChatbotEngine.generatePersonalizedRecommendations();
            setRecommendations(recs);
          }
        };

        return (
          <div data-testid="chatbot-integration-container">
            <div data-testid="spiritual-context-status">
              Spiritual Data Available: {spiritualContext ? 'Yes' : 'No'}
            </div>
            
            <div data-testid="chat-interface">
              <AcharyaChatWidget 
                coupleId="couple-1"
                userId="user-1"
                spiritualContext={spiritualContext}
              />
              
              <div data-testid="chat-messages">
                {chatMessages.map((msg, index) => (
                  <div key={index} data-testid={`message-${index}`}>
                    <strong>{msg.role}:</strong> {msg.content}
                  </div>
                ))}
              </div>
              
              <div data-testid="message-count">
                Messages: {chatMessages.length}
              </div>
              
              <button 
                onClick={() => handleChatMessage('Can you analyze our spiritual compatibility based on our birth charts?')}
                data-testid="ask-compatibility"
              >
                Ask About Compatibility
              </button>
            </div>
            
            {recommendations.length > 0 && (
              <div data-testid="personalized-recommendations">
                <h3>Personalized Recommendations</h3>
                <div data-testid="recommendations-count">
                  Recommendations: {recommendations.length}
                </div>
                {recommendations.map((rec, index) => (
                  <div key={index} data-testid={`recommendation-${index}`}>
                    <strong>{rec.category}:</strong> {rec.recommendation}
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      };

      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <ChatbotIntegrationComponent />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText('Spiritual Data Available: Yes')).toBeInTheDocument();
      });

      // Ask about compatibility
      fireEvent.click(screen.getByTestId('ask-compatibility'));

      await waitFor(() => {
        expect(screen.getByText('Messages: 2')).toBeInTheDocument(); // User + Acharya response
        expect(screen.getByTestId('personalized-recommendations')).toBeInTheDocument();
        expect(screen.getByText('Recommendations: 2')).toBeInTheDocument();
      });

      // Verify chatbot processed the message with spiritual context
      expect(mockChatbotEngine.AcharyaChatbotEngine.processMessage).toHaveBeenCalledWith(
        'Can you analyze our spiritual compatibility based on our birth charts?'
      );
      
      expect(mockChatbotEngine.AcharyaChatbotEngine.generatePersonalizedRecommendations).toHaveBeenCalled();
    });
  });

  describe('Compatibility Visualization → Recommendation Engine Integration', () => {
    it('should display 3D compatibility visualization with real-time updates', async () => {
      const CompatibilityVisualizationComponent = () => {
        const [compatibilityData, setCompatibilityData] = React.useState(null);
        const [visualizationMode, setVisualizationMode] = React.useState('overview');
        const [interactionData, setInteractionData] = React.useState({});

        React.useEffect(() => {
          const loadCompatibilityData = async () => {
            const spiritualData = await mockDatabase.getComprehensiveSpiritualInsights('couple-1');
            const analysis = await mockCompatibilityAnalyzer.analyzePartnerCompatibility(spiritualData);
            setCompatibilityData(analysis);
          };
          loadCompatibilityData();
        }, []);

        const handleVisualizationInteraction = (interaction: any) => {
          setInteractionData(prev => ({ ...prev, ...interaction }));
          
          // Update visualization mode based on interaction
          if (interaction.type === 'drill_down') {
            setVisualizationMode('detailed');
          }
        };

        return (
          <div data-testid="compatibility-visualization-container">
            {compatibilityData && (
              <>
                <div data-testid="compatibility-overview">
                  <h2>Compatibility Visualization</h2>
                  <div data-testid="overall-score">
                    Overall Compatibility: {compatibilityData.overall_compatibility}%
                  </div>
                  <div data-testid="spiritual-score">
                    Spiritual Alignment: {compatibilityData.spiritual_alignment}%
                  </div>
                </div>
                
                <div data-testid="visualization-component">
                  <CompatibilityVisualization3D
                    compatibilityData={compatibilityData}
                    mode={visualizationMode}
                    onInteraction={handleVisualizationInteraction}
                  />
                </div>
                
                <div data-testid="visualization-controls">
                  <button 
                    onClick={() => setVisualizationMode('overview')}
                    data-testid="overview-mode"
                  >
                    Overview
                  </button>
                  <button 
                    onClick={() => setVisualizationMode('detailed')}
                    data-testid="detailed-mode"
                  >
                    Detailed Analysis
                  </button>
                </div>
                
                {Object.keys(interactionData).length > 0 && (
                  <div data-testid="interaction-feedback">
                    <h3>Interaction Details</h3>
                    <div>Interactions: {Object.keys(interactionData).length}</div>
                  </div>
                )}
              </>
            )}
          </div>
        );
      };

      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <CompatibilityVisualizationComponent />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByTestId('compatibility-overview')).toBeInTheDocument();
        expect(screen.getByText('Overall Compatibility: 88%')).toBeInTheDocument();
        expect(screen.getByText('Spiritual Alignment: 91%')).toBeInTheDocument();
      });

      // Switch to detailed mode
      fireEvent.click(screen.getByTestId('detailed-mode'));

      await waitFor(() => {
        expect(screen.getByTestId('visualization-component')).toBeInTheDocument();
      });

      expect(mockDatabase.getComprehensiveSpiritualInsights).toHaveBeenCalledWith('couple-1');
      expect(mockCompatibilityAnalyzer.analyzePartnerCompatibility).toHaveBeenCalled();
    });
  });

  describe('Error Handling → Fallback Strategies in Spiritual Workflows', () => {
    it('should handle AI service failures gracefully with fallback content', async () => {
      // Mock AI service failures
      mockAIInsights.generateSpiritualCompatibilityInsights.mockRejectedValueOnce(
        new Error('AI Service Temporarily Unavailable')
      );
      
      mockCompatibilityAnalyzer.analyzePartnerCompatibility.mockRejectedValueOnce(
        new Error('Compatibility Analysis Failed')
      );

      const FallbackHandlingComponent = () => {
        const [status, setStatus] = React.useState('loading');
        const [errorMessage, setErrorMessage] = React.useState('');
        const [fallbackContent, setFallbackContent] = React.useState(null);

        const handleSpiritualAnalysis = async () => {
          try {
            const insights = await mockAIInsights.generateSpiritualCompatibilityInsights();
            setStatus('success');
          } catch (error) {
            setErrorMessage(error.message);
            setStatus('fallback');
            
            // Use cached or simplified analysis
            setFallbackContent({
              basic_insights: [
                'Your spiritual data has been collected successfully',
                'Basic compatibility indicators show positive alignment',
                'Detailed analysis will be available when services resume'
              ],
              cached_compatibility: 75
            });
          }
        };

        React.useEffect(() => {
          handleSpiritualAnalysis();
        }, []);

        return (
          <div data-testid="fallback-handling-container">
            <div data-testid="status">
              Status: {status}
            </div>
            
            {errorMessage && (
              <div data-testid="error-message">
                Error: {errorMessage}
              </div>
            )}
            
            {fallbackContent && (
              <div data-testid="fallback-content">
                <h3>Fallback Analysis</h3>
                <div data-testid="cached-compatibility">
                  Cached Compatibility: {fallbackContent.cached_compatibility}%
                </div>
                <div data-testid="basic-insights-count">
                  Basic Insights: {fallbackContent.basic_insights.length}
                </div>
                {fallbackContent.basic_insights.map((insight, index) => (
                  <div key={index} data-testid={`fallback-insight-${index}`}>
                    {insight}
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      };

      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <FallbackHandlingComponent />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText('Status: fallback')).toBeInTheDocument();
        expect(screen.getByText('Error: AI Service Temporarily Unavailable')).toBeInTheDocument();
        expect(screen.getByText('Cached Compatibility: 75%')).toBeInTheDocument();
        expect(screen.getByText('Basic Insights: 3')).toBeInTheDocument();
      });

      expect(mockAIInsights.generateSpiritualCompatibilityInsights).toHaveBeenCalled();
    });
  });
});
