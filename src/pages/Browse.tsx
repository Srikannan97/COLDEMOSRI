import { useState, useEffect, useMemo } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { calculateCompatibility } from '../lib/compatibility';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Avatar } from '../components/ui/Avatar';
import { ProgressRing } from '../components/ui/ProgressRing';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import type { Profile, Page } from '../types';

interface BrowseProps {
  myProfile: Profile;
  onNavigate: (page: Page) => void;
}

const GOAL_LABELS: Record<string, string> = {
  casual: 'Casual',
  dating: 'Dating',
  serious: 'Serious',
  marriage: 'Marriage',
};

export function Browse({ myProfile, onNavigate }: BrowseProps) {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [goalFilter, setGoalFilter] = useState('');

  useEffect(() => {
    async function load() {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('is_complete', true)
        .neq('id', myProfile.id)
        .order('created_at', { ascending: false });
      if (!error && data) setProfiles(data as Profile[]);
      setLoading(false);
    }
    load();
  }, [myProfile.id]);

  const scored = useMemo(
    () =>
      profiles
        .map((p) => ({ profile: p, result: calculateCompatibility(myProfile, p) }))
        .sort((a, b) => b.result.overall - a.result.overall),
    [profiles, myProfile],
  );

  const filtered = useMemo(() => {
    return scored.filter(({ profile }) => {
      const matchSearch =
        !search ||
        profile.display_name.toLowerCase().includes(search.toLowerCase()) ||
        profile.interests.some((i) => i.toLowerCase().includes(search.toLowerCase()));
      const matchGoal = !goalFilter || profile.relationship_goal === goalFilter;
      return matchSearch && matchGoal;
    });
  }, [scored, search, goalFilter]);

  if (loading) return <LoadingSpinner className="min-h-screen" />;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-gray-900">Discover People</h1>
        <p className="text-gray-500 mt-1">
          {profiles.length} {profiles.length === 1 ? 'person' : 'people'} to explore — sorted by your compatibility
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name or interest..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-white border border-cream-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 transition-all"
          />
        </div>
        <div className="relative">
          <SlidersHorizontal className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <select
            value={goalFilter}
            onChange={(e) => setGoalFilter(e.target.value)}
            className="pl-9 pr-8 py-2.5 bg-white border border-cream-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-400 appearance-none transition-all"
          >
            <option value="">All goals</option>
            {Object.entries(GOAL_LABELS).map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState hasProfiles={profiles.length > 0} />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map(({ profile, result }) => (
            <ProfileCard
              key={profile.id}
              profile={profile}
              score={result.overall}
              gradeLabel={result.gradeLabel}
              grade={result.grade}
              onClick={() => onNavigate({ name: 'compatibility', targetId: profile.id })}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function ProfileCard({
  profile,
  score,
  gradeLabel,
  grade,
  onClick,
}: {
  profile: Profile;
  score: number;
  gradeLabel: string;
  grade: string;
  onClick: () => void;
}) {
  return (
    <Card hover onClick={onClick} className="p-5">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <Avatar name={profile.display_name} seed={profile.avatar_seed} size="lg" />
          <div>
            <h3 className="font-semibold text-gray-900">{profile.display_name}</h3>
            <p className="text-xs text-gray-400">
              {profile.age ? `${profile.age} · ` : ''}{profile.gender}
            </p>
          </div>
        </div>
        <ProgressRing score={score} size={56} strokeWidth={5} animate />
      </div>

      <p
        className={`text-xs font-semibold mb-3 ${
          grade === 'exceptional' || grade === 'strong' ? 'text-teal-600' :
          grade === 'good' ? 'text-gold-600' : 'text-primary-600'
        }`}
      >
        {gradeLabel}
      </p>

      {profile.bio && (
        <p className="text-sm text-gray-500 leading-relaxed mb-4 line-clamp-2">{profile.bio}</p>
      )}

      <div className="flex flex-wrap gap-1.5 mb-3">
        {profile.interests.slice(0, 4).map((i) => (
          <Badge key={i} variant="gray">{i}</Badge>
        ))}
        {profile.interests.length > 4 && (
          <Badge variant="gray">+{profile.interests.length - 4}</Badge>
        )}
      </div>

      <div className="pt-3 border-t border-cream-100 flex items-center gap-2">
        <Badge variant="teal">{GOAL_LABELS[profile.relationship_goal] ?? profile.relationship_goal}</Badge>
        <Badge variant="gray">{profile.personality_type}</Badge>
      </div>
    </Card>
  );
}

function EmptyState({ hasProfiles }: { hasProfiles: boolean }) {
  return (
    <div className="text-center py-20">
      <div className="text-5xl mb-4">🔍</div>
      <h3 className="font-display text-xl font-semibold text-gray-700 mb-2">
        {hasProfiles ? 'No results found' : 'No profiles yet'}
      </h3>
      <p className="text-gray-500 text-sm max-w-xs mx-auto">
        {hasProfiles
          ? 'Try adjusting your search or filters.'
          : "You're among the first! Share the app with someone to see compatibility scores."}
      </p>
    </div>
  );
}
