import React, { useState, useEffect } from 'react';
import { MessageCircle, TrendingUp, Clock, Users, Pin, Plus, Search } from 'lucide-react';
import { supabase } from '../../../lib/database';
import { useUser } from '../../../hooks/useUser';
import CreatePostModal from './CreatePostModal';
import ForumThread from './ForumThread';

interface ForumPost {
  id: string;
  title: string;
  content: string;
  anonymous_name: string;
  created_at: string;
  category: string;
  reply_count: number;
  last_activity: string;
  is_pinned: boolean;
  is_solved: boolean;
  vote_score: number;
  user_vote?: 'up' | 'down' | null;
}

interface ForumCategory {
  id: string;
  name: string;
  description: string;
  post_count: number;
  color: string;
}

export default function CommunityForums() {
  const { user } = useUser();
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [categories, setCategories] = useState<ForumCategory[]>([]);
  const [selectedPost, setSelectedPost] = useState<ForumPost | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState<'recent' | 'popular' | 'trending'>('recent');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories();
    fetchPosts();
  }, [selectedCategory, sortBy]);

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('forum_categories')
        .select('*, forum_posts(id)')
        .eq('active', true)
        .order('display_order');

      if (error) throw error;

      const processedCategories = data?.map(cat => ({
        ...cat,
        post_count: cat.forum_posts?.length || 0
      })) || [];

      setCategories(processedCategories);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchPosts = async () => {
    try {
      setLoading(true);
      
      let query = supabase
        .from('forum_posts')
        .select(`
          *,
          forum_replies!left(id),
          forum_votes!left(vote_type)
        `)
        .eq('deleted', false);

      if (selectedCategory !== 'all') {
        query = query.eq('category', selectedCategory);
      }

      // Apply sorting
      switch (sortBy) {
        case 'popular':
          query = query.order('vote_score', { ascending: false });
          break;
        case 'trending':
          query = query.order('last_activity', { ascending: false });
          break;
        default:
          query = query.order('created_at', { ascending: false });
      }

      const { data, error } = await query;
      if (error) throw error;

      const processedPosts = data?.map(post => ({
        ...post,
        reply_count: post.forum_replies?.length || 0,
        vote_score: (post.forum_votes?.filter((v: any) => v.vote_type === 'up').length || 0) - 
                   (post.forum_votes?.filter((v: any) => v.vote_type === 'down').length || 0),
        user_vote: post.forum_votes?.find((v: any) => v.user_id === user?.id)?.vote_type || null
      })) || [];

      setPosts(processedPosts);
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const voteOnPost = async (postId: string, voteType: 'up' | 'down') => {
    if (!user) return;

    try {
      // Check if user already voted
      const { data: existingVote } = await supabase
        .from('forum_votes')
        .select('*')
        .eq('post_id', postId)
        .eq('user_id', user.id)
        .single();

      if (existingVote) {
        if (existingVote.vote_type === voteType) {
          // Remove vote if clicking the same vote type
          await supabase
            .from('forum_votes')
            .delete()
            .eq('id', existingVote.id);
        } else {
          // Update vote type
          await supabase
            .from('forum_votes')
            .update({ vote_type: voteType })
            .eq('id', existingVote.id);
        }
      } else {
        // Add new vote
        await supabase
          .from('forum_votes')
          .insert([{
            post_id: postId,
            user_id: user.id,
            vote_type: voteType
          }]);
      }

      // Refresh posts to update vote counts
      fetchPosts();
    } catch (error) {
      console.error('Error voting on post:', error);
    }
  };

  const filteredPosts = posts.filter(post => {
    if (!searchTerm) return true;
    return post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
           post.content.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const getCategoryColor = (categoryId: string) => {
    const category = categories.find(c => c.id === categoryId);
    return category?.color || 'bg-gray-100 text-gray-800';
  };

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInMinutes = Math.floor((now.getTime() - time.getTime()) / (1000 * 60));

    if (diffInMinutes < 1) return 'now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    if (diffInMinutes < 10080) return `${Math.floor(diffInMinutes / 1440)}d ago`;
    return time.toLocaleDateString();
  };

  if (selectedPost) {
    return (
      <ForumThread
        post={selectedPost}
        onBack={() => setSelectedPost(null)}
      />
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-start mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Community Forums</h2>
          <p className="text-gray-600">Connect, share, and support each other</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="h-4 w-4 mr-2" />
          New Post
        </button>
      </div>

      {/* Categories */}
      <div className="mb-6">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              selectedCategory === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All Categories
          </button>
          {categories.map(category => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors flex items-center ${
                selectedCategory === category.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {category.name}
              <span className="ml-2 text-xs opacity-75">({category.post_count})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <input
            type="text"
            placeholder="Search discussions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div className="flex space-x-2">
          {[
            { id: 'recent', label: 'Recent', icon: Clock },
            { id: 'popular', label: 'Popular', icon: TrendingUp },
            { id: 'trending', label: 'Trending', icon: MessageCircle }
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setSortBy(id as any)}
              className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                sortBy === id
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Icon className="h-4 w-4 mr-1" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Posts List */}
      {loading ? (
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="animate-pulse bg-white border border-gray-200 rounded-lg p-6">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gray-200 rounded"></div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : filteredPosts.length === 0 ? (
        <div className="text-center py-12">
          <MessageCircle className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No discussions found</h3>
          <p className="text-gray-600 mb-4">
            {searchTerm 
              ? 'Try adjusting your search terms'
              : 'Be the first to start a conversation in this category'
            }
          </p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Start Discussion
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredPosts.map(post => (
            <div
              key={post.id}
              className="bg-white border border-gray-200 rounded-lg hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => setSelectedPost(post)}
            >
              <div className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center mb-2">
                      {post.is_pinned && (
                        <Pin className="h-4 w-4 text-orange-500 mr-2" />
                      )}
                      <h3 className="text-lg font-semibold text-gray-900 truncate">
                        {post.title}
                      </h3>
                      {post.is_solved && (
                        <span className="ml-2 px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                          Solved
                        </span>
                      )}
                    </div>

                    <p className="text-gray-600 text-sm line-clamp-2 mb-3">
                      {post.content}
                    </p>

                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <span className="flex items-center">
                        <span className={`inline-block w-2 h-2 rounded-full mr-2 ${getCategoryColor(post.category)}`}></span>
                        {categories.find(c => c.id === post.category)?.name || post.category}
                      </span>
                      
                      <span className="flex items-center">
                        <Users className="h-4 w-4 mr-1" />
                        {post.reply_count} replies
                      </span>

                      <span className="flex items-center">
                        <Clock className="h-4 w-4 mr-1" />
                        {formatTimeAgo(post.last_activity || post.created_at)}
                      </span>
                      
                      <span>by {post.anonymous_name}</span>
                    </div>
                  </div>

                  {/* Vote Score */}
                  <div className="flex flex-col items-center ml-4">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        voteOnPost(post.id, 'up');
                      }}
                      className={`p-1 rounded hover:bg-gray-100 transition-colors ${
                        post.user_vote === 'up' ? 'text-green-600' : 'text-gray-400'
                      }`}
                    >
                      <TrendingUp className="h-4 w-4" />
                    </button>
                    <span className="text-sm font-medium text-gray-700 my-1">
                      {post.vote_score}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        voteOnPost(post.id, 'down');
                      }}
                      className={`p-1 rounded hover:bg-gray-100 transition-colors rotate-180 ${
                        post.user_vote === 'down' ? 'text-red-600' : 'text-gray-400'
                      }`}
                    >
                      <TrendingUp className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Post Modal */}
      {showCreateModal && (
        <CreatePostModal
          categories={categories}
          onClose={() => setShowCreateModal(false)}
          onPostCreated={fetchPosts}
        />
      )}
    </div>
  );
}