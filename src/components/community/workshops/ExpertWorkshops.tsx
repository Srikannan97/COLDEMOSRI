import React, { useState, useEffect } from 'react';
import { Calendar, Users, Video, Clock, BookOpen, Star } from 'lucide-react';
import { supabase } from '../../../lib/database';
import { useUser } from '../../../hooks/useUser';
import WorkshopRegistration from './WorkshopRegistration';
import WorkshopViewer from './WorkshopViewer';

interface Workshop {
  id: string;
  title: string;
  description: string;
  expert_name: string;
  expert_bio: string;
  expert_credentials: string;
  scheduled_at: string;
  duration_minutes: number;
  max_participants: number;
  registered_count: number;
  is_registered: boolean;
  category: string;
  workshop_type: 'live' | 'recorded';
  recording_url?: string;
  materials_url?: string;
  rating: number;
  review_count: number;
  status: 'upcoming' | 'live' | 'completed';
}

export default function ExpertWorkshops() {
  const { user } = useUser();
  const [workshops, setWorkshops] = useState<Workshop[]>([]);
  const [selectedWorkshop, setSelectedWorkshop] = useState<Workshop | null>(null);
  const [showRegistration, setShowRegistration] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [viewMode, setViewMode] = useState<'upcoming' | 'completed'>('upcoming');
  const [loading, setLoading] = useState(true);

  const categories = [
    { id: 'all', label: 'All Categories' },
    { id: 'communication', label: 'Communication' },
    { id: 'intimacy', label: 'Intimacy & Connection' },
    { id: 'conflict-resolution', label: 'Conflict Resolution' },
    { id: 'spiritual', label: 'Spiritual Growth' },
    { id: 'cultural', label: 'Cultural Understanding' },
    { id: 'parenting', label: 'Relationship & Parenting' },
    { id: 'healing', label: 'Healing & Recovery' }
  ];

  useEffect(() => {
    fetchWorkshops();
  }, [viewMode]);

  const fetchWorkshops = async () => {
    try {
      setLoading(true);
      
      const query = supabase
        .from('expert_workshops')
        .select(`
          *,
          workshop_registrations!left (user_id),
          workshop_reviews!left (rating)
        `)
        .order('scheduled_at', { ascending: viewMode === 'upcoming' });

      if (viewMode === 'upcoming') {
        query.gte('scheduled_at', new Date().toISOString());
      } else {
        query.lt('scheduled_at', new Date().toISOString());
      }

      const { data, error } = await query;
      if (error) throw error;

      const processedWorkshops = data?.map(workshop => ({
        ...workshop,
        registered_count: workshop.workshop_registrations?.length || 0,
        is_registered: workshop.workshop_registrations?.some((reg: any) => reg.user_id === user?.id) || false,
        rating: workshop.workshop_reviews?.length > 0 
          ? workshop.workshop_reviews.reduce((sum: number, review: any) => sum + review.rating, 0) / workshop.workshop_reviews.length
          : 0,
        review_count: workshop.workshop_reviews?.length || 0,
        status: determineWorkshopStatus(workshop.scheduled_at, workshop.duration_minutes)
      })) || [];

      setWorkshops(processedWorkshops);
    } catch (error) {
      console.error('Error fetching workshops:', error);
    } finally {
      setLoading(false);
    }
  };

  const determineWorkshopStatus = (scheduledAt: string, durationMinutes: number): 'upcoming' | 'live' | 'completed' => {
    const now = new Date();
    const startTime = new Date(scheduledAt);
    const endTime = new Date(startTime.getTime() + durationMinutes * 60000);

    if (now < startTime) return 'upcoming';
    if (now >= startTime && now <= endTime) return 'live';
    return 'completed';
  };

  const registerForWorkshop = async (workshopId: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('workshop_registrations')
        .insert([{
          workshop_id: workshopId,
          user_id: user.id,
          registered_at: new Date().toISOString()
        }]);

      if (error) throw error;

      // Update local state
      setWorkshops(prev => prev.map(workshop => 
        workshop.id === workshopId 
          ? { 
              ...workshop, 
              is_registered: true, 
              registered_count: workshop.registered_count + 1 
            }
          : workshop
      ));

      // Send confirmation email
      await supabase.functions.invoke('send-workshop-confirmation', {
        body: {
          workshopId,
          userEmail: user.email,
          workshopTitle: workshops.find(w => w.id === workshopId)?.title
        }
      });

    } catch (error) {
      console.error('Error registering for workshop:', error);
    }
  };

  const filteredWorkshops = workshops.filter(workshop => {
    return selectedCategory === 'all' || workshop.category === selectedCategory;
  });

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      }),
      time: date.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit',
        timeZoneName: 'short'
      })
    };
  };

  if (selectedWorkshop && viewMode === 'completed' && selectedWorkshop.recording_url) {
    return (
      <WorkshopViewer
        workshop={selectedWorkshop}
        onClose={() => setSelectedWorkshop(null)}
      />
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-start mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Expert Workshop Series</h2>
          <p className="text-gray-600">
            Learn from leading relationship and spiritual growth experts
          </p>
        </div>
        
        <div className="flex space-x-2">
          <button
            onClick={() => setViewMode('upcoming')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              viewMode === 'upcoming'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Upcoming
          </button>
          <button
            onClick={() => setViewMode('completed')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              viewMode === 'completed'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Recorded Sessions
          </button>
        </div>
      </div>

      {/* Category Filter */}
      <div className="mb-6">
        <div className="flex flex-wrap gap-2">
          {categories.map(category => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                selectedCategory === category.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {category.label}
            </button>
          ))}
        </div>
      </div>

      {/* Workshops Grid */}
      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="bg-gray-200 rounded-lg h-64"></div>
            </div>
          ))}
        </div>
      ) : filteredWorkshops.length === 0 ? (
        <div className="text-center py-12">
          <Video className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No workshops found
          </h3>
          <p className="text-gray-600">
            {viewMode === 'upcoming' 
              ? 'Check back soon for new expert sessions'
              : 'No recorded sessions available yet'
            }
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredWorkshops.map(workshop => {
            const dateTime = formatDateTime(workshop.scheduled_at);
            
            return (
              <div
                key={workshop.id}
                className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow"
              >
                {/* Status Badge */}
                {workshop.status === 'live' && (
                  <div className="bg-red-500 text-white px-3 py-1 text-sm font-medium flex items-center">
                    <div className="w-2 h-2 bg-white rounded-full mr-2 animate-pulse"></div>
                    LIVE NOW
                  </div>
                )}

                <div className="p-6">
                  {/* Workshop Title */}
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {workshop.title}
                  </h3>
                  
                  {/* Expert Info */}
                  <div className="flex items-start mb-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-blue-500 rounded-full flex items-center justify-center text-white font-semibold text-lg mr-4">
                      {workshop.expert_name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{workshop.expert_name}</p>
                      <p className="text-sm text-gray-600">{workshop.expert_credentials}</p>
                      {viewMode === 'completed' && workshop.rating > 0 && (
                        <div className="flex items-center mt-1">
                          <Star className="h-4 w-4 text-yellow-400 fill-current" />
                          <span className="text-sm text-gray-600 ml-1">
                            {workshop.rating.toFixed(1)} ({workshop.review_count} reviews)
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                    {workshop.description}
                  </p>

                  {/* Workshop Details */}
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center text-sm text-gray-500">
                      <Calendar className="h-4 w-4 mr-2" />
                      {dateTime.date}
                    </div>
                    <div className="flex items-center text-sm text-gray-500">
                      <Clock className="h-4 w-4 mr-2" />
                      {dateTime.time} • {workshop.duration_minutes} minutes
                    </div>
                    <div className="flex items-center text-sm text-gray-500">
                      <Users className="h-4 w-4 mr-2" />
                      {workshop.registered_count}/{workshop.max_participants} registered
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-400 capitalize">
                      {workshop.category.replace('-', ' ')}
                    </span>
                    
                    {viewMode === 'upcoming' ? (
                      <div className="flex space-x-2">
                        <button
                          onClick={() => setSelectedWorkshop(workshop)}
                          className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 text-sm transition-colors"
                        >
                          Learn More
                        </button>
                        {workshop.is_registered ? (
                          <span className="px-4 py-2 bg-green-100 text-green-700 rounded-lg text-sm font-medium">
                            Registered
                          </span>
                        ) : workshop.registered_count >= workshop.max_participants ? (
                          <span className="px-4 py-2 bg-gray-100 text-gray-500 rounded-lg text-sm">
                            Full
                          </span>
                        ) : (
                          <button
                            onClick={() => registerForWorkshop(workshop.id)}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm transition-colors"
                          >
                            Register
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="flex space-x-2">
                        {workshop.materials_url && (
                          <a
                            href={workshop.materials_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 text-sm transition-colors flex items-center"
                          >
                            <BookOpen className="h-4 w-4 mr-1" />
                            Materials
                          </a>
                        )}
                        <button
                          onClick={() => setSelectedWorkshop(workshop)}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm transition-colors flex items-center"
                        >
                          <Video className="h-4 w-4 mr-1" />
                          Watch Recording
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Registration Modal */}
      {showRegistration && selectedWorkshop && (
        <WorkshopRegistration
          workshop={selectedWorkshop}
          onClose={() => {
            setShowRegistration(false);
            setSelectedWorkshop(null);
          }}
          onRegistered={() => {
            registerForWorkshop(selectedWorkshop.id);
            setShowRegistration(false);
            setSelectedWorkshop(null);
          }}
        />
      )}
    </div>
  );
}