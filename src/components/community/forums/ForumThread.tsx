import React, { useState, useEffect } from 'react';
import { ArrowLeft, MessageCircle, Heart, Flag, Share2, Bookmark, TrendingUp } from 'lucide-react';
import { supabase } from '../../../lib/database';
import { useUser } from '../../../hooks/useUser';

interface ForumPost {
  id: string;
  title: string;
  content: string;
  anonymous_name: string;
  created_at: string;
  category: string;
  vote_score: number;
  user_vote?: 'up' | 'down' | null;
}

interface Reply {
  id: string;
  content: string;
  anonymous_name: string;
  created_at: string;
  parent_reply_id?: string;
  vote_score: number;
  user_vote?: 'up' | 'down' | null;
  is_solution: boolean;
  level: number;
}

interface ForumThreadProps {
  post: ForumPost;
  onBack: () => void;
}

export default function ForumThread({ post, onBack }: ForumThreadProps) {
  const { user } = useUser();
  const [replies, setReplies] = useState<Reply[]>([]);
  const [newReply, setNewReply] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [anonymousName, setAnonymousName] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    generateAnonymousName();
    fetchReplies();
  }, [post.id]);

  const generateAnonymousName = () => {
    const adjectives = [
      'Caring', 'Supportive', 'Understanding', 'Gentle', 'Wise',
      'Compassionate', 'Thoughtful', 'Patient', 'Kind', 'Loving'
    ];
    const nouns = [
      'Heart', 'Soul', 'Spirit', 'Friend', 'Helper',
      'Listener', 'Supporter', 'Guide', 'Companion', 'Angel'
    ];
    
    const adjective = adjectives[Math.floor(Math.random() * adjectives.length)];
    const noun = nouns[Math.floor(Math.random() * nouns.length)];
    const number = Math.floor(Math.random() * 999) + 1;
    
    setAnonymousName(`${adjective}${noun}${number}`);
  };

  const fetchReplies = async () => {
    try {
      const { data, error } = await supabase
        .from('forum_replies')
        .select(`
          *,
          reply_votes!left(vote_type, user_id)
        `)
        .eq('post_id', post.id)
        .eq('deleted', false)
        .order('created_at', { ascending: true });

      if (error) throw error;

      // Process replies and calculate vote scores
      const processedReplies = data?.map(reply => {
        const upVotes = reply.reply_votes?.filter((v: any) => v.vote_type === 'up').length || 0;
        const downVotes = reply.reply_votes?.filter((v: any) => v.vote_type === 'down').length || 0;
        const userVote = reply.reply_votes?.find((v: any) => v.user_id === user?.id)?.vote_type || null;
        
        return {
          ...reply,
          vote_score: upVotes - downVotes,
          user_vote: userVote,
          level: 0 // Calculate nesting level based on parent_reply_id
        };
      }) || [];

      // Calculate nesting levels
      const calculateLevels = (replies: any[], parentId: string | null = null, level = 0): any[] => {
        return replies
          .filter(reply => reply.parent_reply_id === parentId)
          .map(reply => ({
            ...reply,
            level,
            children: calculateLevels(replies, reply.id, level + 1)
          }));
      };

      const nestedReplies = calculateLevels(processedReplies);
      const flatReplies = flattenReplies(nestedReplies);
      
      setReplies(flatReplies);
    } catch (error) {
      console.error('Error fetching replies:', error);
    } finally {
      setLoading(false);
    }
  };

  const flattenReplies = (replies: any[]): Reply[] => {
    const flattened: Reply[] = [];
    
    const flatten = (repliesArray: any[]) => {
      repliesArray.forEach(reply => {
        flattened.push(reply);
        if (reply.children && reply.children.length > 0) {
          flatten(reply.children);
        }
      });
    };
    
    flatten(replies);
    return flattened;
  };

  const submitReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReply.trim() || !user) return;

    try {
      const { data, error } = await supabase
        .from('forum_replies')
        .insert([{
          post_id: post.id,
          parent_reply_id: replyingTo,
          user_id: user.id,
          anonymous_name: anonymousName,
          content: newReply.trim(),
          created_at: new Date().toISOString(),
          is_solution: false
        }])
        .select()
        .single();

      if (error) throw error;

      // Update post's last activity
      await supabase
        .from('forum_posts')
        .update({ last_activity: new Date().toISOString() })
        .eq('id', post.id);

      setNewReply('');
      setReplyingTo(null);
      fetchReplies();

      // Log activity
      await supabase.from('community_activity').insert([{
        action: 'forum_reply_created',
        user_id: user.id,
        anonymous_id: anonymousName,
        metadata: { 
          post_id: post.id,
          reply_id: data.id 
        },
        timestamp: new Date().toISOString()
      }]);

    } catch (error) {
      console.error('Error submitting reply:', error);
    }
  };

  const voteOnReply = async (replyId: string, voteType: 'up' | 'down') => {
    if (!user) return;

    try {
      // Check existing vote
      const { data: existingVote } = await supabase
        .from('reply_votes')
        .select('*')
        .eq('reply_id', replyId)
        .eq('user_id', user.id)
        .single();

      if (existingVote) {
        if (existingVote.vote_type === voteType) {
          // Remove vote
          await supabase
            .from('reply_votes')
            .delete()
            .eq('id', existingVote.id);
        } else {
          // Update vote
          await supabase
            .from('reply_votes')
            .update({ vote_type: voteType })
            .eq('id', existingVote.id);
        }
      } else {
        // Add new vote
        await supabase
          .from('reply_votes')
          .insert([{
            reply_id: replyId,
            user_id: user.id,
            vote_type: voteType
          }]);
      }

      fetchReplies();
    } catch (error) {
      console.error('Error voting on reply:', error);
    }
  };

  const markAsSolution = async (replyId: string) => {
    if (!user) return;

    try {
      await supabase
        .from('forum_replies')
        .update({ is_solution: true })
        .eq('id', replyId);

      await supabase
        .from('forum_posts')
        .update({ is_solved: true })
        .eq('id', post.id);

      fetchReplies();
    } catch (error) {
      console.error('Error marking solution:', error);
    }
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

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={onBack}
          className="flex items-center text-blue-600 hover:text-blue-800 mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Forums
        </button>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white font-bold mr-4">
                {post.anonymous_name.charAt(0)}
              </div>
              <div>
                <p className="font-semibold text-gray-900">{post.anonymous_name}</p>
                <p className="text-sm text-gray-500">{formatTimeAgo(post.created_at)}</p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100">
                <Bookmark className="h-4 w-4" />
              </button>
              <button className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100">
                <Share2 className="h-4 w-4" />
              </button>
              <button className="p-2 text-gray-400 hover:text-red-500 rounded-full hover:bg-gray-100">
                <Flag className="h-4 w-4" />
              </button>
            </div>
          </div>

          <h1 className="text-2xl font-bold text-gray-900 mb-4">{post.title}</h1>
          
          <div className="prose prose-sm max-w-none mb-6">
            <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
              {post.content}
            </p>
          </div>

          <div className="flex items-center justify-between pt-4 border-t">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => voteOnReply(post.id, 'up')}
                  className={`flex items-center px-3 py-1 rounded-full transition-colors ${
                    post.user_vote === 'up'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <TrendingUp className="h-4 w-4 mr-1" />
                  {post.vote_score > 0 && post.vote_score}
                </button>
                
                <button
                  onClick={() => voteOnReply(post.id, 'down')}
                  className={`p-1 rounded-full transition-colors rotate-180 ${
                    post.user_vote === 'down'
                      ? 'bg-red-100 text-red-700'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <TrendingUp className="h-4 w-4" />
                </button>
              </div>

              <div className="flex items-center text-gray-500">
                <MessageCircle className="h-4 w-4 mr-1" />
                <span className="text-sm">{replies.length} replies</span>
              </div>
            </div>

            <span className="text-xs text-gray-400 capitalize">
              {post.category}
            </span>
          </div>
        </div>
      </div>

      {/* Replies */}
      <div className="space-y-4 mb-6">
        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex items-start space-x-4">
                  <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
                    <div className="space-y-2">
                      <div className="h-3 bg-gray-200 rounded w-full"></div>
                      <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : replies.length === 0 ? (
          <div className="text-center py-8 bg-gray-50 rounded-lg">
            <MessageCircle className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No replies yet</h3>
            <p className="text-gray-600">Be the first to share your thoughts!</p>
          </div>
        ) : (
          replies.map((reply) => (
            <div
              key={reply.id}
              className={`bg-white rounded-lg border border-gray-200 p-6 ${
                reply.level > 0 ? `ml-${Math.min(reply.level * 8, 16)}` : ''
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center text-white font-medium mr-3">
                    {reply.anonymous_name.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center">
                      <p className="font-medium text-gray-900">{reply.anonymous_name}</p>
                      {reply.is_solution && (
                        <span className="ml-2 px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                          ✓ Solution
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-500">{formatTimeAgo(reply.created_at)}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => voteOnReply(reply.id, 'up')}
                    className={`p-1 rounded transition-colors ${
                      reply.user_vote === 'up'
                        ? 'bg-green-100 text-green-700'
                        : 'text-gray-400 hover:text-green-600'
                    }`}
                  >
                    <TrendingUp className="h-4 w-4" />
                  </button>
                  <span className="text-sm font-medium text-gray-700">
                    {reply.vote_score}
                  </span>
                  <button
                    onClick={() => voteOnReply(reply.id, 'down')}
                    className={`p-1 rounded transition-colors rotate-180 ${
                      reply.user_vote === 'down'
                        ? 'bg-red-100 text-red-700'
                        : 'text-gray-400 hover:text-red-600'
                    }`}
                  >
                    <TrendingUp className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="prose prose-sm max-w-none mb-4">
                <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                  {reply.content}
                </p>
              </div>

              <div className="flex items-center space-x-4 text-sm">
                <button
                  onClick={() => setReplyingTo(reply.id)}
                  className="text-blue-600 hover:text-blue-800"
                >
                  Reply
                </button>
                
                {!reply.is_solution && (
                  <button
                    onClick={() => markAsSolution(reply.id)}
                    className="text-green-600 hover:text-green-800"
                  >
                    Mark as Solution
                  </button>
                )}

                <button className="text-gray-400 hover:text-red-500">
                  Report
                </button>
              </div>

              {/* Nested Reply Form */}
              {replyingTo === reply.id && (
                <form onSubmit={submitReply} className="mt-4 p-4 bg-gray-50 rounded-lg">
                  <textarea
                    value={newReply}
                    onChange={(e) => setNewReply(e.target.value)}
                    placeholder={`Reply to ${reply.anonymous_name}...`}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    maxLength={2000}
                  />
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-xs text-gray-500">
                      Replying as {anonymousName}
                    </span>
                    <div className="flex space-x-2">
                      <button
                        type="button"
                        onClick={() => setReplyingTo(null)}
                        className="px-3 py-1 text-gray-600 text-sm hover:text-gray-800"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={!newReply.trim()}
                        className="px-4 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Reply
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          ))
        )}
      </div>

      {/* Main Reply Form */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <form onSubmit={submitReply}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Add your reply
            </label>
            <textarea
              value={newReply}
              onChange={(e) => setNewReply(e.target.value)}
              placeholder="Share your thoughts and support others..."
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              maxLength={2000}
            />
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-500">
              Posting as <strong>{anonymousName}</strong>
            </span>
            <button
              type="submit"
              disabled={!newReply.trim()}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Post Reply
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}