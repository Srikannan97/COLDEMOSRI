import React, { useState, useEffect } from 'react';
import { 
  Hand, 
  Heart, 
  Brain, 
  Star, 
  TrendingUp, 
  Users, 
  Shield, 
  Calendar,
  Eye,
  Palette,
  Crown,
  Gem,
  ChevronDown,
  ChevronUp,
  Download,
  Share2,
  Loader
} from 'lucide-react';
import { palmistryAnalysisService, PalmistryAnalysisResult } from '../../services/palmistryAnalysis';
import { toast } from 'react-hot-toast';

interface PalmistryAnalysisResultsProps {
  analysisId?: string;
  analysis?: PalmistryAnalysisResult;
}

export const PalmistryAnalysisResults: React.FC<PalmistryAnalysisResultsProps> = ({
  analysisId,
  analysis: providedAnalysis
}) => {
  const [analysis, setAnalysis] = useState<PalmistryAnalysisResult | null>(providedAnalysis || null);
  const [loading, setLoading] = useState(!providedAnalysis && !!analysisId);
  const [error, setError] = useState<string | null>(null);
  const [expandedSections, setExpandedSections] = useState<{[key: string]: boolean}>({
    palmFeatures: true,
    majorLines: true,
    personality: false,
    relationships: false,
    career: false,
    health: false,
    spirituality: false,
    timing: false,
    remedies: false
  });

  useEffect(() => {
    const fetchAnalysis = async () => {
      if (!analysisId || providedAnalysis) return;

      try {
        const result = await palmistryAnalysisService.getAnalysisById(analysisId);
        if (result) {
          setAnalysis(result);
        } else {
          setError('Analysis not found');
        }
      } catch (error) {
        console.error('Error fetching analysis:', error);
        setError('Failed to load analysis');
        toast.error('Failed to load palmistry analysis');
      } finally {
        setLoading(false);
      }
    };

    fetchAnalysis();
  }, [analysisId, providedAnalysis]);

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const handleDownload = () => {
    if (!analysis || !analysis.aiAnalysisResult) return;
    
    const dataStr = JSON.stringify(analysis.aiAnalysisResult, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `palmistry-analysis-${analysis.id}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    toast.success('Analysis downloaded successfully');
  };

  const handleShare = async () => {
    if (!analysis) return;

    const shareText = `My palmistry analysis reveals: ${analysis.aiAnalysisResult?.summary?.substring(0, 200)}...`;
    const shareUrl = window.location.href;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'My Palmistry Analysis',
          text: shareText,
          url: shareUrl,
        });
      } catch (error) {
        console.log('Error sharing:', error);
      }
    } else {
      // Fallback to copying to clipboard
      await navigator.clipboard.writeText(`${shareText}\n\n${shareUrl}`);
      toast.success('Analysis link copied to clipboard');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader className="h-8 w-8 animate-spin text-amber-500" />
        <span className="ml-3 text-gray-600">Loading palmistry analysis...</span>
      </div>
    );
  }

  if (error || !analysis) {
    return (
      <div className="text-center py-12">
        <div className="text-red-500 text-lg font-semibold mb-2">
          {error || 'Analysis not found'}
        </div>
        <p className="text-gray-600">
          Please try again or contact support if the problem persists.
        </p>
      </div>
    );
  }

  if (analysis.status !== 'completed' || !analysis.aiAnalysisResult) {
    return (
      <div className="text-center py-12">
        <div className="text-amber-500 text-lg font-semibold mb-2">
          Analysis {analysis.status === 'processing' ? 'In Progress' : 'Not Complete'}
        </div>
        <p className="text-gray-600">
          {analysis.status === 'processing' 
            ? 'Your palmistry analysis is being processed. Please check back soon.'
            : 'Analysis is not yet complete. Please try submitting again.'
          }
        </p>
      </div>
    );
  }

  const result = analysis.aiAnalysisResult;

  const SectionCard: React.FC<{
    title: string;
    icon: React.ReactNode;
    children: React.ReactNode;
    sectionKey: string;
    defaultExpanded?: boolean;
  }> = ({ title, icon, children, sectionKey, defaultExpanded = false }) => {
    const isExpanded = expandedSections[sectionKey] ?? defaultExpanded;
    
    return (
      <div className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-200">
        <button
          onClick={() => toggleSection(sectionKey)}
          className="w-full px-6 py-4 flex items-center justify-between bg-gradient-to-r from-amber-50 to-orange-50 hover:from-amber-100 hover:to-orange-100 transition-colors"
        >
          <div className="flex items-center space-x-3">
            <div className="text-amber-600">{icon}</div>
            <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          </div>
          {isExpanded ? (
            <ChevronUp className="h-5 w-5 text-gray-500" />
          ) : (
            <ChevronDown className="h-5 w-5 text-gray-500" />
          )}
        </button>
        {isExpanded && (
          <div className="p-6">
            {children}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-amber-600 to-orange-600 rounded-lg shadow-lg text-white p-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Hand className="h-8 w-8" />
            <div>
              <h1 className="text-3xl font-bold">Your Palmistry Analysis</h1>
              <p className="text-amber-100 mt-2">
                Completed on {new Date(analysis.createdAt).toLocaleDateString()}
              </p>
              <div className="flex items-center mt-2 space-x-4">
                <div className="flex items-center space-x-1">
                  <Eye className="h-4 w-4" />
                  <span className="text-sm">Confidence: {result.confidence}%</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Hand className="h-4 w-4" />
                  <span className="text-sm">{analysis.handPhotos.length} Photos Analyzed</span>
                </div>
              </div>
            </div>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={handleDownload}
              className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
            >
              <Download className="h-4 w-4" />
              <span>Download</span>
            </button>
            <button
              onClick={handleShare}
              className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
            >
              <Share2 className="h-4 w-4" />
              <span>Share</span>
            </button>
          </div>
        </div>
      </div>

      {/* Hand Photos */}\n      {analysis.handPhotos && analysis.handPhotos.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Hand className="h-5 w-5 text-amber-600 mr-2" />
            Analyzed Hand Photos
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {analysis.handPhotos.map((photo, index) => (
              <div key={index} className="relative">
                <img
                  src={photo.url}
                  alt={`${photo.handType} hand`}
                  className="w-full h-64 object-cover rounded-lg"
                />
                <div className="absolute bottom-2 left-2 bg-black/70 text-white px-2 py-1 rounded text-sm capitalize">
                  {photo.handType} Hand
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Summary */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Star className="h-5 w-5 text-amber-600 mr-2" />
          Reading Summary
        </h3>
        <p className="text-gray-700 leading-relaxed">
          {result.summary}
        </p>
      </div>

      {/* Palm Features */}
      <SectionCard
        title="Palm Features & Basic Analysis"
        icon={<Hand className="h-5 w-5" />}
        sectionKey="palmFeatures"
        defaultExpanded={true}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-semibold text-gray-900 mb-2">Hand Shape</h4>
            <div className="bg-amber-50 p-4 rounded-lg">
              <p className="font-medium text-amber-900">{result.palmFeatures.handShape.type}</p>
              <p className="text-gray-700 mt-2">{result.palmFeatures.handShape.interpretation}</p>
              <div className="mt-3">
                <p className="text-sm font-medium text-gray-700">Key Traits:</p>
                <ul className="text-sm text-gray-600 mt-1">
                  {result.palmFeatures.handShape.personality.map((trait, i) => (
                    <li key={i} className="flex items-center">
                      <span className="w-1 h-1 bg-amber-500 rounded-full mr-2"></span>
                      {trait}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 mb-2">Finger Analysis</h4>
            <div className="bg-orange-50 p-4 rounded-lg">
              <p className="font-medium text-orange-900">{result.palmFeatures.fingerAnalysis.length}</p>
              <p className="text-gray-700 mt-2">{result.palmFeatures.fingerAnalysis.interpretation}</p>
              <div className="mt-3">
                <p className="text-sm font-medium text-gray-700">Characteristics:</p>
                <ul className="text-sm text-gray-600 mt-1">
                  {result.palmFeatures.fingerAnalysis.characteristics.map((char, i) => (
                    <li key={i} className="flex items-center">
                      <span className="w-1 h-1 bg-orange-500 rounded-full mr-2"></span>
                      {char}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 mb-2">Palm Texture</h4>
            <div className="bg-yellow-50 p-4 rounded-lg">
              <p className="font-medium text-yellow-900">{result.palmFeatures.palmTexture.type}</p>
              <p className="text-gray-700 mt-2">{result.palmFeatures.palmTexture.meaning}</p>
              <div className="mt-3">
                <p className="text-sm font-medium text-gray-700">Associated Traits:</p>
                <ul className="text-sm text-gray-600 mt-1">
                  {result.palmFeatures.palmTexture.traits.map((trait, i) => (
                    <li key={i} className="flex items-center">
                      <span className="w-1 h-1 bg-yellow-500 rounded-full mr-2"></span>
                      {trait}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 mb-2">Dominant Hand</h4>
            <div className="bg-green-50 p-4 rounded-lg">
              <p className="text-gray-700">{result.palmFeatures.dominantHand.significance}</p>
              <p className="text-gray-700 mt-2">{result.palmFeatures.dominantHand.activeVsPassive}</p>
            </div>
          </div>
        </div>
      </SectionCard>

      {/* Major Lines */}
      <SectionCard
        title="Major Palm Lines"
        icon={<TrendingUp className="h-5 w-5" />}
        sectionKey="majorLines"
        defaultExpanded={true}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Life Line */}
          <div className="border border-green-200 rounded-lg p-4">
            <h4 className="font-semibold text-green-800 mb-3 flex items-center">
              <Shield className="h-4 w-4 mr-2" />
              Life Line
            </h4>
            <div className="space-y-3">
              <div>
                <p className="text-sm font-medium text-gray-700">Quality & Length:</p>
                <p className="text-gray-600">{result.majorLines.lifeLine.quality} - {result.majorLines.lifeLine.length}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Interpretation:</p>
                <p className="text-gray-600">{result.majorLines.lifeLine.interpretation}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Health & Vitality:</p>
                <p className="text-gray-600">{result.majorLines.lifeLine.meaning.health}</p>
              </div>
              {result.majorLines.lifeLine.meaning.lifeEvents.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-gray-700">Key Life Events:</p>
                  <ul className="text-sm text-gray-600 mt-1">
                    {result.majorLines.lifeLine.meaning.lifeEvents.map((event, i) => (
                      <li key={i} className="flex items-center">
                        <span className="w-1 h-1 bg-green-500 rounded-full mr-2"></span>
                        {event}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* Heart Line */}
          <div className="border border-pink-200 rounded-lg p-4">
            <h4 className="font-semibold text-pink-800 mb-3 flex items-center">
              <Heart className="h-4 w-4 mr-2" />
              Heart Line
            </h4>
            <div className="space-y-3">
              <div>
                <p className="text-sm font-medium text-gray-700">Quality & Path:</p>
                <p className="text-gray-600">{result.majorLines.heartLine.quality} - {result.majorLines.heartLine.path}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Interpretation:</p>
                <p className="text-gray-600">{result.majorLines.heartLine.interpretation}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Emotional Nature:</p>
                <p className="text-gray-600">{result.majorLines.heartLine.meaning.emotionalNature}</p>
              </div>
              {result.majorLines.heartLine.meaning.loveStyle.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-gray-700">Love Style:</p>
                  <ul className="text-sm text-gray-600 mt-1">
                    {result.majorLines.heartLine.meaning.loveStyle.map((style, i) => (
                      <li key={i} className="flex items-center">
                        <span className="w-1 h-1 bg-pink-500 rounded-full mr-2"></span>
                        {style}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* Head Line */}
          <div className="border border-blue-200 rounded-lg p-4">
            <h4 className="font-semibold text-blue-800 mb-3 flex items-center">
              <Brain className="h-4 w-4 mr-2" />
              Head Line
            </h4>
            <div className="space-y-3">
              <div>
                <p className="text-sm font-medium text-gray-700">Quality & Direction:</p>
                <p className="text-gray-600">{result.majorLines.headLine.quality} - {result.majorLines.headLine.direction}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Interpretation:</p>
                <p className="text-gray-600">{result.majorLines.headLine.interpretation}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Mental Approach:</p>
                <p className="text-gray-600">{result.majorLines.headLine.meaning.mentalApproach}</p>
              </div>
              {result.majorLines.headLine.meaning.intellectualTraits.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-gray-700">Intellectual Traits:</p>
                  <ul className="text-sm text-gray-600 mt-1">
                    {result.majorLines.headLine.meaning.intellectualTraits.map((trait, i) => (
                      <li key={i} className="flex items-center">
                        <span className="w-1 h-1 bg-blue-500 rounded-full mr-2"></span>
                        {trait}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* Fate Line */}
          <div className="border border-purple-200 rounded-lg p-4">
            <h4 className="font-semibold text-purple-800 mb-3 flex items-center">
              <Star className="h-4 w-4 mr-2" />
              Fate Line
            </h4>
            <div className="space-y-3">
              <div>
                <p className="text-sm font-medium text-gray-700">Presence & Quality:</p>
                <p className="text-gray-600">{result.majorLines.fateLine.presence} - {result.majorLines.fateLine.quality}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Interpretation:</p>
                <p className="text-gray-600">{result.majorLines.fateLine.interpretation}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Career Path:</p>
                <p className="text-gray-600">{result.majorLines.fateLine.meaning.careerPath}</p>
              </div>
              {result.majorLines.fateLine.meaning.lifePurpose.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-gray-700">Life Purpose:</p>
                  <ul className="text-sm text-gray-600 mt-1">
                    {result.majorLines.fateLine.meaning.lifePurpose.map((purpose, i) => (
                      <li key={i} className="flex items-center">
                        <span className="w-1 h-1 bg-purple-500 rounded-full mr-2"></span>
                        {purpose}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </SectionCard>

      {/* Personality */}
      <SectionCard
        title="Personality Analysis"
        icon={<Users className="h-5 w-5" />}
        sectionKey="personality"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Core Traits</h4>
            <div className="space-y-2">
              {result.personality.coreTraits.map((trait, i) => (
                <div key={i} className="bg-blue-50 px-3 py-2 rounded-lg">
                  <span className="text-blue-800">{trait}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Strengths</h4>
            <div className="space-y-2">
              {result.personality.strengths.map((strength, i) => (
                <div key={i} className="bg-green-50 px-3 py-2 rounded-lg">
                  <span className="text-green-800">{strength}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Growth Areas</h4>
            <div className="space-y-2">
              {result.personality.challenges.map((challenge, i) => (
                <div key={i} className="bg-yellow-50 px-3 py-2 rounded-lg">
                  <span className="text-yellow-800">{challenge}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg">
          <h4 className="font-semibold text-gray-900 mb-2">Temperament</h4>
          <p className="text-gray-700">{result.personality.temperament}</p>
        </div>
      </SectionCard>

      {/* Relationships */}
      <SectionCard
        title="Relationships & Love"
        icon={<Heart className="h-5 w-5" />}
        sectionKey="relationships"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Love Compatibility</h4>
            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium text-gray-700">Relationship Style:</p>
                <p className="text-gray-600">{result.relationships.loveCompatibility.relationshipStyle}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Best Matches:</p>
                <div className="flex flex-wrap gap-2 mt-1">
                  {result.relationships.loveCompatibility.bestMatches.map((match, i) => (
                    <span key={i} className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs">
                      {match}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Potential Challenges:</p>
                <ul className="text-sm text-gray-600 mt-1">
                  {result.relationships.loveCompatibility.challenges.map((challenge, i) => (
                    <li key={i} className="flex items-center">
                      <span className="w-1 h-1 bg-red-500 rounded-full mr-2"></span>
                      {challenge}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Marriage & Partnership</h4>
            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium text-gray-700">Timing:</p>
                <p className="text-gray-600">{result.relationships.marriage.timing}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Marriage Indicators:</p>
                <ul className="text-sm text-gray-600 mt-1">
                  {result.relationships.marriage.indicators.map((indicator, i) => (
                    <li key={i} className="flex items-center">
                      <span className="w-1 h-1 bg-pink-500 rounded-full mr-2"></span>
                      {indicator}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Ideal Partner Traits:</p>
                <div className="flex flex-wrap gap-2 mt-1">
                  {result.relationships.marriage.partnerTraits.map((trait, i) => (
                    <span key={i} className="bg-pink-100 text-pink-800 px-2 py-1 rounded-full text-xs">
                      {trait}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </SectionCard>

      {/* Career */}
      <SectionCard
        title="Career & Professional Life"
        icon={<Crown className="h-5 w-5" />}
        sectionKey="career"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Natural Talents</h4>
            <div className="space-y-2">
              {result.career.naturalTalents.map((talent, i) => (
                <div key={i} className="bg-indigo-50 px-3 py-2 rounded-lg">
                  <span className="text-indigo-800">{talent}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Ideal Professions</h4>
            <div className="space-y-2">
              {result.career.idealProfessions.map((profession, i) => (
                <div key={i} className="bg-blue-50 px-3 py-2 rounded-lg">
                  <span className="text-blue-800">{profession}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Leadership</h4>
            <div className="space-y-3">
              <div>
                <p className="text-sm font-medium text-gray-700">Potential:</p>
                <p className="text-gray-600">{result.career.leadership.potential}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Style:</p>
                <p className="text-gray-600">{result.career.leadership.style}</p>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Financial Approach</h4>
            <div className="space-y-3">
              <div>
                <p className="text-sm font-medium text-gray-700">Money Attitude:</p>
                <p className="text-gray-600">{result.career.financial.approach}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Success Indicators:</p>
                <ul className="text-sm text-gray-600 mt-1">
                  {result.career.financial.indicators.map((indicator, i) => (
                    <li key={i} className="flex items-center">
                      <span className="w-1 h-1 bg-green-500 rounded-full mr-2"></span>
                      {indicator}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </SectionCard>

      {/* Health */}
      <SectionCard
        title="Health & Wellness"
        icon={<Shield className="h-5 w-5" />}
        sectionKey="health"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Constitution</h4>
            <p className="text-gray-700 mb-4">{result.health.constitution}</p>
            
            <h5 className="font-medium text-gray-800 mb-2">Strengths</h5>
            <div className="space-y-1">
              {result.health.strengths.map((strength, i) => (
                <div key={i} className="flex items-center">
                  <span className="w-1 h-1 bg-green-500 rounded-full mr-2"></span>
                  <span className="text-sm text-gray-600">{strength}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Areas to Monitor</h4>
            <div className="space-y-1 mb-4">
              {result.health.vulnerabilities.map((vulnerability, i) => (
                <div key={i} className="flex items-center">
                  <span className="w-1 h-1 bg-yellow-500 rounded-full mr-2"></span>
                  <span className="text-sm text-gray-600">{vulnerability}</span>
                </div>
              ))}
            </div>

            <h5 className="font-medium text-gray-800 mb-2">Wellness Recommendations</h5>
            <div className="space-y-1">
              {result.health.wellness.recommendations.map((rec, i) => (
                <div key={i} className="flex items-center">
                  <span className="w-1 h-1 bg-blue-500 rounded-full mr-2"></span>
                  <span className="text-sm text-gray-600">{rec}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </SectionCard>

      {/* Spirituality */}
      <SectionCard
        title="Spiritual Path & Development"
        icon={<Star className="h-5 w-5" />}
        sectionKey="spirituality"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Spiritual Path</h4>
            <p className="text-gray-700 mb-4">{result.spirituality.path}</p>
            
            <h5 className="font-medium text-gray-800 mb-2">Spiritual Gifts</h5>
            <div className="space-y-2">
              {result.spirituality.gifts.map((gift, i) => (
                <div key={i} className="bg-purple-50 px-3 py-2 rounded-lg">
                  <span className="text-purple-800">{gift}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Recommended Practices</h4>
            <div className="space-y-2">
              {result.spirituality.practices.map((practice, i) => (
                <div key={i} className="bg-indigo-50 px-3 py-2 rounded-lg">
                  <span className="text-indigo-800">{practice}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </SectionCard>

      {/* Timing */}
      <SectionCard
        title="Life Timing & Cycles"
        icon={<Calendar className="h-5 w-5" />}
        sectionKey="timing"
      >
        <div className="space-y-6">
          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Current Period</h4>
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-lg">
              <p className="font-medium text-indigo-900 mb-2">{result.timing.currentPeriod.phase}</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-700">Current Opportunities:</p>
                  <ul className="text-sm text-gray-600 mt-1">
                    {result.timing.currentPeriod.opportunities.map((opp, i) => (
                      <li key={i} className="flex items-center">
                        <span className="w-1 h-1 bg-green-500 rounded-full mr-2"></span>
                        {opp}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700">Current Challenges:</p>
                  <ul className="text-sm text-gray-600 mt-1">
                    {result.timing.currentPeriod.challenges.map((challenge, i) => (
                      <li key={i} className="flex items-center">
                        <span className="w-1 h-1 bg-red-500 rounded-full mr-2"></span>
                        {challenge}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {result.timing.upcoming && result.timing.upcoming.length > 0 && (
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Upcoming Periods</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {result.timing.upcoming.map((period, i) => (
                  <div key={i} className="border border-gray-200 p-4 rounded-lg">
                    <p className="font-medium text-gray-900">{period.timeframe}</p>
                    <p className="text-sm text-gray-700 mt-1">{period.focus}</p>
                    <p className="text-xs text-gray-600 mt-2">{period.significance}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </SectionCard>

      {/* Remedies */}
      <SectionCard
        title="Remedies & Recommendations"
        icon={<Gem className="h-5 w-5" />}
        sectionKey="remedies"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Gemstones */}
          {result.remedies.gemstones && result.remedies.gemstones.length > 0 && (
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Recommended Gemstones</h4>
              <div className="space-y-3">
                {result.remedies.gemstones.map((gem, i) => (
                  <div key={i} className="border border-purple-200 p-3 rounded-lg">
                    <p className="font-medium text-purple-900">{gem.stone}</p>
                    <p className="text-sm text-gray-700 mt-1">Wear on: {gem.finger}</p>
                    <p className="text-sm text-gray-700">Best day to start: {gem.day}</p>
                    <div className="mt-2">
                      <p className="text-xs font-medium text-gray-700">Benefits:</p>
                      <ul className="text-xs text-gray-600 mt-1">
                        {gem.benefits.map((benefit, j) => (
                          <li key={j} className="flex items-center">
                            <span className="w-1 h-1 bg-purple-400 rounded-full mr-1"></span>
                            {benefit}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Colors */}
          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Color Therapy</h4>
            <div className="space-y-3">
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Favorable Colors:</p>
                <div className="flex flex-wrap gap-2">
                  {result.remedies.colors.favorable.map((color, i) => (
                    <span key={i} className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs">
                      {color}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Colors to Minimize:</p>
                <div className="flex flex-wrap gap-2">
                  {result.remedies.colors.avoid.map((color, i) => (
                    <span key={i} className="bg-red-100 text-red-800 px-2 py-1 rounded-full text-xs">
                      {color}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Practices */}
          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Beneficial Practices</h4>
            <div className="space-y-3">
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Daily:</p>
                <ul className="text-sm text-gray-600">
                  {result.remedies.practices.daily.map((practice, i) => (
                    <li key={i} className="flex items-center">
                      <span className="w-1 h-1 bg-blue-500 rounded-full mr-2"></span>
                      {practice}
                    </li>
                  ))}
                </ul>
              </div>
              {result.remedies.practices.weekly.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Weekly:</p>
                  <ul className="text-sm text-gray-600">
                    {result.remedies.practices.weekly.map((practice, i) => (
                      <li key={i} className="flex items-center">
                        <span className="w-1 h-1 bg-green-500 rounded-full mr-2"></span>
                        {practice}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mantras */}
        {result.remedies.mantras && result.remedies.mantras.length > 0 && (
          <div className="mt-6">
            <h4 className="font-semibold text-gray-900 mb-3">Beneficial Mantras</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {result.remedies.mantras.map((mantra, i) => (
                <div key={i} className="bg-yellow-50 p-3 rounded-lg">
                  <p className="text-yellow-800 text-sm font-medium">{mantra}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </SectionCard>
    </div>
  );
};