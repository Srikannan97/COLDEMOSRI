import React, { useState } from 'react';
import { 
  Stars, 
  Calendar, 
  Clock, 
  MapPin, 
  User, 
  Heart, 
  Briefcase, 
  Sparkles,
  TrendingUp,
  Gift,
  ChevronDown,
  ChevronUp,
  Download,
  Share,
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import { AstroAnalysis } from '../../types/database';

interface AstroAnalysisResultsProps {
  analysis: AstroAnalysis;
  onRetry?: (analysisId: string) => void;
}

interface ExpandableSection {
  title: string;
  icon: React.ReactNode;
  content: React.ReactNode;
  isExpanded: boolean;
  color: string;
}

export const AstroAnalysisResults: React.FC<AstroAnalysisResultsProps> = ({ 
  analysis, 
  onRetry 
}) => {
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    overview: true,
    personality: false,
    relationships: false,
    career: false,
    spirituality: false,
    timing: false,
    remedies: false
  });

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  if (!analysis.ai_analysis_result) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-white rounded-lg shadow-lg p-8 text-center">
          {analysis.analysis_status === 'failed' ? (
            <>
              <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Analysis Failed</h2>
              <p className="text-gray-600 mb-6">
                {analysis.error_message || 'The astrological analysis could not be completed.'}
              </p>
              {onRetry && (
                <button
                  onClick={() => onRetry(analysis.id)}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 transition-all duration-200 flex items-center space-x-2 mx-auto"
                >
                  <RefreshCw className="h-4 w-4" />
                  <span>Retry Analysis</span>
                </button>
              )}
            </>
          ) : (
            <>
              <div className="animate-spin h-16 w-16 border-4 border-purple-200 border-t-purple-600 rounded-full mx-auto mb-4"></div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Analysis in Progress</h2>
              <p className="text-gray-600">
                Your astrological chart is being analysed. This usually takes 2-5 minutes.
              </p>
            </>
          )}
        </div>
      </div>
    );
  }

  const result = analysis.ai_analysis_result;

  const sections: ExpandableSection[] = [
    {
      title: 'Overview',
      icon: <Stars className="h-5 w-5" />,
      color: 'purple',
      isExpanded: expandedSections.overview,
      content: (
        <div className="space-y-6">
          {/* Birth Info Summary */}
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-4 rounded-lg">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center space-x-2">
                <Calendar className="h-4 w-4 text-purple-600" />
                <span className="text-sm text-gray-600">Born:</span>
                <span className="font-medium">{new Date(analysis.birth_date).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Clock className="h-4 w-4 text-purple-600" />
                <span className="text-sm text-gray-600">Time:</span>
                <span className="font-medium">{analysis.birth_time}</span>
              </div>
              <div className="flex items-center space-x-2">
                <MapPin className="h-4 w-4 text-purple-600" />
                <span className="text-sm text-gray-600">Place:</span>
                <span className="font-medium">{analysis.birth_place}</span>
              </div>
            </div>
          </div>

          {/* Birth Chart Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-600 mb-1">☉</div>
              <div className="text-sm text-gray-600">Sun Sign</div>
              <div className="font-semibold text-orange-700">{result.birthChart.sunSign}</div>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600 mb-1">☽</div>
              <div className="text-sm text-gray-600">Moon Sign</div>
              <div className="font-semibold text-blue-700">{result.birthChart.moonSign}</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600 mb-1">↗</div>
              <div className="text-sm text-gray-600">Rising Sign</div>
              <div className="font-semibold text-green-700">{result.birthChart.risingSign}</div>
            </div>
          </div>

          {/* Summary */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="font-semibold text-gray-900 mb-2">Your Astrological Summary</h4>
            <p className="text-gray-700 leading-relaxed">{result.summary}</p>
            <div className="mt-3 flex items-center space-x-2">
              <div className="flex items-center space-x-1">
                <Stars className="h-4 w-4 text-yellow-500" />
                <span className="text-sm text-gray-600">Confidence:</span>
                <span className="font-medium text-green-600">{result.confidence}%</span>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      title: 'Personality & Core Traits',
      icon: <User className="h-5 w-5" />,
      color: 'blue',
      isExpanded: expandedSections.personality,
      content: (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-gray-900 mb-3 flex items-center space-x-2">
                <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                <span>Core Traits</span>
              </h4>
              <ul className="space-y-2">
                {result.personality.coreTraits.map((trait, index) => (
                  <li key={index} className="flex items-start space-x-2">
                    <span className="w-1 h-1 bg-blue-400 rounded-full mt-2"></span>
                    <span className="text-gray-700">{trait}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-3 flex items-center space-x-2">
                <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                <span>Natural Strengths</span>
              </h4>
              <ul className="space-y-2">
                {result.personality.strengths.map((strength, index) => (
                  <li key={index} className="flex items-start space-x-2">
                    <span className="w-1 h-1 bg-green-400 rounded-full mt-2"></span>
                    <span className="text-gray-700">{strength}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {result.personality.challenges && (
            <div>
              <h4 className="font-semibold text-gray-900 mb-3 flex items-center space-x-2">
                <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                <span>Growth Opportunities</span>
              </h4>
              <ul className="space-y-2">
                {result.personality.challenges.map((challenge, index) => (
                  <li key={index} className="flex items-start space-x-2">
                    <span className="w-1 h-1 bg-orange-400 rounded-full mt-2"></span>
                    <span className="text-gray-700">{challenge}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-purple-50 p-4 rounded-lg">
              <h4 className="font-semibold text-purple-900 mb-2">Life Theme</h4>
              <p className="text-purple-700">{result.personality.lifeTheme}</p>
            </div>
            <div className="bg-indigo-50 p-4 rounded-lg">
              <h4 className="font-semibold text-indigo-900 mb-2">Soul Purpose</h4>
              <p className="text-indigo-700">{result.personality.soulPurpose}</p>
            </div>
          </div>
        </div>
      )
    },
    {
      title: 'Love & Relationships',
      icon: <Heart className="h-5 w-5" />,
      color: 'pink',
      isExpanded: expandedSections.relationships,
      content: (
        <div className="space-y-6">
          <div className="bg-pink-50 p-4 rounded-lg">
            <h4 className="font-semibold text-pink-900 mb-2">Your Love Style</h4>
            <p className="text-pink-700">{result.relationships.loveStyle}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-gray-900 mb-3 flex items-center space-x-2">
                <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                <span>Best Compatibility</span>
              </h4>
              <div className="flex flex-wrap gap-2">
                {result.relationships.compatibility.bestMatches.map((match, index) => (
                  <span key={index} className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
                    {match}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-3 flex items-center space-x-2">
                <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                <span>Challenging Matches</span>
              </h4>
              <div className="flex flex-wrap gap-2">
                {result.relationships.compatibility.challengingMatches.map((match, index) => (
                  <span key={index} className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm">
                    {match}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {result.relationships.compatibility.tips && (
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Relationship Tips</h4>
              <ul className="space-y-2">
                {result.relationships.compatibility.tips.map((tip, index) => (
                  <li key={index} className="flex items-start space-x-2">
                    <Heart className="h-4 w-4 text-pink-500 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {result.relationships.marriageIndicators && (
            <div className="bg-red-50 p-4 rounded-lg">
              <h4 className="font-semibold text-red-900 mb-3">Marriage & Long-term Partnership</h4>
              <ul className="space-y-2">
                {result.relationships.marriageIndicators.map((indicator, index) => (
                  <li key={index} className="flex items-start space-x-2">
                    <span className="w-1 h-1 bg-red-400 rounded-full mt-2"></span>
                    <span className="text-red-700">{indicator}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {result.relationships.familyDynamics && (
            <div className="bg-yellow-50 p-4 rounded-lg">
              <h4 className="font-semibold text-yellow-900 mb-2">Family Dynamics</h4>
              <p className="text-yellow-800">{result.relationships.familyDynamics}</p>
            </div>
          )}
        </div>
      )
    },
    {
      title: 'Career & Talents',
      icon: <Briefcase className="h-5 w-5" />,
      color: 'green',
      isExpanded: expandedSections.career,
      content: (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Natural Talents</h4>
              <ul className="space-y-2">
                {result.career.naturalTalents.map((talent, index) => (
                  <li key={index} className="flex items-start space-x-2">
                    <Stars className="h-4 w-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">{talent}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Ideal Career Paths</h4>
              <ul className="space-y-2">
                {result.career.idealCareerPaths.map((path, index) => (
                  <li key={index} className="flex items-start space-x-2">
                    <TrendingUp className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">{path}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="font-semibold text-blue-900 mb-2">Work Style</h4>
              <p className="text-blue-700 text-sm">{result.career.workStyle}</p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <h4 className="font-semibold text-purple-900 mb-2">Leadership</h4>
              <p className="text-purple-700 text-sm">{result.career.leadership}</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <h4 className="font-semibold text-green-900 mb-2">Financial Approach</h4>
              <p className="text-green-700 text-sm">{result.career.financialTendencies}</p>
            </div>
          </div>
        </div>
      )
    },
    {
      title: 'Spirituality & Growth',
      icon: <Sparkles className="h-5 w-5" />,
      color: 'indigo',
      isExpanded: expandedSections.spirituality,
      content: (
        <div className="space-y-6">
          <div className="bg-indigo-50 p-4 rounded-lg">
            <h4 className="font-semibold text-indigo-900 mb-2">Your Spiritual Path</h4>
            <p className="text-indigo-700">{result.spirituality.spiritualPath}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Karmic Lessons</h4>
              <ul className="space-y-2">
                {result.spirituality.karmicLessons.map((lesson, index) => (
                  <li key={index} className="flex items-start space-x-2">
                    <span className="w-1 h-1 bg-indigo-400 rounded-full mt-2"></span>
                    <span className="text-gray-700">{lesson}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Past Life Influences</h4>
              <ul className="space-y-2">
                {result.spirituality.pastLifeInfluences.map((influence, index) => (
                  <li key={index} className="flex items-start space-x-2">
                    <span className="w-1 h-1 bg-purple-400 rounded-full mt-2"></span>
                    <span className="text-gray-700">{influence}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="bg-violet-50 p-4 rounded-lg">
            <h4 className="font-semibold text-violet-900 mb-2">Recommended Meditation Style</h4>
            <p className="text-violet-700">{result.spirituality.meditationStyle}</p>
          </div>
        </div>
      )
    },
    {
      title: 'Timing & Transits',
      icon: <TrendingUp className="h-5 w-5" />,
      color: 'orange',
      isExpanded: expandedSections.timing,
      content: (
        <div className="space-y-6">
          {result.timing.currentTransits && result.timing.currentTransits.length > 0 && (
            <div>
              <h4 className="font-semibold text-gray-900 mb-4">Current Planetary Influences</h4>
              <div className="space-y-3">
                {result.timing.currentTransits.map((transit, index) => (
                  <div key={index} className="border border-orange-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-orange-700">{transit.planet} {transit.aspect}</span>
                      <span className="text-sm text-gray-500">House {transit.house}</span>
                    </div>
                    <p className="text-gray-700 text-sm mb-2">{transit.significance}</p>
                    <span className="inline-block px-2 py-1 bg-orange-100 text-orange-600 text-xs rounded">
                      {transit.timeframe}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {result.timing.majorLifeCycles && result.timing.majorLifeCycles.length > 0 && (
            <div>
              <h4 className="font-semibold text-gray-900 mb-4">Major Life Phases</h4>
              <div className="space-y-3">
                {result.timing.majorLifeCycles.map((cycle, index) => (
                  <div key={index} className="border border-blue-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-blue-700">{cycle.phase}</span>
                      <span className="text-sm text-gray-500">Age {cycle.age}+</span>
                    </div>
                    <p className="text-gray-700 text-sm mb-3">{cycle.description}</p>
                    {cycle.opportunities && cycle.opportunities.length > 0 && (
                      <div>
                        <span className="text-xs text-gray-600 font-medium mb-1 block">Key Opportunities:</span>
                        <ul className="space-y-1">
                          {cycle.opportunities.map((opportunity, oppIndex) => (
                            <li key={oppIndex} className="text-xs text-gray-600 flex items-center space-x-1">
                              <span className="w-1 h-1 bg-blue-400 rounded-full"></span>
                              <span>{opportunity}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )
    },
    {
      title: 'Remedies & Recommendations',
      icon: <Gift className="h-5 w-5" />,
      color: 'emerald',
      isExpanded: expandedSections.remedies,
      content: (
        <div className="space-y-6">
          {result.remedies.gemstones && result.remedies.gemstones.length > 0 && (
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Beneficial Gemstones</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {result.remedies.gemstones.map((gem, index) => (
                  <div key={index} className="border border-emerald-200 rounded-lg p-4">
                    <h5 className="font-medium text-emerald-700 mb-1">{gem.stone}</h5>
                    <p className="text-gray-600 text-sm mb-2">{gem.purpose}</p>
                    <p className="text-gray-500 text-xs">{gem.howToWear}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {result.remedies.mantras && result.remedies.mantras.length > 0 && (
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Beneficial Mantras</h4>
              <div className="bg-yellow-50 p-4 rounded-lg">
                <ul className="space-y-2">
                  {result.remedies.mantras.map((mantra, index) => (
                    <li key={index} className="flex items-center space-x-2">
                      <span className="text-yellow-600 text-sm">🕉</span>
                      <span className="text-gray-700 font-mono text-sm">{mantra}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {result.remedies.colors && (
              <div className="bg-red-50 p-4 rounded-lg">
                <h4 className="font-semibold text-red-900 mb-2">Colors</h4>
                <div className="space-y-2">
                  <div>
                    <span className="text-xs text-green-600 font-medium">Lucky:</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {result.remedies.colors.lucky.map((color, index) => (
                        <span key={index} className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded">
                          {color}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="text-xs text-red-600 font-medium">Avoid:</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {result.remedies.colors.avoid.map((color, index) => (
                        <span key={index} className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded">
                          {color}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {result.remedies.favorable && (
              <>
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-blue-900 mb-2">Lucky Days</h4>
                  <div className="flex flex-wrap gap-1">
                    {result.remedies.favorable.days.map((day, index) => (
                      <span key={index} className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
                        {day}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="bg-purple-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-purple-900 mb-2">Numbers & Directions</h4>
                  <div className="space-y-2">
                    <div>
                      <span className="text-xs text-gray-600">Numbers:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {result.remedies.favorable.numbers.map((number, index) => (
                          <span key={index} className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded">
                            {number}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <span className="text-xs text-gray-600">Directions:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {result.remedies.favorable.directions.map((direction, index) => (
                          <span key={index} className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded">
                            {direction}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )
    }
  ];

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg p-6 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Your Astrological Analysis</h1>
            <p className="text-purple-100">
              Comprehensive insights based on your birth chart
            </p>
          </div>
          <div className="flex space-x-2">
            <button className="p-2 bg-white/20 rounded-lg hover:bg-white/30 transition-colors">
              <Download className="h-5 w-5" />
            </button>
            <button className="p-2 bg-white/20 rounded-lg hover:bg-white/30 transition-colors">
              <Share className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Expandable Sections */}
      <div className="space-y-4">
        {sections.map((section, index) => (
          <div key={index} className="bg-white rounded-lg shadow-sm border">
            <button
              onClick={() => toggleSection(Object.keys(expandedSections)[index])}
              className={`w-full px-6 py-4 text-left flex items-center justify-between hover:bg-gray-50 transition-colors`}
            >
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-lg bg-${section.color}-100 text-${section.color}-600`}>
                  {section.icon}
                </div>
                <h3 className="text-lg font-semibold text-gray-900">{section.title}</h3>
              </div>
              {section.isExpanded ? (
                <ChevronUp className="h-5 w-5 text-gray-400" />
              ) : (
                <ChevronDown className="h-5 w-5 text-gray-400" />
              )}
            </button>
            
            {section.isExpanded && (
              <div className="px-6 pb-6">
                <div className="border-t pt-4">
                  {section.content}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Analysis Info */}
      <div className="mt-8 bg-gray-50 rounded-lg p-4">
        <div className="flex items-center justify-between text-sm text-gray-600">
          <div>
            <span>Analysis completed: {new Date(analysis.updated_at).toLocaleString()}</span>
          </div>
          <div>
            <span>Analysis ID: {analysis.id}</span>
          </div>
        </div>
      </div>
    </div>
  );
};