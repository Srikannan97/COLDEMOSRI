import { useState, useEffect } from 'react';
import { ArrowLeft, Heart, Users, Lightbulb, TrendingUp, TriangleAlert as AlertTriangle, Send, Check } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { calculateCompatibility, gradeColor } from '../lib/compatibility';
import { ProgressRing } from '../components/ui/ProgressRing';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Avatar } from '../components/ui/Avatar';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import type { Profile, Page, CompatibilityResult } from '../types';

interface CompatibilityViewProps {
  myProfile: Profile;
  targetId: string;
  onNavigate: (page: Page) => void;
}

export function CompatibilityView({ myProfile, targetId, onNavigate }: CompatibilityViewProps) {
  const [target, setTarget] = useState<Profile | null>(null);
  const [result, setResult] = useState<CompatibilityResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [connectionStatus, setConnectionStatus] = useState<'none' | 'pending' | 'accepted' | 'declined'>('none');
  const [connecting, setConnecting] = useState(false);
  const [note, setNote] = useState('');
  const [noteSaved, setNoteSaved] = useState(false);
  const [savingNote, setSavingNote] = useState(false);
  const [activeTab, setActiveTab] = useState<'breakdown' | 'tips' | 'notes'>('breakdown');

  useEffect(() => {
    async function load() {
      const [profileRes, connRes, noteRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', targetId).maybeSingle(),
        supabase
          .from('connections')
          .select('status')
          .or(`sender_id.eq.${myProfile.id},receiver_id.eq.${myProfile.id}`)
          .or(`sender_id.eq.${targetId},receiver_id.eq.${targetId}`)
          .maybeSingle(),
        supabase
          .from('relationship_notes')
          .select('content')
          .eq('user_id', myProfile.id)
          .eq('partner_id', targetId)
          .maybeSingle(),
      ]);

      if (profileRes.data) {
        const p = profileRes.data as Profile;
        setTarget(p);
        setResult(calculateCompatibility(myProfile, p));
      }
      if (connRes.data) setConnectionStatus(connRes.data.status as typeof connectionStatus);
      if (noteRes.data) setNote(noteRes.data.content);
      setLoading(false);
    }
    load();
  }, [myProfile, targetId]);

  async function handleConnect() {
    setConnecting(true);
    const { error } = await supabase
      .from('connections')
      .upsert({ sender_id: myProfile.id, receiver_id: targetId, status: 'pending' });
    if (!error) setConnectionStatus('pending');
    setConnecting(false);
  }

  async function handleSaveNote() {
    setSavingNote(true);
    await supabase.from('relationship_notes').upsert({
      user_id: myProfile.id,
      partner_id: targetId,
      content: note,
    });
    setSavingNote(false);
    setNoteSaved(true);
    setTimeout(() => setNoteSaved(false), 2500);
  }

  if (loading) return <LoadingSpinner className="min-h-screen" />;
  if (!target || !result) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500">Profile not found.</p>
        <Button variant="ghost" className="mt-4" onClick={() => onNavigate({ name: 'browse' })}>
          Back to Discover
        </Button>
      </div>
    );
  }

  const dimEntries = Object.entries(result.dimensions) as [string, typeof result.dimensions.goals][];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      {/* Back */}
      <button
        onClick={() => onNavigate({ name: 'browse' })}
        className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-8 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Discover
      </button>

      {/* Header card */}
      <Card className="p-8 mb-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          {/* Avatars */}
          <div className="flex items-center gap-3">
            <Avatar name={myProfile.display_name} seed={myProfile.avatar_seed} size="xl" />
            <div className="flex flex-col items-center gap-1">
              <Heart className="w-5 h-5 text-primary-400 fill-primary-400" />
              <div className="w-px h-4 bg-primary-200" />
            </div>
            <Avatar name={target.display_name} seed={target.avatar_seed} size="xl" />
          </div>

          {/* Info */}
          <div className="flex-1 text-center sm:text-left">
            <h1 className="font-display text-2xl font-bold text-gray-900 mb-0.5">
              {myProfile.display_name} &amp; {target.display_name}
            </h1>
            <p className="text-gray-400 text-sm mb-3">
              {target.age ? `${target.age} · ` : ''}{target.gender}
              {target.relationship_goal ? ` · ${target.relationship_goal}` : ''}
            </p>
            <p className={`text-sm font-semibold ${gradeColor(result.grade)}`}>
              {result.gradeLabel}
            </p>
            {target.bio && (
              <p className="text-sm text-gray-500 mt-2 leading-relaxed max-w-md">{target.bio}</p>
            )}
            <div className="flex flex-wrap gap-1.5 mt-3">
              {target.interests.slice(0, 5).map((i) => (
                <Badge key={i} variant="gray">{i}</Badge>
              ))}
            </div>
          </div>

          {/* Score ring */}
          <div className="flex flex-col items-center gap-3">
            <ProgressRing
              score={result.overall}
              size={140}
              strokeWidth={11}
              label={result.gradeLabel}
              animate
            />
            <ConnectionButton
              status={connectionStatus}
              onConnect={handleConnect}
              loading={connecting}
            />
          </div>
        </div>
      </Card>

      {/* Tabs */}
      <div className="flex gap-1 bg-cream-100 rounded-xl p-1 mb-6">
        {(
          [
            { key: 'breakdown', label: 'Breakdown', icon: <TrendingUp className="w-4 h-4" /> },
            { key: 'tips', label: 'Tips', icon: <Lightbulb className="w-4 h-4" /> },
            { key: 'notes', label: 'My Notes', icon: <Users className="w-4 h-4" /> },
          ] as const
        ).map((t) => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
              activeTab === t.key
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab: Breakdown */}
      {activeTab === 'breakdown' && (
        <div className="space-y-5">
          <Card className="p-6">
            <h2 className="font-display text-lg font-semibold text-gray-900 mb-5">
              Compatibility by dimension
            </h2>
            <div className="space-y-5">
              {dimEntries.map(([key, dim]) => (
                <div key={key}>
                  <ProgressBar score={dim.score} label={dim.label} animate />
                  <p className="text-xs text-gray-400 mt-1">{dim.description}</p>
                </div>
              ))}
            </div>
          </Card>

          {result.strengths.length > 0 && (
            <Card className="p-6 border-teal-100 bg-teal-50">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-6 h-6 bg-teal-100 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-3.5 h-3.5 text-teal-600" />
                </div>
                <h3 className="font-semibold text-teal-800 text-sm">Your Strengths</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {result.strengths.map((s) => (
                  <Badge key={s} variant="teal">{s}</Badge>
                ))}
              </div>
            </Card>
          )}

          {result.challenges.length > 0 && (
            <Card className="p-6 border-primary-100 bg-primary-50">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-6 h-6 bg-primary-100 rounded-lg flex items-center justify-center">
                  <AlertTriangle className="w-3.5 h-3.5 text-primary-600" />
                </div>
                <h3 className="font-semibold text-primary-800 text-sm">Areas to Nurture</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {result.challenges.map((c) => (
                  <Badge key={c} variant="rose">{c}</Badge>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}

      {/* Tab: Tips */}
      {activeTab === 'tips' && (
        <div className="space-y-4">
          <p className="text-sm text-gray-500 mb-2">
            Personalised advice for your specific compatibility profile.
          </p>
          {dimEntries.map(([key, dim]) => (
            <TipCard key={key} dim={dim} />
          ))}
        </div>
      )}

      {/* Tab: Notes */}
      {activeTab === 'notes' && (
        <Card className="p-6">
          <h2 className="font-display text-lg font-semibold text-gray-900 mb-2">Private notes</h2>
          <p className="text-sm text-gray-500 mb-4">
            Only you can see these notes. Jot down thoughts, questions, or intentions.
          </p>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={`What stood out to you about ${target.display_name}? What do you want to explore further?`}
            rows={6}
            className="w-full px-4 py-3 bg-cream-50 border border-cream-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 transition-all resize-none placeholder-gray-400 mb-4"
          />
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-400">{note.length} characters</p>
            <Button onClick={handleSaveNote} loading={savingNote} size="sm">
              {noteSaved ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Saved
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  Save notes
                </>
              )}
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}

function TipCard({ dim }: { dim: CompatibilityResult['dimensions']['goals'] }) {
  const strong = dim.score >= 75;
  const medium = dim.score >= 55;
  return (
    <Card className={`p-5 ${strong ? 'border-teal-100' : medium ? 'border-gold-100' : 'border-primary-100'}`}>
      <div className="flex items-start gap-3">
        <div
          className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 ${
            strong ? 'bg-teal-100' : medium ? 'bg-gold-100' : 'bg-primary-50'
          }`}
        >
          <Lightbulb
            className={`w-4 h-4 ${strong ? 'text-teal-600' : medium ? 'text-gold-600' : 'text-primary-600'}`}
          />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-sm font-semibold text-gray-900">{dim.label}</h3>
            <span
              className={`text-xs font-semibold ${
                strong ? 'text-teal-600' : medium ? 'text-gold-600' : 'text-primary-600'
              }`}
            >
              {dim.score}%
            </span>
          </div>
          <p className="text-sm text-gray-600 leading-relaxed">{dim.tip}</p>
        </div>
      </div>
    </Card>
  );
}

function ConnectionButton({
  status,
  onConnect,
  loading,
}: {
  status: 'none' | 'pending' | 'accepted' | 'declined';
  onConnect: () => void;
  loading: boolean;
}) {
  if (status === 'accepted') {
    return (
      <Badge variant="teal" size="md">
        <Check className="w-3 h-3 mr-1" />
        Connected
      </Badge>
    );
  }
  if (status === 'pending') {
    return <Badge variant="gold" size="md">Request sent</Badge>;
  }
  return (
    <Button size="sm" onClick={onConnect} loading={loading}>
      <Heart className="w-3.5 h-3.5" />
      Connect
    </Button>
  );
}
