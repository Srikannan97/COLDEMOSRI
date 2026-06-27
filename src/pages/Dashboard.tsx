import { useState, useEffect, useMemo } from 'react';
import { Heart, Compass, Users, ArrowRight, Sparkles } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { calculateCompatibility, gradeColor } from '../lib/compatibility';
import { Card } from '../components/ui/Card';
import { Avatar } from '../components/ui/Avatar';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { ProgressRing } from '../components/ui/ProgressRing';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import type { Profile, Connection, Page } from '../types';

interface DashboardProps {
  myProfile: Profile;
  onNavigate: (page: Page) => void;
}

export function Dashboard({ myProfile, onNavigate }: DashboardProps) {
  const [allProfiles, setAllProfiles] = useState<Profile[]>([]);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [profilesRes, connectionsRes] = await Promise.all([
        supabase
          .from('profiles')
          .select('*')
          .eq('is_complete', true)
          .neq('id', myProfile.id)
          .limit(30),
        supabase
          .from('connections')
          .select('*')
          .or(`sender_id.eq.${myProfile.id},receiver_id.eq.${myProfile.id}`),
      ]);
      if (profilesRes.data) setAllProfiles(profilesRes.data as Profile[]);
      if (connectionsRes.data) setConnections(connectionsRes.data as Connection[]);
      setLoading(false);
    }
    load();
  }, [myProfile.id]);

  const topMatches = useMemo(
    () =>
      allProfiles
        .map((p) => ({ profile: p, result: calculateCompatibility(myProfile, p) }))
        .sort((a, b) => b.result.overall - a.result.overall)
        .slice(0, 6),
    [allProfiles, myProfile],
  );

  const acceptedConnections = connections.filter((c) => c.status === 'accepted');
  const pendingReceived = connections.filter(
    (c) => c.status === 'pending' && c.receiver_id === myProfile.id,
  );

  const connectedProfiles = allProfiles.filter((p) =>
    acceptedConnections.some(
      (c) => c.sender_id === p.id || c.receiver_id === p.id,
    ),
  );

  if (loading) return <LoadingSpinner className="min-h-screen" />;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      {/* Welcome */}
      <div className="mb-10">
        <h1 className="font-display text-3xl font-bold text-gray-900">
          Hello, {myProfile.display_name.split(' ')[0]} 👋
        </h1>
        <p className="text-gray-500 mt-1">Here's your compatibility overview.</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-10">
        <StatCard
          icon={<Users className="w-5 h-5 text-primary-600" />}
          label="Connections"
          value={acceptedConnections.length}
          bg="bg-primary-50"
        />
        <StatCard
          icon={<Compass className="w-5 h-5 text-teal-600" />}
          label="People to meet"
          value={allProfiles.length}
          bg="bg-teal-50"
        />
        <StatCard
          icon={<Sparkles className="w-5 h-5 text-gold-600" />}
          label="Top compatibility"
          value={topMatches[0] ? `${topMatches[0].result.overall}%` : '—'}
          bg="bg-gold-50"
        />
      </div>

      {/* Pending requests */}
      {pendingReceived.length > 0 && (
        <section className="mb-10">
          <h2 className="font-display text-xl font-semibold text-gray-900 mb-4">
            Connection requests
          </h2>
          <div className="flex flex-col gap-3">
            {pendingReceived.map((conn) => {
              const sender = allProfiles.find((p) => p.id === conn.sender_id);
              if (!sender) return null;
              const result = calculateCompatibility(myProfile, sender);
              return (
                <PendingRequestCard
                  key={conn.id}
                  profile={sender}
                  score={result.overall}
                  gradeLabel={result.gradeLabel}
                  onView={() => onNavigate({ name: 'compatibility', targetId: sender.id })}
                  onAccept={async () => {
                    await supabase
                      .from('connections')
                      .update({ status: 'accepted' })
                      .eq('id', conn.id);
                    setConnections((prev) =>
                      prev.map((c) => (c.id === conn.id ? { ...c, status: 'accepted' } : c)),
                    );
                  }}
                />
              );
            })}
          </div>
        </section>
      )}

      {/* Top matches */}
      <section className="mb-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-xl font-semibold text-gray-900">Your top matches</h2>
          <Button variant="ghost" size="sm" onClick={() => onNavigate({ name: 'browse' })}>
            See all
            <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </div>

        {topMatches.length === 0 ? (
          <EmptyMatchState onBrowse={() => onNavigate({ name: 'browse' })} />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {topMatches.map(({ profile, result }) => (
              <MatchCard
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
      </section>

      {/* Connected */}
      {connectedProfiles.length > 0 && (
        <section>
          <h2 className="font-display text-xl font-semibold text-gray-900 mb-4">
            Your connections
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {connectedProfiles.map((profile) => {
              const result = calculateCompatibility(myProfile, profile);
              return (
                <Card
                  key={profile.id}
                  hover
                  onClick={() => onNavigate({ name: 'compatibility', targetId: profile.id })}
                  className="p-4 flex items-center gap-4"
                >
                  <Avatar name={profile.display_name} seed={profile.avatar_seed} size="lg" />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 truncate">{profile.display_name}</p>
                    <p className="text-xs text-gray-400">{profile.relationship_goal}</p>
                  </div>
                  <div className="text-right">
                    <p className={`font-display font-bold text-lg ${gradeColor(result.grade)}`}>
                      {result.overall}%
                    </p>
                    <Badge variant="teal" size="sm">Connected</Badge>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  bg,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  bg: string;
}) {
  return (
    <Card className={`p-5 ${bg} border-0`}>
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 bg-white rounded-xl flex items-center justify-center shadow-sm">
          {icon}
        </div>
        <div>
          <p className="text-2xl font-display font-bold text-gray-900">{value}</p>
          <p className="text-xs text-gray-500">{label}</p>
        </div>
      </div>
    </Card>
  );
}

function MatchCard({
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
    <Card hover onClick={onClick} className="p-4">
      <div className="flex items-center gap-3 mb-3">
        <Avatar name={profile.display_name} seed={profile.avatar_seed} size="md" />
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-gray-900 truncate">{profile.display_name}</p>
          <p className="text-xs text-gray-400">
            {profile.age ? `${profile.age} · ` : ''}{profile.gender}
          </p>
        </div>
        <ProgressRing score={score} size={48} strokeWidth={5} animate />
      </div>
      <p
        className={`text-xs font-semibold mb-2 ${
          grade === 'exceptional' || grade === 'strong' ? 'text-teal-600' :
          grade === 'good' ? 'text-gold-600' : 'text-primary-600'
        }`}
      >
        {gradeLabel}
      </p>
      <div className="flex flex-wrap gap-1">
        {profile.interests.slice(0, 3).map((i) => (
          <Badge key={i} variant="gray">{i}</Badge>
        ))}
      </div>
    </Card>
  );
}

function PendingRequestCard({
  profile,
  score,
  gradeLabel,
  onView,
  onAccept,
}: {
  profile: Profile;
  score: number;
  gradeLabel: string;
  onView: () => void;
  onAccept: () => void;
}) {
  return (
    <Card className="p-4 border-primary-100 bg-primary-50">
      <div className="flex items-center gap-3">
        <Avatar name={profile.display_name} seed={profile.avatar_seed} size="md" />
        <div className="flex-1">
          <p className="font-semibold text-gray-900">{profile.display_name}</p>
          <p className="text-xs text-gray-500">
            {score}% match · {gradeLabel}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={onView}>View</Button>
          <Button size="sm" onClick={onAccept}>
            <Heart className="w-3.5 h-3.5" />
            Accept
          </Button>
        </div>
      </div>
    </Card>
  );
}

function EmptyMatchState({ onBrowse }: { onBrowse: () => void }) {
  return (
    <Card className="p-10 text-center bg-cream-50">
      <div className="text-4xl mb-3">💫</div>
      <h3 className="font-display text-lg font-semibold text-gray-700 mb-2">
        Your journey starts here
      </h3>
      <p className="text-gray-500 text-sm mb-5 max-w-xs mx-auto">
        Explore profiles to see your compatibility scores. Your perfect matches are waiting.
      </p>
      <Button onClick={onBrowse}>
        Start discovering
        <ArrowRight className="w-4 h-4" />
      </Button>
    </Card>
  );
}
