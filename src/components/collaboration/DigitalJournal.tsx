import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Book, Heart, Share2, Lock, Eye, EyeOff, Sparkles, TrendingUp, MessageSquare, Calendar, Tag } from 'lucide-react';
import { JournalEntry, ReflectionPrompt, MoodTracking } from '../../types/collaboration';
import { useSupabase } from '../../lib/database';

interface DigitalJournalProps {
  coupleId: string;
  userId: string;
  partnerId: string;
  onInsightGenerated?: (insight: string) => void;
  onMoodTracked?: (mood: MoodTracking) => void;
}

export const DigitalJournal: React.FC<DigitalJournalProps> = ({
  coupleId,
  userId,
  partnerId,
  onInsightGenerated,
  onMoodTracked
}) => {
  const { supabase } = useSupabase();
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [prompts, setPrompts] = useState<ReflectionPrompt[]>([]);
  const [selectedPrompt, setSelectedPrompt] = useState<ReflectionPrompt | null>(null);
  const [newEntry, setNewEntry] = useState<Partial<JournalEntry>>({});
  const [showNewEntry, setShowNewEntry] = useState(false);
  const [filter, setFilter] = useState<'all' | 'mine' | 'shared' | 'prompted'>('all');
  const [moodRating, setMoodRating] = useState<number>(5);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadEntries();
    loadPrompts();
  }, [coupleId, userId]);

  const loadEntries = async () => {
    try {
      const { data, error } = await supabase
        .from('journal_entries')
        .select('*')
        .eq('couple_id', coupleId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setEntries(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load journal entries');
    }
  };

  const loadPrompts = async () => {
    try {
      setLoading(true);
      // Load reflection prompts (could be from API or database)
      const defaultPrompts: ReflectionPrompt[] = [
        {
          id: '1',
          category: 'gratitude',
          question: 'What three things about your partner are you most grateful for today?',
          followUpQuestions: [
            'How did these qualities impact your day?',
            'Have you expressed this gratitude to them?'
          ],
          estimatedTime: 10,
          difficulty: 'easy',
          requiresPartnerInput: false,
          isPersonalized: false
        },
        {
          id: '2',
          category: 'communication',
          question: 'Describe a recent conversation that brought you closer together.',
          followUpQuestions: [
            'What made this conversation special?',
            'How can you create more moments like this?'
          ],
          estimatedTime: 15,
          difficulty: 'medium',
          requiresPartnerInput: true,
          isPersonalized: false
        },
        {
          id: '3',
          category: 'growth',
          question: 'What\'s one area of your relationship you\'d like to strengthen?',
          followUpQuestions: [
            'What specific steps could you take together?',
            'How would this change benefit both of you?'
          ],
          estimatedTime: 20,
          difficulty: 'challenging',
          requiresPartnerInput: false,
          isPersonalized: true
        },
        {
          id: '4',
          category: 'dreams',
          question: 'Share a dream or goal you both have for your future together.',
          followUpQuestions: [
            'What would achieving this mean to you?',
            'What\'s the first step you could take?'
          ],
          estimatedTime: 15,
          difficulty: 'medium',
          requiresPartnerInput: true,
          isPersonalized: false
        },
        {
          id: '5',
          category: 'intimacy',
          question: 'When do you feel most emotionally connected to your partner?',
          followUpQuestions: [
            'How can you create more of these moments?',
            'What barriers might prevent this connection?'
          ],
          estimatedTime: 15,
          difficulty: 'medium',
          requiresPartnerInput: false,
          isPersonalized: true
        },
        {
          id: '6',
          category: 'conflict',
          question: 'Think about a recent disagreement. What did you learn from it?',
          followUpQuestions: [
            'How did you both handle the situation?',
            'What would you do differently next time?'
          ],
          estimatedTime: 20,
          difficulty: 'challenging',
          requiresPartnerInput: false,
          isPersonalized: false
        }
      ];
      
      setPrompts(defaultPrompts);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load prompts');
    } finally {
      setLoading(false);
    }
  };

  const createEntry = async (entryData: Partial<JournalEntry>) => {
    try {
      const entry: JournalEntry = {
        id: crypto.randomUUID(),
        coupleId,
        authorId: userId,
        type: entryData.type || 'individual',
        title: entryData.title || '',
        content: entryData.content || '',
        isShared: entryData.isShared || false,
        shareRequestSent: false,
        shareApproved: false,
        promptId: entryData.promptId,
        promptQuestion: selectedPrompt?.question,
        createdAt: new Date(),
        updatedAt: new Date(),
        moodRating: moodRating,
        tags: entryData.tags || [],
        relatedGoals: entryData.relatedGoals || [],
        sentimentScore: Math.random() * 10, // Mock AI sentiment analysis
        keyThemes: generateKeyThemes(entryData.content || ''),
        aiInsights: await generateAIInsights(entryData.content || '')
      };

      const { error } = await supabase
        .from('journal_entries')
        .insert([entry]);

      if (error) throw error;

      // Track mood if provided
      if (moodRating && onMoodTracked) {
        const moodData: MoodTracking = {
          id: crypto.randomUUID(),
          coupleId,
          userId,
          overallMood: moodRating,
          relationshipSatisfaction: moodRating,
          communicationQuality: moodRating + Math.floor(Math.random() * 3) - 1,
          intimacyLevel: moodRating + Math.floor(Math.random() * 3) - 1,
          stressLevel: 10 - moodRating,
          date: new Date(),
          notes: `From journal entry: ${entry.title}`,
          correlatedGoals: entryData.relatedGoals || [],
          relationshipHealthImpact: moodRating > 6 ? Math.random() * 2 : -Math.random() * 2,
          weeklyTrend: 'stable',
          monthlyTrend: 'stable',
          comparedToPrevious: 0
        };
        onMoodTracked(moodData);
      }

      await loadEntries();
      setShowNewEntry(false);
      setNewEntry({});
      setSelectedPrompt(null);
      
      if (entry.aiInsights && onInsightGenerated) {
        onInsightGenerated(entry.aiInsights);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create journal entry');
    }
  };

  const requestShare = async (entryId: string) => {
    try {
      const entry = entries.find(e => e.id === entryId);
      if (!entry) return;

      const updatedEntry = {
        ...entry,
        shareRequestSent: true,
        updatedAt: new Date()
      };

      const { error } = await supabase
        .from('journal_entries')
        .update(updatedEntry)
        .eq('id', entryId);

      if (error) throw error;
      await loadEntries();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to request share');
    }
  };

  const approveShare = async (entryId: string) => {
    try {
      const entry = entries.find(e => e.id === entryId);
      if (!entry) return;

      const updatedEntry = {
        ...entry,
        isShared: true,
        shareApproved: true,
        sharedDate: new Date(),
        updatedAt: new Date()
      };

      const { error } = await supabase
        .from('journal_entries')
        .update(updatedEntry)
        .eq('id', entryId);

      if (error) throw error;
      await loadEntries();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to approve share');
    }
  };

  const generateKeyThemes = (content: string): string[] => {
    // Simple keyword extraction (in production, use proper NLP)
    const themes = [];
    const lowerContent = content.toLowerCase();
    
    if (lowerContent.includes('grateful') || lowerContent.includes('thankful')) themes.push('gratitude');
    if (lowerContent.includes('challenge') || lowerContent.includes('difficult')) themes.push('growth');
    if (lowerContent.includes('love') || lowerContent.includes('happy')) themes.push('positive emotion');
    if (lowerContent.includes('communication') || lowerContent.includes('talk')) themes.push('communication');
    if (lowerContent.includes('goal') || lowerContent.includes('future')) themes.push('goals & aspirations');
    if (lowerContent.includes('stress') || lowerContent.includes('worry')) themes.push('stress');
    
    return themes;
  };

  const generateAIInsights = async (content: string): Promise<string> => {
    // Mock AI insights (in production, integrate with actual AI service)
    const insights = [
      'This entry shows strong emotional awareness and reflection.',
      'Consider exploring these feelings further with your partner.',
      'Your gratitude practice is having a positive impact on your relationship.',
      'This suggests an opportunity for deeper communication.',
      'Your growth mindset is evident in this reflection.'
    ];
    
    return insights[Math.floor(Math.random() * insights.length)];
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      gratitude: 'bg-green-50 text-green-600 border-green-200',
      communication: 'bg-blue-50 text-blue-600 border-blue-200',
      growth: 'bg-purple-50 text-purple-600 border-purple-200',
      dreams: 'bg-pink-50 text-pink-600 border-pink-200',
      intimacy: 'bg-red-50 text-red-600 border-red-200',
      conflict: 'bg-orange-50 text-orange-600 border-orange-200'
    };
    return colors[category as keyof typeof colors] || 'bg-gray-50 text-gray-600 border-gray-200';
  };

  const getMoodEmoji = (rating: number) => {
    if (rating <= 2) return '😢';
    if (rating <= 4) return '😕';
    if (rating <= 6) return '😐';
    if (rating <= 8) return '😊';
    return '😍';
  };

  const filteredEntries = entries.filter(entry => {
    switch (filter) {
      case 'mine': return entry.authorId === userId;
      case 'shared': return entry.isShared;
      case 'prompted': return entry.type === 'prompted';
      default: return true;
    }
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <Book className="text-pink-500" />
            Digital Journal
          </h2>
          <p className="text-gray-600 mt-1">Reflect, share, and grow together</p>
        </div>
        <div className="flex gap-3">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as typeof filter)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500"
          >
            <option value="all">All Entries</option>
            <option value="mine">My Entries</option>
            <option value="shared">Shared</option>
            <option value="prompted">Prompted</option>
          </select>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowNewEntry(true)}
            className="bg-gradient-to-r from-pink-500 to-purple-600 text-white px-6 py-3 rounded-xl font-medium flex items-center gap-2 shadow-lg"
          >
            <Heart size={20} />
            New Entry
          </motion.button>
        </div>
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl"
        >
          {error}
        </motion.div>
      )}

      {/* Reflection Prompts */}
      <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Sparkles className="text-purple-500" />
          Reflection Prompts
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {prompts.slice(0, 3).map((prompt) => (
            <motion.div
              key={prompt.id}
              whileHover={{ scale: 1.02 }}
              onClick={() => {
                setSelectedPrompt(prompt);
                setNewEntry({ type: 'prompted', promptId: prompt.id });
                setShowNewEntry(true);
              }}
              className={`p-4 rounded-xl border cursor-pointer hover:shadow-md transition-all ${getCategoryColor(prompt.category)}`}
            >
              <div className="font-medium mb-2">{prompt.category}</div>
              <div className="text-sm mb-3">{prompt.question}</div>
              <div className="flex justify-between items-center text-xs">
                <span>{prompt.estimatedTime} min</span>
                <span className="capitalize">{prompt.difficulty}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Journal Entries */}
      <div className="space-y-4">
        <AnimatePresence>
          {filteredEntries.map((entry) => (
            <motion.div
              key={entry.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-white rounded-2xl p-6 shadow-lg border hover:shadow-xl transition-all"
            >
              {/* Entry Header */}
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    {entry.title && (
                      <h3 className="font-semibold text-gray-900">{entry.title}</h3>
                    )}
                    {entry.type === 'prompted' && (
                      <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded-full">
                        Prompted
                      </span>
                    )}
                    {entry.isShared && (
                      <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full flex items-center gap-1">
                        <Share2 size={12} />
                        Shared
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-gray-500 flex items-center gap-4">
                    <span className="flex items-center gap-1">
                      <Calendar size={14} />
                      {new Date(entry.createdAt).toLocaleDateString()}
                    </span>
                    <span className="flex items-center gap-1">
                      {getMoodEmoji(entry.moodRating || 5)}
                      Mood: {entry.moodRating}/10
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {entry.authorId === userId && !entry.isShared && !entry.shareRequestSent && (
                    <button
                      onClick={() => requestShare(entry.id)}
                      className="p-2 text-gray-400 hover:text-pink-500 transition-colors"
                      title="Request to share"
                    >
                      <Share2 size={16} />
                    </button>
                  )}
                  {entry.authorId !== userId && entry.shareRequestSent && !entry.shareApproved && (
                    <button
                      onClick={() => approveShare(entry.id)}
                      className="px-3 py-1 bg-green-100 text-green-700 text-xs rounded-full hover:bg-green-200"
                    >
                      Approve Share
                    </button>
                  )}
                  <div className="p-2 text-gray-400">
                    {entry.isShared ? <Eye size={16} /> : <EyeOff size={16} />}
                  </div>
                </div>
              </div>

              {/* Prompt Question */}
              {entry.promptQuestion && (
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 mb-4">
                  <div className="text-purple-700 font-medium text-sm mb-1">Reflection Prompt:</div>
                  <div className="text-purple-600 text-sm">{entry.promptQuestion}</div>
                </div>
              )}

              {/* Entry Content */}
              <div className="mb-4">
                <p className="text-gray-700 whitespace-pre-wrap">{entry.content}</p>
              </div>

              {/* Key Themes */}
              {entry.keyThemes && entry.keyThemes.length > 0 && (
                <div className="mb-4">
                  <div className="flex flex-wrap gap-2">
                    {entry.keyThemes.map((theme, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full flex items-center gap-1"
                      >
                        <Tag size={12} />
                        {theme}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* AI Insights */}
              {entry.aiInsights && (
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-3 mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="text-purple-500" size={16} />
                    <span className="text-purple-700 font-medium text-sm">AI Insight</span>
                  </div>
                  <p className="text-purple-600 text-sm">{entry.aiInsights}</p>
                </div>
              )}

              {/* Entry Footer */}
              <div className="flex justify-between items-center text-sm text-gray-500 pt-4 border-t border-gray-100">
                <div className="flex items-center gap-4">
                  <span>By: {entry.authorId === userId ? 'You' : 'Your Partner'}</span>
                  {entry.sentimentScore && (
                    <div className="flex items-center gap-1">
                      <TrendingUp size={14} />
                      Sentiment: {entry.sentimentScore.toFixed(1)}
                    </div>
                  )}
                </div>
                {entry.shareRequestSent && !entry.shareApproved && (
                  <span className="text-amber-600">Share pending approval</span>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {filteredEntries.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-12"
        >
          <Book size={64} className="text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-medium text-gray-600 mb-2">No entries yet</h3>
          <p className="text-gray-500 mb-6">Start your relationship journey with your first entry</p>
          <button
            onClick={() => setShowNewEntry(true)}
            className="bg-gradient-to-r from-pink-500 to-purple-600 text-white px-6 py-3 rounded-xl font-medium"
          >
            Write Your First Entry
          </button>
        </motion.div>
      )}

      {/* New Entry Modal */}
      <AnimatePresence>
        {showNewEntry && (
          <NewEntryModal
            prompt={selectedPrompt}
            onSubmit={createEntry}
            onCancel={() => {
              setShowNewEntry(false);
              setNewEntry({});
              setSelectedPrompt(null);
              setMoodRating(5);
            }}
            moodRating={moodRating}
            onMoodChange={setMoodRating}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

// New Entry Modal Component
interface NewEntryModalProps {
  prompt?: ReflectionPrompt | null;
  onSubmit: (entry: Partial<JournalEntry>) => void;
  onCancel: () => void;
  moodRating: number;
  onMoodChange: (rating: number) => void;
}

const NewEntryModal: React.FC<NewEntryModalProps> = ({
  prompt,
  onSubmit,
  onCancel,
  moodRating,
  onMoodChange
}) => {
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    isShared: false,
    tags: [] as string[],
    relatedGoals: [] as string[]
  });
  const [newTag, setNewTag] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      type: prompt ? 'prompted' : 'individual',
      promptId: prompt?.id
    });
  };

  const addTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, newTag.trim()]
      }));
      setNewTag('');
    }
  };

  const removeTag = (tag: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t !== tag)
    }));
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
      onClick={onCancel}
    >
      <motion.form
        initial={{ scale: 0.95 }}
        animate={{ scale: 1 }}
        exit={{ scale: 0.95 }}
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto space-y-4"
      >
        <h3 className="text-xl font-bold text-gray-900 mb-4">
          {prompt ? 'Reflection Entry' : 'New Journal Entry'}
        </h3>

        {/* Reflection Prompt */}
        {prompt && (
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-4">
            <div className="text-purple-700 font-medium mb-2">Reflection Question:</div>
            <div className="text-purple-600 mb-3">{prompt.question}</div>
            {prompt.followUpQuestions.length > 0 && (
              <div>
                <div className="text-purple-700 font-medium text-sm mb-2">Consider:</div>
                <ul className="text-purple-600 text-sm space-y-1">
                  {prompt.followUpQuestions.map((q, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="text-purple-400 mt-1">•</span>
                      {q}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Mood Rating */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            How are you feeling? ({moodRating}/10)
          </label>
          <div className="flex items-center gap-4">
            <input
              type="range"
              min="1"
              max="10"
              value={moodRating}
              onChange={(e) => onMoodChange(parseInt(e.target.value))}
              className="flex-1"
            />
            <span className="text-2xl">
              {moodRating <= 2 ? '😢' : moodRating <= 4 ? '😕' : moodRating <= 6 ? '😐' : moodRating <= 8 ? '😊' : '😍'}
            </span>
          </div>
        </div>

        {/* Title */}
        {!prompt && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Title (optional)
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              placeholder="Give your entry a title..."
            />
          </div>
        )}

        {/* Content */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Your Reflection
          </label>
          <textarea
            required
            value={formData.content}
            onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
            rows={8}
            placeholder={prompt ? "Take your time to reflect on the question above..." : "What's on your mind?"}
          />
        </div>

        {/* Tags */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Tags
          </label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              placeholder="Add a tag..."
            />
            <button
              type="button"
              onClick={addTag}
              className="px-4 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200"
            >
              Add
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {formData.tags.map((tag) => (
              <span
                key={tag}
                className="px-2 py-1 bg-blue-100 text-blue-700 text-sm rounded-full flex items-center gap-1 cursor-pointer"
                onClick={() => removeTag(tag)}
              >
                {tag}
                <span className="text-blue-400 hover:text-blue-600">×</span>
              </span>
            ))}
          </div>
        </div>

        {/* Sharing Options */}
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="shareEntry"
            checked={formData.isShared}
            onChange={(e) => setFormData(prev => ({ ...prev, isShared: e.target.checked }))}
            className="rounded border-gray-300 text-pink-500 focus:ring-pink-500"
          />
          <label htmlFor="shareEntry" className="text-sm text-gray-700">
            Share immediately with partner
          </label>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 pt-4">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-1 px-4 py-2 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-lg hover:from-pink-600 hover:to-purple-700"
          >
            {formData.isShared ? 'Create & Share' : 'Create Entry'}
          </button>
        </div>
      </motion.form>
    </motion.div>
  );
};

export default DigitalJournal;