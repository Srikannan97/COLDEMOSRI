/**
 * PersonalityPredictions — Renders predictions from MBTI, Psychological, and Values analyses
 *
 * Shows prediction cards grouped by category with source attribution,
 * confidence meters, and timeframes.
 */

import React, { useState } from 'react';
import {
  TrendingUp,
  Heart,
  Activity,
  Sparkles,
  DollarSign,
  ChevronDown,
  ChevronRight,
  Brain,
  Fingerprint,
  Scale,
  Layers
} from 'lucide-react';
import type { PersonalityPrediction } from '../../lib/janam-patri-service';

interface Props {
  personalityPredictions: PersonalityPrediction[];
  vedicPredictions: string[];
  combinedInsights: string[];
}

const CATEGORY_META: Record<string, { label: string; icon: React.ElementType; color: string; bgColor: string }> = {
  career:        { label: 'Career & Profession', icon: TrendingUp, color: 'text-blue-600', bgColor: 'bg-blue-50 dark:bg-blue-900/20' },
  relationships: { label: 'Relationships & Love', icon: Heart, color: 'text-pink-600', bgColor: 'bg-pink-50 dark:bg-pink-900/20' },
  health:        { label: 'Health & Wellness', icon: Activity, color: 'text-green-600', bgColor: 'bg-green-50 dark:bg-green-900/20' },
  spiritual:     { label: 'Spiritual Growth', icon: Sparkles, color: 'text-purple-600', bgColor: 'bg-purple-50 dark:bg-purple-900/20' },
  financial:     { label: 'Financial Outlook', icon: DollarSign, color: 'text-amber-600', bgColor: 'bg-amber-50 dark:bg-amber-900/20' },
};

const SOURCE_ICONS: Record<string, React.ElementType> = {
  MBTI: Brain,
  Psychological: Fingerprint,
  Values: Scale,
  Combined: Layers,
};

const PersonalityPredictions: React.FC<Props> = ({ personalityPredictions, vedicPredictions, combinedInsights }) => {
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set(['career', 'relationships']));

  const toggleCategory = (cat: string) => {
    setExpandedCategories(prev => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  };

  // Group predictions by category
  const grouped = personalityPredictions.reduce<Record<string, PersonalityPrediction[]>>((acc, p) => {
    (acc[p.category] = acc[p.category] || []).push(p);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      {/* Personality-based predictions by category */}
      {Object.entries(CATEGORY_META).map(([cat, meta]) => {
        const preds = grouped[cat];
        if (!preds || preds.length === 0) return null;
        const isExpanded = expandedCategories.has(cat);
        const Icon = meta.icon;

        return (
          <div key={cat} className={`rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden ${meta.bgColor}`}>
            <button
              onClick={() => toggleCategory(cat)}
              className="w-full flex items-center justify-between px-5 py-4 text-left"
            >
              <div className="flex items-center gap-3">
                <Icon className={`h-5 w-5 ${meta.color}`} />
                <span className="font-semibold text-gray-900 dark:text-white">{meta.label}</span>
                <span className="text-xs text-gray-500 dark:text-gray-400 bg-white/60 dark:bg-gray-800/60 px-2 py-0.5 rounded-full">
                  {preds.length} prediction{preds.length > 1 ? 's' : ''}
                </span>
              </div>
              {isExpanded ? <ChevronDown className="h-4 w-4 text-gray-400" /> : <ChevronRight className="h-4 w-4 text-gray-400" />}
            </button>

            {isExpanded && (
              <div className="px-5 pb-5 space-y-3">
                {preds.map((pred, idx) => {
                  const SrcIcon = SOURCE_ICONS[pred.source] || Layers;
                  return (
                    <div key={idx} className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm border border-gray-100 dark:border-gray-700">
                      <p className="text-sm text-gray-800 dark:text-gray-200 leading-relaxed">{pred.prediction}</p>
                      <div className="flex items-center gap-4 mt-3 text-xs text-gray-500 dark:text-gray-400">
                        <span className="flex items-center gap-1">
                          <SrcIcon className="h-3.5 w-3.5" />
                          {pred.source}
                        </span>
                        <span>Timeframe: {pred.timeframe}</span>
                        <span className="flex items-center gap-1">
                          Confidence:
                          <span className="inline-block w-16 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                            <span
                              className={`block h-full rounded-full ${pred.confidence >= 0.8 ? 'bg-green-500' : pred.confidence >= 0.6 ? 'bg-amber-500' : 'bg-red-400'}`}
                              style={{ width: `${pred.confidence * 100}%` }}
                            />
                          </span>
                          {Math.round(pred.confidence * 100)}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}

      {/* Vedic-based predictions */}
      {vedicPredictions.length > 0 && (
        <div className="rounded-xl border border-orange-200 dark:border-orange-800 bg-orange-50 dark:bg-orange-900/20 overflow-hidden">
          <div className="px-5 py-4 flex items-center gap-3">
            <Sparkles className="h-5 w-5 text-orange-600" />
            <span className="font-semibold text-gray-900 dark:text-white">Vedic Predictions</span>
          </div>
          <div className="px-5 pb-5 space-y-2">
            {vedicPredictions.map((pred, idx) => (
              <div key={idx} className="bg-white dark:bg-gray-800 rounded-lg p-3 shadow-sm border border-gray-100 dark:border-gray-700">
                <p className="text-sm text-gray-800 dark:text-gray-200 leading-relaxed">{pred}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Combined insights */}
      {combinedInsights.length > 0 && (
        <div className="rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-900/20 overflow-hidden">
          <div className="px-5 py-4 flex items-center gap-3">
            <Layers className="h-5 w-5 text-purple-600" />
            <span className="font-semibold text-gray-900 dark:text-white">Integrated Insights</span>
            <span className="text-xs text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-900/40 px-2 py-0.5 rounded-full">
              Multi-source analysis
            </span>
          </div>
          <div className="px-5 pb-5 space-y-2">
            {combinedInsights.map((insight, idx) => (
              <div key={idx} className="bg-white dark:bg-gray-800 rounded-lg p-3 shadow-sm border border-gray-100 dark:border-gray-700">
                <p className="text-sm text-gray-800 dark:text-gray-200 leading-relaxed">{insight}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default PersonalityPredictions;
