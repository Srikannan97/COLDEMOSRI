import { useState } from 'react';
import { CreditCard as Edit2, Save, X, Heart, ArrowLeft } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Avatar } from '../components/ui/Avatar';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import type { Profile, Page } from '../types';

interface MyProfileProps {
  profile: Profile;
  onProfileUpdate: (p: Profile) => void;
  onNavigate: (page: Page) => void;
}

const LOVE_LANG_LABELS: Record<string, string> = {
  words: 'Words of Affirmation',
  acts: 'Acts of Service',
  gifts: 'Receiving Gifts',
  time: 'Quality Time',
  touch: 'Physical Touch',
};

const GOAL_LABELS: Record<string, string> = {
  casual: 'Casual',
  dating: 'Dating',
  serious: 'Serious Relationship',
  marriage: 'Marriage-minded',
};

export function MyProfile({ profile, onProfileUpdate, onNavigate }: MyProfileProps) {
  const [editingBio, setEditingBio] = useState(false);
  const [bioText, setBioText] = useState(profile.bio);
  const [saving, setSaving] = useState(false);

  async function saveBio() {
    setSaving(true);
    const { data, error } = await supabase
      .from('profiles')
      .update({ bio: bioText })
      .eq('id', profile.id)
      .select()
      .single();
    if (!error && data) onProfileUpdate(data as Profile);
    setSaving(false);
    setEditingBio(false);
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <button
        onClick={() => onNavigate({ name: 'dashboard' })}
        className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-8 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </button>

      {/* Profile header */}
      <Card className="p-8 mb-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          <Avatar name={profile.display_name} seed={profile.avatar_seed} size="xl" />
          <div className="flex-1 text-center sm:text-left">
            <h1 className="font-display text-2xl font-bold text-gray-900 mb-1">
              {profile.display_name}
            </h1>
            <p className="text-gray-500 text-sm mb-3">
              {profile.age ? `${profile.age} · ` : ''}{profile.gender}
              {profile.relationship_goal ? ` · ${GOAL_LABELS[profile.relationship_goal] ?? profile.relationship_goal}` : ''}
            </p>

            {editingBio ? (
              <div>
                <textarea
                  value={bioText}
                  onChange={(e) => setBioText(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 bg-cream-50 border border-cream-200 rounded-xl text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary-400"
                />
                <div className="flex gap-2 mt-2">
                  <Button size="sm" loading={saving} onClick={saveBio}>
                    <Save className="w-3.5 h-3.5" />
                    Save
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => { setEditingBio(false); setBioText(profile.bio); }}>
                    <X className="w-3.5 h-3.5" />
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-2">
                <p className="text-sm text-gray-600 leading-relaxed flex-1">
                  {profile.bio || 'No bio yet. Add one to help people know you better.'}
                </p>
                <button
                  onClick={() => setEditingBio(true)}
                  className="text-gray-400 hover:text-primary-600 transition-colors flex-shrink-0"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Profile details */}
      <div className="grid gap-4">
        <ProfileSection title="Relationship & Personality">
          <div className="grid sm:grid-cols-2 gap-4">
            <InfoRow label="Goal" value={GOAL_LABELS[profile.relationship_goal] ?? profile.relationship_goal} />
            <InfoRow label="Love language" value={LOVE_LANG_LABELS[profile.love_language] ?? profile.love_language} />
            <InfoRow label="Communication" value={profile.communication_style} />
            <InfoRow label="Personality" value={profile.personality_type} />
          </div>
        </ProfileSection>

        <ProfileSection title="Core Values">
          <div className="flex flex-wrap gap-2">
            {profile.core_values.map((v) => (
              <Badge key={v} variant="rose">{v}</Badge>
            ))}
          </div>
        </ProfileSection>

        <ProfileSection title="Lifestyle">
          <div className="flex flex-wrap gap-2">
            {profile.lifestyle_tags.map((t) => (
              <Badge key={t} variant="gold">{t}</Badge>
            ))}
          </div>
        </ProfileSection>

        <ProfileSection title="Interests">
          <div className="flex flex-wrap gap-2">
            {profile.interests.map((i) => (
              <Badge key={i} variant="teal">{i}</Badge>
            ))}
          </div>
        </ProfileSection>

        {profile.looking_for.length > 0 && (
          <ProfileSection title="Looking for">
            <div className="flex flex-wrap gap-2">
              {profile.looking_for.map((l) => (
                <Badge key={l} variant="gray">{l}</Badge>
              ))}
            </div>
          </ProfileSection>
        )}
      </div>

      <div className="mt-8 p-5 bg-primary-50 rounded-2xl border border-primary-100 flex items-start gap-3">
        <Heart className="w-5 h-5 text-primary-500 fill-primary-200 mt-0.5 flex-shrink-0" />
        <div>
          <p className="text-sm font-semibold text-primary-800 mb-1">
            Your profile is live
          </p>
          <p className="text-xs text-primary-600 leading-relaxed">
            Others can see your profile and discover your compatibility scores. Keep your profile
            up-to-date for the best matches.
          </p>
        </div>
      </div>
    </div>
  );
}

function ProfileSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card className="p-5">
      <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">{title}</h2>
      {children}
    </Card>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-gray-400 mb-0.5">{label}</p>
      <p className="text-sm font-medium text-gray-800 capitalize">{value || '—'}</p>
    </div>
  );
}
