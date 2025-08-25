import React, { useState, useEffect } from 'react';
import {
  MessageCircle,
  ThumbsUp,
  Heart,
  Share2,
  Bookmark,
  Flag,
  Eye,
  EyeOff,
  Shield,
  Users,
  Star,
  Reply,
  MoreHorizontal,
  Send,
  Smile,
  Gift,
  Award,
  Zap,
  TrendingUp,
  AlertTriangle,
  Check,
  X,
  Plus,
  Minus
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import * as database from '../../lib/database';

interface InteractionProps {
  contentId: string;
  contentType: 'post' | 'comment' | 'story' | 'resource';
  authorId?: string;
  isAnonymous?: boolean;
  initialStats?: InteractionStats;
  onInteraction?: (type: InteractionType, success: boolean) => void;
}

interface InteractionStats {
  likes: number;
  hearts: number;
  bookmarks: number;
  shares: number;
  comments: number;
  views: number;
  helpful_votes: number;
  user_interactions: {
    liked: boolean;
    hearted: boolean;
    bookmarked: boolean;
    shared: boolean;
    flagged: boolean;
    helpful_voted: boolean;
  };
}

type InteractionType = 'like' | 'heart' | 'bookmark' | 'share' | 'comment' | 'flag' | 'helpful';

interface QuickReactionProps {
  contentId: string;
  reactions: ReactionCount[];
  userReaction?: string;
  onReactionAdd: (emoji: string) => void;
  onReactionRemove: (emoji: string) => void;
}

interface ReactionCount {
  emoji: string;
  count: number;
  users: string[]; // Anonymous user handles
}

interface AnonymousCommentProps {
  contentId: string;
  parentId?: string;
  maxDepth?: number;
  currentDepth?: number;
  allowAnonymousReplies?: boolean;
  moderationLevel?: 'none' | 'light' | 'strict';
}

interface Comment {
  id: string;
  content: string;
  author_handle: string;
  anonymous_level: 'full' | 'pseudonymous' | 'verified';
  created_at: string;
  likes: number;
  replies: Comment[];
  is_author: boolean;
  is_helpful: boolean;
  helpful_votes: number;
  moderation_status: 'approved' | 'pending' | 'flagged';
}

// Main Interaction Widget Component
export const AnonymousInteractionWidget: React.FC<InteractionProps> = ({
  contentId,
  contentType,
  authorId,
  isAnonymous = true,
  initialStats,
  onInteraction
}) => {
  const { user } = useAuth();
  const [stats, setStats] = useState<InteractionStats>(
    initialStats || {
      likes: 0,
      hearts: 0,
      bookmarks: 0,
      shares: 0,
      comments: 0,
      views: 0,
      helpful_votes: 0,
      user_interactions: {
        liked: false,
        hearted: false,
        bookmarked: false,
        shared: false,
        flagged: false,
        helpful_voted: false
      }
    }
  );
  
  const [isInteracting, setIsInteracting] = useState<InteractionType | null>(null);
  const [showShareOptions, setShowShareOptions] = useState(false);

  useEffect(() => {
    if (user?.id) {
      loadInteractionStats();
    }
  }, [contentId, user?.id]);

  const loadInteractionStats = async () => {
    try {
      const interactionStats = await database.getContentInteractionStats(
        contentId, 
        user?.id
      );
      setStats(interactionStats);
    } catch (error) {
      console.error('Failed to load interaction stats:', error);
    }
  };

  const handleInteraction = async (type: InteractionType) => {
    if (!user?.id || isInteracting) return;

    setIsInteracting(type);
    try {
      const result = await database.toggleContentInteraction(
        contentId,
        type,
        user.id,
        { anonymous: isAnonymous }
      );

      // Update local state
      setStats(prev => ({
        ...prev,
        [type === 'like' ? 'likes' : type === 'heart' ? 'hearts' : `${type}s`]: result.new_count,
        user_interactions: {
          ...prev.user_interactions,
          [`${type}${type.endsWith('e') ? 'd' : 'ed'}`]: result.user_interacted
        }
      }));

      onInteraction?.(type, true);
    } catch (error) {
      console.error(`Failed to ${type}:`, error);
      onInteraction?.(type, false);
    } finally {
      setIsInteracting(null);
    }
  };

  const handleShare = async (platform?: string) => {
    const shareData = {
      title: 'Check out this HeartConnect community content',
      url: `${window.location.origin}/community/content/${contentId}`,
      text: 'Found something interesting in the HeartConnect community'
    };

    try {
      if (platform === 'native' && navigator.share) {
        await navigator.share(shareData);
      } else if (platform === 'copy') {
        await navigator.clipboard.writeText(shareData.url);
      } else {
        // Default sharing behavior
        setShowShareOptions(!showShareOptions);
        return;
      }
      
      await handleInteraction('share');
      setShowShareOptions(false);
    } catch (error) {
      console.error('Failed to share:', error);
    }
  };

  return (
    <div className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
      {/* Primary Actions */}
      <div className="flex items-center gap-1">
        {/* Like Button */}
        <button
          onClick={() => handleInteraction('like')}
          disabled={isInteracting === 'like'}
          className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200 ${
            stats.user_interactions.liked
              ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900/30'
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          <ThumbsUp className={`h-4 w-4 ${isInteracting === 'like' ? 'animate-pulse' : ''}`} />
          <span className="text-sm font-medium">{stats.likes}</span>
        </button>

        {/* Heart Button */}
        <button
          onClick={() => handleInteraction('heart')}
          disabled={isInteracting === 'heart'}
          className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200 ${
            stats.user_interactions.hearted
              ? 'bg-red-50 dark:bg-red-900/20 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/30'
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          <Heart className={`h-4 w-4 ${
            stats.user_interactions.hearted ? 'fill-current' : ''
          } ${isInteracting === 'heart' ? 'animate-pulse' : ''}`} />
          <span className="text-sm font-medium">{stats.hearts}</span>
        </button>

        {/* Comment Button */}
        <button
          onClick={() => handleInteraction('comment')}
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white transition-all duration-200"
        >
          <MessageCircle className="h-4 w-4" />
          <span className="text-sm font-medium">{stats.comments}</span>
        </button>

        {/* Helpful Vote (for resources/advice) */}
        {(contentType === 'resource' || contentType === 'post') && (
          <button
            onClick={() => handleInteraction('helpful')}
            disabled={isInteracting === 'helpful'}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200 ${
              stats.user_interactions.helpful_voted
                ? 'bg-green-50 dark:bg-green-900/20 text-green-600 hover:bg-green-100 dark:hover:bg-green-900/30'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <Award className={`h-4 w-4 ${isInteracting === 'helpful' ? 'animate-pulse' : ''}`} />
            <span className="text-sm font-medium">{stats.helpful_votes}</span>
          </button>
        )}
      </div>

      {/* Secondary Actions */}
      <div className="flex items-center gap-1">
        {/* Bookmark Button */}
        <button
          onClick={() => handleInteraction('bookmark')}
          disabled={isInteracting === 'bookmark'}
          className={`p-2 rounded-lg transition-all duration-200 ${
            stats.user_interactions.bookmarked
              ? 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600 hover:bg-yellow-100 dark:hover:bg-yellow-900/30'
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          <Bookmark className={`h-4 w-4 ${
            stats.user_interactions.bookmarked ? 'fill-current' : ''
          } ${isInteracting === 'bookmark' ? 'animate-pulse' : ''}`} />
        </button>

        {/* Share Button */}
        <div className="relative">
          <button
            onClick={() => handleShare()}
            className="p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white transition-all duration-200"
          >
            <Share2 className="h-4 w-4" />
          </button>
          
          {/* Share Options Dropdown */}
          {showShareOptions && (
            <div className="absolute bottom-full right-0 mb-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg p-2 min-w-40">
              <button
                onClick={() => handleShare('copy')}
                className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-sm"
              >
                Copy Link
              </button>
              {navigator.share && (
                <button
                  onClick={() => handleShare('native')}
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-sm"
                >
                  Share via System
                </button>
              )}
            </div>
          )}
        </div>

        {/* More Options */}
        <div className="relative">
          <button className="p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white transition-all duration-200">
            <MoreHorizontal className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

// Quick Reaction Component
export const QuickReactionWidget: React.FC<QuickReactionProps> = ({
  contentId,
  reactions,
  userReaction,
  onReactionAdd,
  onReactionRemove
}) => {
  const [showReactionPicker, setShowReactionPicker] = useState(false);
  
  const commonReactions = ['👍', '❤️', '😊', '🎉', '💪', '🙏', '👏', '🔥'];

  const handleReactionClick = (emoji: string) => {
    if (userReaction === emoji) {
      onReactionRemove(emoji);
    } else {
      onReactionAdd(emoji);
    }
    setShowReactionPicker(false);
  };

  return (
    <div className="flex items-center gap-2 p-2 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
      {/* Existing Reactions */}
      <div className="flex items-center gap-1">
        {reactions.slice(0, 6).map((reaction, index) => (
          <button
            key={index}
            onClick={() => handleReactionClick(reaction.emoji)}
            className={`flex items-center gap-1 px-2 py-1 rounded-full text-sm transition-all duration-200 ${
              userReaction === reaction.emoji
                ? 'bg-teal-100 dark:bg-teal-900/20 text-teal-700 dark:text-teal-300 ring-2 ring-teal-300'
                : 'bg-white dark:bg-gray-600 hover:bg-gray-100 dark:hover:bg-gray-500'
            }`}
          >
            <span>{reaction.emoji}</span>
            <span className="text-xs font-medium">{reaction.count}</span>
          </button>
        ))}
      </div>

      {/* Add Reaction Button */}
      <div className="relative">
        <button
          onClick={() => setShowReactionPicker(!showReactionPicker)}
          className="flex items-center justify-center w-8 h-8 rounded-full bg-white dark:bg-gray-600 hover:bg-gray-100 dark:hover:bg-gray-500 transition-colors"
        >
          {showReactionPicker ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
        </button>

        {/* Reaction Picker */}
        {showReactionPicker && (
          <div className="absolute bottom-full left-0 mb-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg p-3">
            <div className="grid grid-cols-4 gap-2">
              {commonReactions.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => handleReactionClick(emoji)}
                  className="w-10 h-10 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex items-center justify-center text-lg"
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Anonymous Comment Component
export const AnonymousCommentWidget: React.FC<AnonymousCommentProps> = ({
  contentId,
  parentId,
  maxDepth = 3,
  currentDepth = 0,
  allowAnonymousReplies = true,
  moderationLevel = 'light'
}) => {
  const { user } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [showComments, setShowComments] = useState(true);

  useEffect(() => {
    loadComments();
  }, [contentId, parentId]);

  const loadComments = async () => {
    try {
      const commentsData = await database.getContentComments(
        contentId,
        parentId,
        { includeReplies: currentDepth < maxDepth }
      );
      setComments(commentsData);
    } catch (error) {
      console.error('Failed to load comments:', error);
    }
  };

  const submitComment = async () => {
    if (!newComment.trim() || !user?.id || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const comment = await database.submitComment({
        content_id: contentId,
        parent_id: parentId,
        content: newComment,
        user_id: user.id,
        anonymous_level: 'pseudonymous'
      });

      setComments(prev => [comment, ...prev]);
      setNewComment('');
      setReplyingTo(null);
    } catch (error) {
      console.error('Failed to submit comment:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderComment = (comment: Comment, depth: number = 0) => (
    <div
      key={comment.id}
      className={`${depth > 0 ? 'ml-8 border-l-2 border-gray-200 dark:border-gray-700 pl-4' : ''}`}
    >
      <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 mb-3">
        {/* Comment Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-teal-100 dark:bg-teal-900/20 rounded-full flex items-center justify-center">
              <Users className="h-4 w-4 text-teal-600" />
            </div>
            <div>
              <span className="font-medium text-gray-900 dark:text-white">
                {comment.author_handle}
              </span>
              {comment.anonymous_level === 'verified' && (
                <Shield className="h-3 w-3 text-blue-500 ml-1 inline" />
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            {comment.is_helpful && (
              <span className="bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-300 px-2 py-1 rounded-full text-xs">
                Helpful
              </span>
            )}
            <span>{new Date(comment.created_at).toLocaleDateString()}</span>
          </div>
        </div>

        {/* Comment Content */}
        <p className="text-gray-700 dark:text-gray-300 mb-3 leading-relaxed whitespace-pre-wrap">
          {comment.content}
        </p>

        {/* Comment Actions */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300">
              <ThumbsUp className="h-3 w-3" />
              {comment.likes}
            </button>
            
            {comment.helpful_votes > 0 && (
              <button className="flex items-center gap-1 text-sm text-green-600">
                <Award className="h-3 w-3" />
                {comment.helpful_votes}
              </button>
            )}
            
            {allowAnonymousReplies && depth < maxDepth && (
              <button
                onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}
                className="text-sm text-teal-600 hover:text-teal-700"
              >
                Reply
              </button>
            )}
          </div>
          
          <div className="flex items-center gap-2">
            {comment.moderation_status === 'flagged' && (
              <AlertTriangle className="h-4 w-4 text-yellow-500" />
            )}
            <button className="text-gray-400 hover:text-gray-600">
              <MoreHorizontal className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Reply Input */}
        {replyingTo === comment.id && (
          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Write an anonymous reply..."
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white resize-none"
            />
            <div className="flex justify-end gap-2 mt-2">
              <button
                onClick={() => setReplyingTo(null)}
                className="px-3 py-1 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={submitComment}
                disabled={!newComment.trim() || isSubmitting}
                className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 disabled:bg-gray-400 text-white px-4 py-1 rounded-lg text-sm transition-colors"
              >
                {isSubmitting ? (
                  <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Send className="h-3 w-3" />
                )}
                Reply
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Nested Replies */}
      {comment.replies && comment.replies.length > 0 && depth < maxDepth && (
        <div className="space-y-0">
          {comment.replies.map(reply => renderComment(reply, depth + 1))}
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Comments Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setShowComments(!showComments)}
          className="flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white"
        >
          <MessageCircle className="h-5 w-5" />
          Comments ({comments.length})
          {showComments ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
        </button>
      </div>

      {showComments && (
        <>
          {/* New Comment Input */}
          {allowAnonymousReplies && !parentId && (
            <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Share your thoughts anonymously..."
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white resize-none"
              />
              
              <div className="flex items-center justify-between mt-3">
                <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                  <Shield className="h-4 w-4" />
                  <span>Anonymous posting enabled</span>
                </div>
                
                <button
                  onClick={submitComment}
                  disabled={!newComment.trim() || isSubmitting}
                  className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  {isSubmitting ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  Comment
                </button>
              </div>
            </div>
          )}

          {/* Comments List */}
          <div className="space-y-0">
            {comments.length > 0 ? (
              comments.map(comment => renderComment(comment))
            ) : (
              <div className="text-center py-8">
                <MessageCircle className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 dark:text-gray-400">
                  No comments yet. Be the first to share your thoughts!
                </p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default {
  AnonymousInteractionWidget,
  QuickReactionWidget,
  AnonymousCommentWidget
};