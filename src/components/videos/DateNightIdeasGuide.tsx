import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  BookOpen, 
  Play, 
  Heart, 
  Star, 
  Clock, 
  CheckCircle,
  Target,
  Calendar,
  MapPin,
  Coffee,
  Camera,
  Gamepad2,
  Music,
  Book,
  Utensils,
  Award,
  Download,
  Plus,
  Home
} from 'lucide-react';

const DateNightIdeasGuide: React.FC = () => {
  const navigate = useNavigate();
  const [currentCategory, setCurrentCategory] = useState('connection');
  const [favoriteIdeas, setFavoriteIdeas] = useState<Set<string>>(new Set());
  const [personalPlan, setPersonalPlan] = useState<any>(null);

  const dateCategories = [
    {
      id: 'connection',
      title: 'Deep Connection Dates',
      icon: Heart,
      color: 'text-rose-600 bg-rose-50 border-rose-200',
      description: 'Activities designed to foster emotional intimacy and meaningful conversation',
      videoSegment: { duration: '3:45', title: 'Creating Emotional Connection Through Shared Activities' },
      ideas: [
        {
          id: 'question_game',
          title: 'The 36 Questions Game',
          description: 'Work through research-based questions that increase intimacy',
          duration: '90-120 minutes',
          cost: 'Free',
          setting: 'At home or quiet restaurant',
          materials: ['List of questions', 'Uninterrupted time'],
          instructions: [
            'Start with lighter questions and progress to deeper ones',
            'Take turns asking and answering',
            'No judgment allowed - just curiosity and acceptance',
            'End with appreciation for what you learned about each other'
          ],
          benefits: ['Increases emotional intimacy', 'Builds empathy', 'Creates new shared knowledge']
        },
        {
          id: 'memory_lane',
          title: 'Relationship Memory Lane',
          description: 'Revisit your relationship history and create new memories',
          duration: '60-90 minutes',
          cost: '$0-20',
          setting: 'Various meaningful locations',
          materials: ['Photos from your relationship', 'Transportation'],
          instructions: [
            'Visit the place you first met or had your first date',
            'Look through photos from your relationship timeline',
            'Share favorite memories and what made them special',
            'Create a new memory at an old meaningful location'
          ],
          benefits: ['Reinforces relationship bond', 'Celebrates growth together', 'Creates gratitude']
        },
        {
          id: 'future_dreaming',
          title: 'Future Vision Board Date',
          description: 'Create a visual representation of your shared dreams and goals',
          duration: '120-150 minutes',
          cost: '$10-30',
          setting: 'At home with craft supplies',
          materials: ['Magazines', 'Poster board', 'Glue', 'Scissors', 'Markers'],
          instructions: [
            'Individually create vision boards for your personal and relationship goals',
            'Share and explain your visions with each other',
            'Find overlaps and create a combined vision board',
            'Plan first steps toward one shared goal'
          ],
          benefits: ['Aligns future goals', 'Increases motivation', 'Strengthens partnership']
        },
        {
          id: 'appreciation_dinner',
          title: 'Gratitude and Appreciation Dinner',
          description: 'A focused evening of expressing appreciation and gratitude',
          duration: '90-120 minutes',
          cost: '$20-80',
          setting: 'Nice restaurant or home-cooked meal',
          materials: ['Appreciation cards or notes', 'Nice meal'],
          instructions: [
            'Each person writes 5 appreciations for their partner beforehand',
            'Share appreciations between courses or during the meal',
            'Discuss how you want to feel appreciated more often',
            'Plan ways to express appreciation regularly'
          ],
          benefits: ['Increases positive feelings', 'Improves relationship satisfaction', 'Builds gratitude habits']
        }
      ]
    },
    {
      id: 'adventure',
      title: 'Adventure & Novelty Dates',
      icon: Star,
      color: 'text-amber-600 bg-amber-50 border-amber-200',
      description: 'New experiences that create excitement and shared memories',
      videoSegment: { duration: '2:20', title: 'Why Novel Experiences Strengthen Relationships' },
      ideas: [
        {
          id: 'mystery_date',
          title: 'Partner-Planned Mystery Date',
          description: 'Take turns planning surprise dates for each other',
          duration: '3-6 hours',
          cost: '$30-100',
          setting: 'Various locations',
          materials: ['Transportation', 'Activity supplies as needed'],
          instructions: [
            'One partner plans a complete surprise date',
            'Focus on activities you think your partner would enjoy',
            'Include elements that show you pay attention to their interests',
            'Debrief afterward about what made it special'
          ],
          benefits: ['Shows thoughtfulness', 'Creates anticipation', 'Demonstrates care and attention']
        },
        {
          id: 'skill_learning',
          title: 'Learn Something New Together',
          description: 'Take a class or learn a skill you\'ve never tried before',
          duration: '2-4 hours',
          cost: '$40-150',
          setting: 'Class location or at home',
          materials: ['Class supplies', 'Open mindset'],
          instructions: [
            'Choose something neither of you has experience with',
            'Focus on fun and learning rather than perfection',
            'Encourage each other through the learning process',
            'Celebrate attempts and progress, not just results'
          ],
          benefits: ['Builds teamwork', 'Creates shared growth', 'Increases mutual support']
        },
        {
          id: 'adventure_bucket',
          title: 'Mini Adventure Challenge',
          description: 'Complete small adventures in your local area',
          duration: '4-8 hours',
          cost: '$20-60',
          setting: 'Local area exploration',
          materials: ['Transportation', 'Sense of adventure'],
          instructions: [
            'Create a list of local places you\'ve never been',
            'Visit 3-5 new spots in one day',
            'Try new foods, activities, or experiences',
            'Document the day with photos and reflections'
          ],
          benefits: ['Breaks routine patterns', 'Creates novelty', 'Builds adventure mindset']
        },
        {
          id: 'creative_project',
          title: 'Collaborative Creative Project',
          description: 'Work together on an artistic or creative endeavor',
          duration: '2-4 hours (or multiple sessions)',
          cost: '$15-50',
          setting: 'At home or studio space',
          materials: ['Art supplies', 'Creative materials'],
          instructions: [
            'Choose a project you can both contribute to equally',
            'Focus on the process and collaboration, not the outcome',
            'Share creative decisions and build on each other\'s ideas',
            'Display or use your creation as a reminder of working together'
          ],
          benefits: ['Encourages collaboration', 'Reduces performance pressure', 'Creates shared accomplishment']
        }
      ]
    },
    {
      id: 'communication',
      title: 'Communication-Focused Dates',
      icon: MessageCircle,
      color: 'text-blue-600 bg-blue-50 border-blue-200',
      description: 'Activities specifically designed to improve dialogue and understanding',
      videoSegment: { duration: '4:10', title: 'Designing Dates That Encourage Deep Conversation' },
      ideas: [
        {
          id: 'walking_talks',
          title: 'Mindful Walking Conversations',
          description: 'Side-by-side walks with intentional dialogue',
          duration: '60-90 minutes',
          cost: 'Free',
          setting: 'Parks, nature trails, or quiet neighborhoods',
          materials: ['Comfortable shoes', 'Conversation prompts'],
          instructions: [
            'Choose a route with minimal distractions',
            'Start with 10 minutes of silent walking to center yourselves',
            'Take turns sharing about your week, feelings, or dreams',
            'Ask follow-up questions and avoid giving advice unless asked'
          ],
          benefits: ['Reduces eye contact pressure', 'Encourages open sharing', 'Combines movement with connection']
        },
        {
          id: 'story_sharing',
          title: 'Life Story Exchange',
          description: 'Share childhood memories and formative experiences',
          duration: '90-120 minutes',
          cost: '$10-40',
          setting: 'Cozy cafe or at home with tea',
          materials: ['Photos from childhood if available', 'Comfortable setting'],
          instructions: [
            'Take turns sharing stories from different life periods',
            'Ask questions about experiences that shaped your partner',
            'Share photos or mementos that trigger memories',
            'Connect past experiences to current relationship patterns'
          ],
          benefits: ['Increases understanding', 'Builds empathy', 'Creates emotional intimacy']
        },
        {
          id: 'values_exploration',
          title: 'Values and Dreams Discussion',
          description: 'Deep dive into personal values and future aspirations',
          duration: '120-180 minutes',
          cost: '$15-50',
          setting: 'Quiet restaurant or home setting',
          materials: ['Values list or cards', 'Journal or notepad'],
          instructions: [
            'Each person identifies their top 10 life values',
            'Discuss how these values show up in daily life',
            'Share dreams and aspirations for the next 5-10 years',
            'Find ways your values and dreams complement each other'
          ],
          benefits: ['Aligns future goals', 'Increases understanding', 'Strengthens partnership vision']
        },
        {
          id: 'conflict_practice',
          title: 'Constructive Conflict Practice Session',
          description: 'Practice discussing a minor disagreement using healthy techniques',
          duration: '60-90 minutes',
          cost: 'Free',
          setting: 'Private, comfortable space at home',
          materials: ['Conflict resolution guidelines', 'Timer'],
          instructions: [
            'Choose a minor, ongoing disagreement to practice with',
            'Use structured conversation techniques',
            'Focus on understanding rather than winning',
            'End with appreciation for the effort to communicate better'
          ],
          benefits: ['Improves conflict skills', 'Builds confidence', 'Reduces fear of difficult conversations']
        }
      ]
    },
    {
      id: 'playful',
      title: 'Playful & Fun Dates',
      icon: Gamepad2,
      color: 'text-green-600 bg-green-50 border-green-200',
      description: 'Lighthearted activities that bring out your playful sides',
      videoSegment: { duration: '2:55', title: 'The Importance of Play in Adult Relationships' },
      ideas: [
        {
          id: 'game_tournament',
          title: 'Personal Olympics Tournament',
          description: 'Create your own games and competitions',
          duration: '2-4 hours',
          cost: '$0-30',
          setting: 'At home or local park',
          materials: ['Various games', 'Small prizes', 'Score sheets'],
          instructions: [
            'Create 5-8 different challenges (board games, physical activities, trivia)',
            'Keep score and award points for different types of wins',
            'Include activities that play to each person\'s strengths',
            'End with a celebration ceremony and playful awards'
          ],
          benefits: ['Encourages healthy competition', 'Brings out playfulness', 'Creates laughter and joy']
        },
        {
          id: 'photo_adventure',
          title: 'Photo Scavenger Hunt Date',
          description: 'Explore your area while completing photo challenges',
          duration: '3-5 hours',
          cost: '$20-50',
          setting: 'Various local locations',
          materials: ['Camera or phone', 'Scavenger hunt list', 'Transportation'],
          instructions: [
            'Create a list of 15-20 photo challenges (e.g., "Find something that represents your love")',
            'Work together to find and photograph each item',
            'Be creative and silly with your interpretations',
            'Review photos together over dinner and vote on favorites'
          ],
          benefits: ['Encourages creativity', 'Promotes teamwork', 'Creates lasting visual memories']
        },
        {
          id: 'theme_night',
          title: 'Themed Experience Night',
          description: 'Transform your home into a different culture or time period',
          duration: '3-5 hours',
          cost: '$25-75',
          setting: 'At home with decorations and themed activities',
          materials: ['Decorations', 'Themed food', 'Music', 'Costumes (optional)'],
          instructions: [
            'Choose a theme together (e.g., 1920s, Italian night, tropical paradise)',
            'Research and prepare themed food, music, and decorations',
            'Dress up and commit to the theme for the entire evening',
            'Learn something new about the culture or time period'
          ],
          benefits: ['Encourages creativity', 'Breaks routine', 'Creates shared adventure at home']
        },
        {
          id: 'volunteer_date',
          title: 'Giving Back Together Date',
          description: 'Volunteer for a cause you both care about',
          duration: '3-6 hours',
          cost: 'Free-$20',
          setting: 'Community organization or charity',
          materials: ['Comfortable clothes', 'Positive attitude'],
          instructions: [
            'Research local volunteer opportunities that align with your values',
            'Commit to working together as a team',
            'Focus on the impact you\'re making together',
            'Discuss how giving back affects your relationship'
          ],
          benefits: ['Builds shared purpose', 'Increases gratitude', 'Strengthens teamwork']
        }
      ]
    },
    {
      id: 'intimate',
      title: 'Intimate & Romantic Dates',
      icon: Heart,
      color: 'text-purple-600 bg-purple-50 border-purple-200',
      description: 'Romantic activities that deepen physical and emotional intimacy',
      videoSegment: { duration: '3:30', title: 'Building Romance and Intimacy Through Intentional Dating' },
      ideas: [
        {
          id: 'sensory_experience',
          title: 'Five Senses Romance Date',
          description: 'Engage all five senses in a carefully crafted romantic experience',
          duration: '2-3 hours',
          cost: '$30-80',
          setting: 'At home with careful preparation',
          materials: ['Candles', 'Soft music', 'Textured fabrics', 'Favorite foods', 'Pleasant scents'],
          instructions: [
            'Plan experiences for each sense: sight (candles, flowers), sound (music), touch (soft textures), taste (favorite foods), smell (aromatherapy)',
            'Create a journey through different sensory experiences',
            'Focus on being present and noticing each sensation together',
            'Share what you\'re experiencing and how it makes you feel'
          ],
          benefits: ['Increases mindfulness', 'Heightens physical awareness', 'Creates romantic atmosphere']
        },
        {
          id: 'massage_evening',
          title: 'Mutual Massage and Relaxation',
          description: 'Give each other massages while practicing mindful touch',
          duration: '90-120 minutes',
          cost: '$15-40',
          setting: 'Comfortable, private space at home',
          materials: ['Massage oil', 'Soft music', 'Comfortable surface'],
          instructions: [
            'Create a calm, warm environment with soft lighting',
            'Take turns giving each other 20-30 minute massages',
            'Focus on giving pleasure and relaxation, not performance',
            'Communicate about pressure, areas of focus, and what feels good'
          ],
          benefits: ['Increases physical intimacy', 'Promotes relaxation', 'Builds trust and vulnerability']
        },
        {
          id: 'love_letters',
          title: 'Love Letter Writing Session',
          description: 'Write and exchange heartfelt letters to each other',
          duration: '60-90 minutes',
          cost: '$5-15',
          setting: 'Quiet, comfortable space at home',
          materials: ['Nice paper', 'Pens', 'Envelopes', 'Quiet atmosphere'],
          instructions: [
            'Spend 30 minutes each writing a love letter',
            'Include specific things you love about your partner',
            'Share hopes and dreams for your future together',
            'Exchange and read letters aloud to each other'
          ],
          benefits: ['Increases verbal intimacy', 'Creates keepsakes', 'Encourages vulnerability']
        },
        {
          id: 'stargazing',
          title: 'Stargazing and Dream Sharing',
          description: 'Look at the stars while sharing dreams and intimate thoughts',
          duration: '90-150 minutes',
          cost: '$10-30',
          setting: 'Dark area away from city lights',
          materials: ['Blankets', 'Thermos of warm drinks', 'Star chart (optional)'],
          instructions: [
            'Find a location with minimal light pollution',
            'Lie together under the stars with warm blankets',
            'Share childhood dreams and current aspirations',
            'Talk about what makes you feel small and what makes you feel infinite'
          ],
          benefits: ['Creates romantic atmosphere', 'Encourages philosophical discussion', 'Builds emotional intimacy']
        }
      ]
    },
    {
      id: 'active',
      title: 'Active & Energizing Dates',
      icon: Target,
      color: 'text-green-600 bg-green-50 border-green-200',
      description: 'Physical activities that energize your relationship',
      videoSegment: { duration: '2:40', title: 'How Physical Activity Strengthens Emotional Bonds' },
      ideas: [
        {
          id: 'hiking_adventure',
          title: 'Nature Hiking with Reflection',
          description: 'Combine physical activity with meaningful conversation',
          duration: '3-6 hours',
          cost: '$10-30',
          setting: 'Local hiking trails or nature areas',
          materials: ['Hiking shoes', 'Water', 'Snacks', 'First aid kit'],
          instructions: [
            'Choose a trail appropriate for both fitness levels',
            'Start with intention-setting for your hike and relationship',
            'Use walking time for conversation and reflection',
            'Find a scenic spot to rest and share appreciations'
          ],
          benefits: ['Combines exercise with bonding', 'Provides natural conversation flow', 'Creates shared achievement']
        },
        {
          id: 'dance_lesson',
          title: 'Partner Dancing Experience',
          description: 'Learn to dance together with patience and encouragement',
          duration: '2-3 hours',
          cost: '$20-80',
          setting: 'Dance studio or at home with online videos',
          materials: ['Comfortable clothes', 'Music', 'Space to move'],
          instructions: [
            'Choose a dance style you\'re both interested in learning',
            'Focus on connection and communication through movement',
            'Be patient with the learning process and mistakes',
            'Celebrate small improvements and laugh at missteps'
          ],
          benefits: ['Increases physical connection', 'Requires trust and communication', 'Provides fun challenge']
        },
        {
          id: 'fitness_challenge',
          title: 'Couple Fitness Challenge',
          description: 'Set and work toward a shared fitness goal',
          duration: '60-90 minutes (recurring)',
          cost: '$0-50',
          setting: 'Gym, home, or outdoor space',
          materials: ['Workout clothes', 'Fitness equipment as needed'],
          instructions: [
            'Set a shared fitness goal (run a 5K, do 50 push-ups, etc.)',
            'Create a training plan you can do together',
            'Encourage each other and celebrate progress',
            'Reward yourselves when you reach your goal'
          ],
          benefits: ['Builds mutual support', 'Creates shared goals', 'Improves health together']
        },
        {
          id: 'outdoor_picnic',
          title: 'Active Outdoor Picnic',
          description: 'Combine outdoor activities with a romantic meal',
          duration: '3-5 hours',
          cost: '$25-60',
          setting: 'Park or outdoor recreation area',
          materials: ['Picnic supplies', 'Outdoor games', 'Blanket'],
          instructions: [
            'Pack a meal you can easily eat outdoors',
            'Bring games or activities you can do together (frisbee, cards, etc.)',
            'Choose a beautiful location that encourages conversation',
            'Plan some physical activity before or after eating'
          ],
          benefits: ['Combines multiple connection activities', 'Provides natural setting', 'Encourages playfulness']
        }
      ]
    },
    {
      id: 'creative',
      title: 'Creative & Artistic Dates',
      icon: Camera,
      color: 'text-indigo-600 bg-indigo-50 border-indigo-200',
      description: 'Express creativity together while building connection',
      videoSegment: { duration: '3:15', title: 'Creativity as a Gateway to Emotional Expression' },
      ideas: [
        {
          id: 'cooking_adventure',
          title: 'Cooking Challenge Date',
          description: 'Cook a complex meal together from scratch',
          duration: '2-4 hours',
          cost: '$30-70',
          setting: 'At home kitchen',
          materials: ['Ingredients for chosen recipe', 'Cooking tools', 'Wine or drinks'],
          instructions: [
            'Choose a cuisine or dish neither of you has made before',
            'Shop for ingredients together',
            'Assign tasks and work as a team in the kitchen',
            'Focus on the process and collaboration, not perfection'
          ],
          benefits: ['Encourages teamwork', 'Creates shared accomplishment', 'Provides natural conversation']
        },
        {
          id: 'art_creation',
          title: 'Art Studio Date',
          description: 'Create art together at a pottery studio, paint night, or home setup',
          duration: '2-3 hours',
          cost: '$40-100',
          setting: 'Art studio or at home',
          materials: ['Art supplies appropriate to chosen medium'],
          instructions: [
            'Choose an art form you can both participate in',
            'Focus on self-expression rather than artistic skill',
            'Share what you\'re creating and what inspires it',
            'Support each other\'s creative process without judgment'
          ],
          benefits: ['Encourages self-expression', 'Reduces perfectionism', 'Creates tangible memories']
        },
        {
          id: 'music_creation',
          title: 'Music and Song Creation',
          description: 'Create music together or curate playlists with meaning',
          duration: '90-120 minutes',
          cost: '$0-40',
          setting: 'At home or music venue',
          materials: ['Music streaming service', 'Instruments if available', 'Notebook'],
          instructions: [
            'Create playlists that represent your relationship journey',
            'Share songs that remind you of your partner or relationship milestones',
            'If musically inclined, try writing a simple song together',
            'Discuss how music affects your emotions and memories'
          ],
          benefits: ['Connects through shared musical taste', 'Creates emotional associations', 'Encourages artistic expression']
        },
        {
          id: 'writing_together',
          title: 'Collaborative Writing Project',
          description: 'Write a story, poem, or journal entry together',
          duration: '90-120 minutes',
          cost: '$5-20',
          setting: 'Quiet, comfortable space',
          materials: ['Paper or computer', 'Pens', 'Comfortable seating'],
          instructions: [
            'Choose a writing project (story about your future, gratitude journal, etc.)',
            'Take turns contributing sentences or paragraphs',
            'Build on each other\'s ideas without editing or criticizing',
            'Read your creation aloud together when finished'
          ],
          benefits: ['Encourages imagination', 'Builds collaborative skills', 'Creates unique shared content']
        }
      ]
    },
    {
      id: 'budget',
      title: 'Budget-Friendly Connection Dates',
      icon: Coffee,
      color: 'text-teal-600 bg-teal-50 border-teal-200',
      description: 'Meaningful connection activities that don\'t require spending much money',
      videoSegment: { duration: '2:10', title: 'Creating Romance and Connection on Any Budget' },
      ideas: [
        {
          id: 'sunrise_coffee',
          title: 'Sunrise Coffee and Intention Setting',
          description: 'Wake up early to watch the sunrise while sharing morning thoughts',
          duration: '60-90 minutes',
          cost: '$5-15',
          setting: 'Location with good sunrise view',
          materials: ['Coffee or tea', 'Blanket', 'Thermos'],
          instructions: [
            'Wake up early enough to arrive before sunrise',
            'Bring hot drinks and a comfortable blanket',
            'Watch the sunrise in comfortable silence initially',
            'Share intentions for the day and week ahead'
          ],
          benefits: ['Creates peaceful start to day', 'Encourages goal setting', 'Provides natural beauty backdrop']
        },
        {
          id: 'library_date',
          title: 'Library Discovery Date',
          description: 'Explore different sections and share interesting discoveries',
          duration: '90-120 minutes',
          cost: 'Free',
          setting: 'Local library or bookstore',
          materials: ['Library cards', 'Curiosity'],
          instructions: [
            'Each person browses different sections',
            'Find books, articles, or resources that interest you',
            'Share discoveries with each other',
            'Check out books to read together or discuss'
          ],
          benefits: ['Encourages intellectual connection', 'Costs nothing', 'Provides ongoing conversation topics']
        },
        {
          id: 'neighborhood_exploration',
          title: 'Neighborhood Adventure Walk',
          description: 'Explore areas of your city you\'ve never seen before',
          duration: '2-4 hours',
          cost: '$0-20',
          setting: 'Different neighborhoods in your city',
          materials: ['Comfortable walking shoes', 'Water', 'Phone for photos'],
          instructions: [
            'Choose a neighborhood neither of you knows well',
            'Walk without a specific destination',
            'Notice architecture, gardens, interesting details',
            'Stop for coffee or a snack if you find somewhere appealing'
          ],
          benefits: ['Costs very little', 'Creates sense of adventure', 'Encourages observation and sharing']
        },
        {
          id: 'home_spa',
          title: 'At-Home Spa Experience',
          description: 'Create a relaxing spa experience without leaving home',
          duration: '2-3 hours',
          cost: '$10-30',
          setting: 'At home bathroom and bedroom',
          materials: ['Epsom salts', 'Candles', 'Face masks', 'Soft music'],
          instructions: [
            'Transform your bathroom with candles and soft music',
            'Take turns giving each other spa treatments (face masks, foot soaks)',
            'Focus on pampering and relaxing together',
            'End with quiet time together discussing how you feel'
          ],
          benefits: ['Creates intimacy through care', 'Promotes relaxation', 'Costs much less than professional spa']
        }
      ]
    }
  ];

  const handleAddToFavorites = (ideaId: string) => {
    setFavoriteIdeas(prev => {
      const newSet = new Set(prev);
      if (newSet.has(ideaId)) {
        newSet.delete(ideaId);
      } else {
        newSet.add(ideaId);
      }
      return newSet;
    });
  };

  const handleCreatePersonalPlan = () => {
    const selectedIdeas = dateCategories
      .flatMap(cat => cat.ideas)
      .filter(idea => favoriteIdeas.has(idea.id));

    setPersonalPlan({
      ideas: selectedIdeas,
      categories: Array.from(new Set(selectedIdeas.map(idea => 
        dateCategories.find(cat => cat.ideas.some(i => i.id === idea.id))?.title
      ))),
      created: new Date().toISOString()
    });
  };

  const downloadPlan = () => {
    const planData = {
      personalPlan,
      favoriteIdeas: Array.from(favoriteIdeas),
      created: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(planData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `date-night-plan-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const currentCategoryData = dateCategories.find(cat => cat.id === currentCategory);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 py-4">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
              Back
            </button>
            <div className="flex items-center space-x-2">
              <BookOpen className="h-8 w-8 text-teal-600" />
              <span className="text-xl font-bold text-gray-900 dark:text-white">Video Guide</span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Guide Header */}
        <header className="mb-12">
          <div className="flex items-center gap-2 text-teal-600 mb-4">
            <Calendar className="h-5 w-5" />
            <span className="text-sm font-medium uppercase tracking-wide">Date Night Ideas</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
            Date Night Ideas That Actually Connect You
          </h1>
          <div className="flex items-center gap-6 text-gray-600 dark:text-gray-400 mb-8">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span className="text-sm">8 min watch</span>
            </div>
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4" />
              <span className="text-sm">20+ date ideas</span>
            </div>
          </div>
          <div className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-6">
            <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
              Move beyond dinner and movies with creative date ideas designed to deepen your bond. 
              This comprehensive guide provides 20+ research-backed date ideas across 5 categories, 
              each specifically designed to increase intimacy, communication, and relationship satisfaction.
            </p>
          </div>
        </header>

        {/* Category Navigation */}
        <div className="mb-8">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
            {dateCategories.map((category) => {
              const IconComponent = category.icon;
              const isActive = currentCategory === category.id;
              
              return (
                <button
                  key={category.id}
                  onClick={() => setCurrentCategory(category.id)}
                  className={`p-4 rounded-lg border-2 transition-all duration-200 text-center ${
                    isActive
                      ? 'border-teal-300 dark:border-teal-600 bg-teal-50 dark:bg-teal-900/20'
                      : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                  }`}
                >
                  <IconComponent className={`h-6 w-6 mx-auto mb-2 ${
                    isActive ? 'text-teal-600' : 'text-gray-400'
                  }`} />
                  <div className="font-medium text-gray-900 dark:text-white text-sm">
                    {category.title.split(' ')[0]}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {category.ideas.length} ideas
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Current Category Content */}
        {currentCategoryData && (
          <section className="mb-12">
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
              {/* Video Player for Category */}
              <div className="bg-gradient-to-br from-purple-900 to-pink-900 aspect-video flex items-center justify-center relative">
                <div className="text-center text-white">
                  <h2 className="text-2xl font-bold mb-4">{currentCategoryData.videoSegment.title}</h2>
                  <div className="flex items-center justify-center gap-4">
                    <button className="bg-white/20 hover:bg-white/30 text-white p-4 rounded-full transition-colors">
                      <Play className="h-8 w-8" />
                    </button>
                  </div>
                  <div className="mt-4 text-sm text-gray-300">
                    {currentCategoryData.videoSegment.duration}
                  </div>
                </div>
              </div>

              <div className="p-8">
                <div className={`rounded-xl p-6 mb-8 ${currentCategoryData.color.replace('text-', 'bg-').replace('50', '500/10')}`}>
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${currentCategoryData.color}`}>
                      <currentCategoryData.icon className={`h-6 w-6 ${currentCategoryData.color.split(' ')[0]}`} />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                        {currentCategoryData.title}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400">{currentCategoryData.description}</p>
                    </div>
                  </div>
                </div>

                {/* Date Ideas */}
                <div className="space-y-8">
                  {currentCategoryData.ideas.map((idea) => (
                    <div key={idea.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                            {idea.title}
                          </h4>
                          <p className="text-gray-600 dark:text-gray-400 mb-4">{idea.description}</p>
                          
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-4">
                            <div className="flex items-center gap-2">
                              <Clock className="h-4 w-4 text-gray-500" />
                              <span className="text-gray-600 dark:text-gray-400">{idea.duration}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Target className="h-4 w-4 text-gray-500" />
                              <span className="text-gray-600 dark:text-gray-400">{idea.cost}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <MapPin className="h-4 w-4 text-gray-500" />
                              <span className="text-gray-600 dark:text-gray-400">{idea.setting}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Coffee className="h-4 w-4 text-gray-500" />
                              <span className="text-gray-600 dark:text-gray-400">{idea.materials.length} items needed</span>
                            </div>
                          </div>
                        </div>
                        
                        <button
                          onClick={() => handleAddToFavorites(idea.id)}
                          className={`p-2 rounded-lg transition-colors ${
                            favoriteIdeas.has(idea.id)
                              ? 'bg-rose-100 dark:bg-rose-900/20 text-rose-600'
                              : 'bg-gray-100 dark:bg-gray-700 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                          }`}
                        >
                          <Heart className="h-5 w-5" />
                        </button>
                      </div>

                      <div className="grid md:grid-cols-3 gap-6">
                        <div>
                          <h5 className="font-medium text-gray-900 dark:text-white mb-2">What You'll Need</h5>
                          <ul className="space-y-1">
                            {idea.materials.map((material, index) => (
                              <li key={index} className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2">
                                <div className="w-1 h-1 bg-teal-600 rounded-full"></div>
                                {material}
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <h5 className="font-medium text-gray-900 dark:text-white mb-2">Step-by-Step</h5>
                          <div className="space-y-2">
                            {idea.instructions.map((instruction, index) => (
                              <div key={index} className="flex items-start gap-2">
                                <div className="w-5 h-5 bg-teal-600 rounded-full flex items-center justify-center text-white text-xs font-semibold flex-shrink-0 mt-0.5">
                                  {index + 1}
                                </div>
                                <span className="text-sm text-gray-700 dark:text-gray-300">{instruction}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div>
                          <h5 className="font-medium text-gray-900 dark:text-white mb-2">Why It Works</h5>
                          <div className="space-y-1">
                            {idea.benefits.map((benefit, index) => (
                              <div key={index} className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2">
                                <CheckCircle className="h-3 w-3 text-green-600 flex-shrink-0" />
                                {benefit}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Favorites Summary */}
        {favoriteIdeas.size > 0 && (
          <section className="mb-12">
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  <Heart className="h-5 w-5 text-rose-600" />
                  Your Favorite Date Ideas ({favoriteIdeas.size})
                </h3>
                <button
                  onClick={handleCreatePersonalPlan}
                  className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
                >
                  <Plus className="h-4 w-4" />
                  Create My Plan
                </button>
              </div>
              
              <div className="grid md:grid-cols-2 gap-4">
                {Array.from(favoriteIdeas).map(ideaId => {
                  const idea = dateCategories.flatMap(cat => cat.ideas).find(i => i.id === ideaId);
                  if (!idea) return null;
                  
                  return (
                    <div key={ideaId} className="p-4 bg-rose-50 dark:bg-rose-900/20 rounded-lg border border-rose-200 dark:border-rose-800">
                      <h4 className="font-medium text-gray-900 dark:text-white">{idea.title}</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{idea.duration} • {idea.cost}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* Personal Plan */}
        {personalPlan && (
          <section className="mb-12">
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-2xl p-8 border border-purple-200 dark:border-purple-800">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Your Personalized Date Night Plan
                </h3>
                <button
                  onClick={downloadPlan}
                  className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  <Download className="h-4 w-4" />
                  Download Plan
                </button>
              </div>
              
              <div className="grid md:grid-cols-3 gap-6 mb-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600 mb-1">{personalPlan.ideas.length}</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Selected Ideas</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600 mb-1">{personalPlan.categories.length}</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Categories</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600 mb-1">
                    {Math.floor(personalPlan.ideas.length / 4)}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Weeks of Dates</div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Next 4 Weeks Schedule</h4>
                <div className="grid md:grid-cols-2 gap-4">
                  {personalPlan.ideas.slice(0, 4).map((idea: any, index: number) => (
                    <div key={index} className="p-3 border border-gray-200 dark:border-gray-700 rounded-lg">
                      <div className="font-medium text-gray-900 dark:text-white">Week {index + 1}: {idea.title}</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">{idea.duration} • {idea.cost}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Call to Action */}
        <section>
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700 text-center">
            <Award className="h-12 w-12 text-teal-600 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              Ready for Relationship-Focused Dating?
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-2xl mx-auto">
              These date ideas provide a great foundation, but our comprehensive relationship assessment 
              offers personalized date recommendations based on your unique love languages, communication 
              styles, and relationship goals.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => navigate('/register')}
                className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors"
              >
                Get Personalized Date Ideas
              </button>
              <button
                onClick={() => navigate('/resources')}
                className="border-2 border-teal-600 text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-900/20 px-8 py-3 rounded-lg font-semibold transition-colors"
              >
                More Connection Resources
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default DateNightIdeasGuide;