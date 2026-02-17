/**
 * JanamPatriReport — Comprehensive Birth Chart & Life Report
 *
 * Main report combining all 9 analysis modalities into a single
 * printable, collapsible-section report. Follows the expandable-section
 * pattern from AstroAnalysisResults.tsx.
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  Star,
  User,
  Sun,
  Moon,
  Activity,
  Heart,
  Brain,
  Scale,
  PenTool,
  Mic,
  Sparkles,
  Shield,
  ChevronDown,
  ChevronRight,
  Loader,
  AlertTriangle,
  Printer,
  RefreshCw,
  Hash,
  Hand,
  Eye
} from 'lucide-react';
import BirthChartVisualization from './BirthChartVisualization';
import PersonalityPredictions from './PersonalityPredictions';
import { generateJanamPatri, VEDIC_SIGNS, BHAVA_NAMES } from '../../lib/janam-patri-service';
import type { ComprehensiveJanamPatri, VedicChartData } from '../../lib/janam-patri-service';

interface Props {
  userId: string;
}

type SectionId = 'chart' | 'vedic' | 'numerology' | 'palmistry' | 'mbti' | 'psychological' | 'values' | 'handwriting' | 'voice' | 'predictions' | 'remedies';

const SECTIONS: Array<{ id: SectionId; label: string; icon: React.ElementType }> = [
  { id: 'chart', label: 'Birth Chart (Kundali)', icon: Star },
  { id: 'vedic', label: 'Vedic Analysis', icon: Sun },
  { id: 'numerology', label: 'Numerology', icon: Hash },
  { id: 'palmistry', label: 'Palmistry (Hast Rekha)', icon: Hand },
  { id: 'mbti', label: 'MBTI Personality', icon: Brain },
  { id: 'psychological', label: 'Psychological Profile', icon: Activity },
  { id: 'values', label: 'Values Analysis', icon: Scale },
  { id: 'handwriting', label: 'Handwriting (Graphology)', icon: PenTool },
  { id: 'voice', label: 'Voice Analysis (Swar Vigyan)', icon: Mic },
  { id: 'predictions', label: 'Integrated Predictions', icon: Sparkles },
  { id: 'remedies', label: 'Remedies & Guidance', icon: Shield },
];

const JanamPatriReport: React.FC<Props> = ({ userId }) => {
  const [report, setReport] = useState<ComprehensiveJanamPatri | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedSections, setExpandedSections] = useState<Set<SectionId>>(
    new Set(['chart', 'vedic', 'predictions'])
  );

  const loadReport = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await generateJanamPatri(userId);
      setReport(data);
    } catch (err: any) {
      console.error('Failed to generate Janam Patri:', err);
      setError(err.message || 'Failed to generate report');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => { loadReport(); }, [loadReport]);

  const toggleSection = (id: SectionId) => {
    setExpandedSections(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const handlePrint = () => {
    // Expand all sections before printing
    setExpandedSections(new Set(SECTIONS.map(s => s.id)));
    setTimeout(() => window.print(), 300);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-gray-500 dark:text-gray-400">
        <Loader className="h-8 w-8 animate-spin mb-3" />
        <p className="text-sm">Generating your comprehensive Janam Patri...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <AlertTriangle className="h-8 w-8 text-amber-500 mb-3" />
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">{error}</p>
        <button onClick={loadReport} className="px-4 py-2 bg-teal-600 text-white rounded-lg text-sm hover:bg-teal-700 flex items-center gap-2">
          <RefreshCw className="h-4 w-4" /> Retry
        </button>
      </div>
    );
  }

  if (!report) return null;

  const { personalDetails, vedicAnalysis, numerology, palmistry, mbti, psychological, values, handwriting, voice, predictions, remedies } = report;

  return (
    <div className="space-y-6 print:space-y-4">
      {/* Header */}
      <div className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 rounded-2xl p-6 border border-amber-200 dark:border-amber-800">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Star className="h-6 w-6 text-amber-500" />
              Janam Patri — Comprehensive Life Report
            </h2>
            <div className="mt-2 space-y-1 text-sm text-gray-600 dark:text-gray-400">
              <p><span className="font-medium">Name:</span> {personalDetails.name}</p>
              {personalDetails.dateOfBirth && <p><span className="font-medium">Date of Birth:</span> {personalDetails.dateOfBirth}</p>}
              {personalDetails.timeOfBirth && <p><span className="font-medium">Time of Birth:</span> {personalDetails.timeOfBirth}</p>}
              {personalDetails.placeOfBirth && <p><span className="font-medium">Place of Birth:</span> {personalDetails.placeOfBirth}</p>}
              <p className="text-xs text-gray-400">Generated: {new Date(report.generatedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
            </div>
          </div>
          <div className="flex gap-2 print:hidden">
            <button onClick={handlePrint} className="px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-1.5 text-gray-700 dark:text-gray-300">
              <Printer className="h-4 w-4" /> Print
            </button>
            <button onClick={loadReport} className="px-3 py-2 bg-amber-600 text-white rounded-lg text-sm hover:bg-amber-700 flex items-center gap-1.5">
              <RefreshCw className="h-4 w-4" /> Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Sections */}
      {SECTIONS.map(({ id, label, icon: Icon }) => {
        const isExpanded = expandedSections.has(id);
        const hasData = sectionHasData(id, report);

        return (
          <div key={id} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden print:break-inside-avoid">
            <button
              onClick={() => toggleSection(id)}
              className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Icon className={`h-5 w-5 ${hasData ? 'text-amber-500' : 'text-gray-400'}`} />
                <span className="font-semibold text-gray-900 dark:text-white">{label}</span>
                {!hasData && (
                  <span className="text-xs text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded-full">Not yet completed</span>
                )}
              </div>
              {isExpanded ? <ChevronDown className="h-4 w-4 text-gray-400" /> : <ChevronRight className="h-4 w-4 text-gray-400" />}
            </button>

            {isExpanded && (
              <div className="px-6 pb-6 border-t border-gray-100 dark:border-gray-700 pt-4">
                {renderSection(id, report)}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ─── Section data check ─────────────────────────────────────────

function sectionHasData(id: SectionId, report: ComprehensiveJanamPatri): boolean {
  switch (id) {
    case 'chart':
    case 'vedic': return !!report.vedicAnalysis;
    case 'numerology': return !!report.numerology;
    case 'palmistry': return !!report.palmistry;
    case 'mbti': return !!report.mbti;
    case 'psychological': return !!report.psychological;
    case 'values': return !!report.values;
    case 'handwriting': return !!report.handwriting;
    case 'voice': return !!report.voice;
    case 'predictions': return report.predictions.personalityBased.length > 0 || report.predictions.vedicBased.length > 0;
    case 'remedies': return report.remedies.gemstones.length > 0 || report.remedies.mantras.length > 0;
    default: return false;
  }
}

// ─── Section renderers ──────────────────────────────────────────

function renderSection(id: SectionId, report: ComprehensiveJanamPatri): React.ReactNode {
  switch (id) {
    case 'chart': return renderChartSection(report.vedicAnalysis);
    case 'vedic': return renderVedicSection(report.vedicAnalysis);
    case 'numerology': return renderNumerologySection(report.numerology);
    case 'palmistry': return renderSimpleSection(report.palmistry, 'palmistry');
    case 'mbti': return renderMBTISection(report.mbti);
    case 'psychological': return renderPsychologicalSection(report.psychological);
    case 'values': return renderValuesSection(report.values);
    case 'handwriting': return renderSimpleSection(report.handwriting, 'handwriting');
    case 'voice': return renderSimpleSection(report.voice, 'voice');
    case 'predictions': return <PersonalityPredictions personalityPredictions={report.predictions.personalityBased} vedicPredictions={report.predictions.vedicBased} combinedInsights={report.predictions.combined} />;
    case 'remedies': return renderRemediesSection(report.remedies);
    default: return null;
  }
}

function renderChartSection(vedic: VedicChartData | null) {
  if (!vedic) return <IncompleteNotice modality="Vedic astrology birth data" />;
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="text-center">
        <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-1">North Indian Kundali</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Ascendant: <span className="font-medium text-amber-600">{vedic.ascendant.sign}</span> ({VEDIC_SIGNS[vedic.ascendant.signIndex]?.english}) at {vedic.ascendant.degree}° | Nakshatra: {vedic.ascendant.nakshatra} (Pada {vedic.ascendant.pada})
        </p>
      </div>
      <BirthChartVisualization chart={vedic} size={380} />
      <p className="text-xs text-gray-400 dark:text-gray-500 text-center max-w-md">
        Hover over each house to see sign, lord, and planet details. Planets shown in green (benefic), red (malefic), and blue (neutral).
      </p>
    </div>
  );
}

function renderVedicSection(vedic: VedicChartData | null) {
  if (!vedic) return <IncompleteNotice modality="Vedic astrology birth data" />;
  return (
    <div className="space-y-6">
      {/* Core signs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <InfoCard label="Ascendant (Lagna)" value={`${vedic.ascendant.sign} (${VEDIC_SIGNS[vedic.ascendant.signIndex]?.english})`} sub={`${vedic.ascendant.nakshatra} Pada ${vedic.ascendant.pada}`} icon={Star} />
        <InfoCard label="Sun Sign" value={`${vedic.sunSign.sign} (${vedic.sunSign.english})`} sub="Soul nature" icon={Sun} />
        <InfoCard label="Moon Sign" value={`${vedic.moonSign.sign} (${vedic.moonSign.english})`} sub="Emotional nature" icon={Moon} />
      </div>

      {/* Planetary positions table */}
      <div>
        <h4 className="font-semibold text-sm text-gray-700 dark:text-gray-300 mb-2">Planetary Positions (Graha Sthiti)</h4>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400">
                <th className="text-left py-2 pr-4">Planet</th>
                <th className="text-left py-2 pr-4">Sign</th>
                <th className="text-right py-2 pr-4">Degree</th>
                <th className="text-left py-2 pr-4">Nakshatra</th>
                <th className="text-center py-2 pr-4">House</th>
                <th className="text-left py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(vedic.planets).map(([name, pos]) => (
                <tr key={name} className="border-b border-gray-100 dark:border-gray-800">
                  <td className="py-2 pr-4 font-medium text-gray-800 dark:text-gray-200">{name}</td>
                  <td className="py-2 pr-4 text-gray-600 dark:text-gray-400">{pos.sign}</td>
                  <td className="py-2 pr-4 text-right text-gray-600 dark:text-gray-400">{pos.degree}°</td>
                  <td className="py-2 pr-4 text-gray-600 dark:text-gray-400">{pos.nakshatra} (P{pos.pada})</td>
                  <td className="py-2 pr-4 text-center text-gray-600 dark:text-gray-400">{pos.house}</td>
                  <td className="py-2">
                    {pos.exalted && <span className="text-green-600 text-xs font-medium mr-1">Exalted</span>}
                    {pos.debilitated && <span className="text-red-500 text-xs font-medium mr-1">Debilitated</span>}
                    {pos.ownSign && <span className="text-blue-600 text-xs font-medium mr-1">Own Sign</span>}
                    {pos.retrograde && <span className="text-amber-500 text-xs font-medium">(R)</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Yogas */}
      {vedic.yogas.length > 0 && (
        <div>
          <h4 className="font-semibold text-sm text-gray-700 dark:text-gray-300 mb-2">Yogas Identified</h4>
          <div className="space-y-2">
            {vedic.yogas.map((yoga, idx) => (
              <div key={idx} className="bg-amber-50 dark:bg-amber-900/20 rounded-lg p-3 border border-amber-200 dark:border-amber-800">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-amber-800 dark:text-amber-300">{yoga.name}</span>
                  <span className={`text-xs px-1.5 py-0.5 rounded ${yoga.strength === 'very_strong' ? 'bg-green-100 text-green-700' : yoga.strength === 'strong' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'}`}>
                    {yoga.strength}
                  </span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{yoga.description}</p>
                <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">Effects: {yoga.effects.join(', ')}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Current Dasha */}
      <div className="bg-teal-50 dark:bg-teal-900/20 rounded-lg p-4 border border-teal-200 dark:border-teal-800">
        <h4 className="font-semibold text-teal-800 dark:text-teal-300 text-sm">Current Vimshottari Dasha</h4>
        <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">
          <span className="font-medium">Mahadasha:</span> {vedic.currentDasha.mainLord} |
          <span className="font-medium"> Antardasha:</span> {vedic.currentDasha.subLord}
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
          Period: {vedic.currentDasha.startDate} to {vedic.currentDasha.endDate} | Remaining: {vedic.currentDasha.remaining}
        </p>
      </div>
    </div>
  );
}

function renderNumerologySection(num: ComprehensiveJanamPatri['numerology']) {
  if (!num) return <IncompleteNotice modality="numerology data" />;
  const numbers = [
    { label: 'Life Path Number', value: num.lifePath, desc: 'Your core purpose and life direction' },
    { label: 'Expression Number', value: num.expression, desc: 'Your natural talents and abilities' },
    { label: 'Soul Urge Number', value: num.soulUrge, desc: 'Your inner desires and motivations' },
    { label: 'Personality Number', value: num.personality, desc: 'How others perceive you' },
  ];
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {numbers.map(n => (
          <div key={n.label} className="text-center bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4 border border-purple-200 dark:border-purple-800">
            <div className="text-3xl font-bold text-purple-700 dark:text-purple-300">{n.value || '—'}</div>
            <div className="font-medium text-sm text-gray-700 dark:text-gray-300 mt-1">{n.label}</div>
            <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{n.desc}</div>
          </div>
        ))}
      </div>
      {num.interpretations && Object.keys(num.interpretations).length > 0 && (
        <div className="space-y-2">
          {Object.entries(num.interpretations).map(([key, interp]) => (
            <p key={key} className="text-sm text-gray-700 dark:text-gray-300">
              <span className="font-medium capitalize">{key.replace(/_/g, ' ')}:</span> {interp}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

function renderMBTISection(mbti: ComprehensiveJanamPatri['mbti']) {
  if (!mbti) return <IncompleteNotice modality="MBTI personality assessment" />;
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="text-4xl font-bold text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/20 rounded-xl px-6 py-3 border border-teal-200 dark:border-teal-800">
          {mbti.type}
        </div>
        <div>
          <p className="text-sm text-gray-600 dark:text-gray-400">Your MBTI personality type</p>
          {mbti.cognitiveFunctions.length > 0 && (
            <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
              Cognitive functions: {mbti.cognitiveFunctions.join(' → ')}
            </p>
          )}
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {mbti.strengths.length > 0 && (
          <div>
            <h5 className="font-medium text-sm text-green-700 dark:text-green-400 mb-1">Strengths</h5>
            <ul className="list-disc list-inside text-sm text-gray-600 dark:text-gray-400 space-y-0.5">
              {mbti.strengths.map((s, i) => <li key={i}>{s}</li>)}
            </ul>
          </div>
        )}
        {mbti.growthAreas.length > 0 && (
          <div>
            <h5 className="font-medium text-sm text-amber-700 dark:text-amber-400 mb-1">Growth Areas</h5>
            <ul className="list-disc list-inside text-sm text-gray-600 dark:text-gray-400 space-y-0.5">
              {mbti.growthAreas.map((s, i) => <li key={i}>{s}</li>)}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

function renderPsychologicalSection(psych: ComprehensiveJanamPatri['psychological']) {
  if (!psych) return <IncompleteNotice modality="psychological assessment" />;
  const traits = [
    { key: 'openness', label: 'Openness' },
    { key: 'conscientiousness', label: 'Conscientiousness' },
    { key: 'extraversion', label: 'Extraversion' },
    { key: 'agreeableness', label: 'Agreeableness' },
    { key: 'neuroticism', label: 'Neuroticism' },
  ];
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <InfoCard label="Attachment Style" value={psych.attachmentStyle || 'N/A'} sub="Relational pattern" icon={Heart} />
        <InfoCard label="Communication" value={psych.communicationPattern || 'N/A'} sub="Interaction style" icon={Activity} />
      </div>
      {psych.bigFive && Object.keys(psych.bigFive).length > 0 && (
        <div>
          <h5 className="font-medium text-sm text-gray-700 dark:text-gray-300 mb-2">Big Five (OCEAN) Traits</h5>
          <div className="space-y-2">
            {traits.map(({ key, label }) => {
              const val = psych.bigFive[key] ?? psych.bigFive[label] ?? 0;
              return (
                <div key={key} className="flex items-center gap-3">
                  <span className="w-32 text-sm text-gray-600 dark:text-gray-400">{label}</span>
                  <div className="flex-1 h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div className="h-full bg-teal-500 rounded-full transition-all" style={{ width: `${Math.min(val, 100)}%` }} />
                  </div>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300 w-10 text-right">{Math.round(val)}%</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
      {psych.emotionalIntelligence > 0 && (
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 border border-blue-200 dark:border-blue-800">
          <span className="text-sm text-gray-700 dark:text-gray-300">
            <span className="font-medium">Emotional Intelligence:</span> {psych.emotionalIntelligence}%
          </span>
        </div>
      )}
    </div>
  );
}

function renderValuesSection(vals: ComprehensiveJanamPatri['values']) {
  if (!vals) return <IncompleteNotice modality="values assessment" />;
  return (
    <div className="space-y-4">
      {vals.topValues.length > 0 && (
        <div>
          <h5 className="font-medium text-sm text-gray-700 dark:text-gray-300 mb-2">Your Top Values</h5>
          <div className="flex flex-wrap gap-2">
            {vals.topValues.map((v, i) => (
              <span key={i} className="px-3 py-1.5 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300 rounded-full text-sm font-medium border border-emerald-200 dark:border-emerald-800">
                {i + 1}. {v}
              </span>
            ))}
          </div>
        </div>
      )}
      {vals.valueScores && Object.keys(vals.valueScores).length > 0 && (
        <div>
          <h5 className="font-medium text-sm text-gray-700 dark:text-gray-300 mb-2">Value Category Scores</h5>
          <div className="space-y-2">
            {Object.entries(vals.valueScores).map(([cat, score]) => (
              <div key={cat} className="flex items-center gap-3">
                <span className="w-40 text-sm text-gray-600 dark:text-gray-400 capitalize">{cat.replace(/_/g, ' ')}</span>
                <div className="flex-1 h-2.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${Math.min(Number(score), 100)}%` }} />
                </div>
                <span className="text-sm text-gray-600 dark:text-gray-400 w-10 text-right">{Math.round(Number(score))}%</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function renderSimpleSection(data: { completed: boolean; keyFindings?: string[]; traits?: string[] } | null, type: string) {
  if (!data) return <IncompleteNotice modality={type} />;
  const items = data.keyFindings || data.traits || [];
  return (
    <div>
      <p className="text-sm text-green-600 dark:text-green-400 font-medium mb-2">Analysis completed</p>
      {items.length > 0 && (
        <ul className="list-disc list-inside text-sm text-gray-700 dark:text-gray-300 space-y-1">
          {items.map((item, idx) => <li key={idx}>{item}</li>)}
        </ul>
      )}
    </div>
  );
}

function renderRemediesSection(remedies: ComprehensiveJanamPatri['remedies']) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {remedies.gemstones.length > 0 && (
        <div className="bg-rose-50 dark:bg-rose-900/20 rounded-lg p-4 border border-rose-200 dark:border-rose-800">
          <h5 className="font-medium text-sm text-rose-700 dark:text-rose-300 mb-2">Recommended Gemstones</h5>
          <ul className="list-disc list-inside text-sm text-gray-700 dark:text-gray-300 space-y-1">
            {remedies.gemstones.map((g, i) => <li key={i}>{g}</li>)}
          </ul>
        </div>
      )}
      {remedies.mantras.length > 0 && (
        <div className="bg-orange-50 dark:bg-orange-900/20 rounded-lg p-4 border border-orange-200 dark:border-orange-800">
          <h5 className="font-medium text-sm text-orange-700 dark:text-orange-300 mb-2">Healing Mantras</h5>
          <ul className="list-disc list-inside text-sm text-gray-700 dark:text-gray-300 space-y-1">
            {remedies.mantras.map((m, i) => <li key={i}>{m}</li>)}
          </ul>
        </div>
      )}
      {remedies.colors.length > 0 && (
        <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-lg p-4 border border-indigo-200 dark:border-indigo-800">
          <h5 className="font-medium text-sm text-indigo-700 dark:text-indigo-300 mb-2">Auspicious Colours</h5>
          <ul className="list-disc list-inside text-sm text-gray-700 dark:text-gray-300 space-y-1">
            {remedies.colors.map((c, i) => <li key={i}>{c}</li>)}
          </ul>
        </div>
      )}
      {remedies.auspiciousDates.length > 0 && (
        <div className="bg-teal-50 dark:bg-teal-900/20 rounded-lg p-4 border border-teal-200 dark:border-teal-800">
          <h5 className="font-medium text-sm text-teal-700 dark:text-teal-300 mb-2">Auspicious Days</h5>
          <ul className="list-disc list-inside text-sm text-gray-700 dark:text-gray-300 space-y-1">
            {remedies.auspiciousDates.map((d, i) => <li key={i}>{d}</li>)}
          </ul>
        </div>
      )}
    </div>
  );
}

// ─── Helper Components ──────────────────────────────────────────

function InfoCard({ label, value, sub, icon: Icon }: { label: string; value: string; sub: string; icon: React.ElementType }) {
  return (
    <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 border border-gray-200 dark:border-gray-600">
      <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mb-1">
        <Icon className="h-3.5 w-3.5" /> {label}
      </div>
      <div className="font-bold text-gray-900 dark:text-white">{value}</div>
      <div className="text-xs text-gray-500 dark:text-gray-400">{sub}</div>
    </div>
  );
}

function IncompleteNotice({ modality }: { modality: string }) {
  return (
    <div className="text-center py-6 text-gray-500 dark:text-gray-400">
      <Eye className="h-8 w-8 mx-auto mb-2 opacity-40" />
      <p className="text-sm">Complete your <span className="font-medium">{modality}</span> to unlock this section.</p>
      <p className="text-xs mt-1 opacity-75">Navigate to your Personal Analysis tab to begin.</p>
    </div>
  );
}

export default JanamPatriReport;
