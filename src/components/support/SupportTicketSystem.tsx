import React, { useState, useEffect } from 'react';
import { Plus, Send, Paperclip, MessageCircle, AlertCircle, CheckCircle, Clock, User, Search, Filter } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface SupportCategory {
  id: string;
  name: string;
  description: string;
  color: string;
  sla_hours: number;
}

interface SupportTicket {
  id: string;
  ticket_number: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  severity: 'cosmetic' | 'minor' | 'major' | 'critical';
  ticket_type: 'bug' | 'feature_request' | 'improvement' | 'question' | 'documentation' | 'performance';
  status: 'open' | 'in_progress' | 'pending' | 'resolved' | 'closed' | 'cancelled';
  category: SupportCategory;
  reported_by: string;
  created_at: string;
  updated_at: string;
  due_date: string;
  sla_breached: boolean;
  browser?: string;
  device_type?: any;
  app_version?: string;
  url_path?: string;
  attachments?: string[];
}

interface TicketComment {
  id: string;
  ticket_id: string;
  comment: string;
  comment_type: 'comment' | 'status_change' | 'assignment' | 'resolution' | 'internal_note';
  is_internal: boolean;
  is_customer_visible: boolean;
  created_by: string;
  created_at: string;
  attachments?: string[];
}

export const SupportTicketSystem: React.FC = () => {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [categories, setCategories] = useState<SupportCategory[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [comments, setComments] = useState<TicketComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNewTicketModal, setShowNewTicketModal] = useState(false);
  const [showTicketDetail, setShowTicketDetail] = useState(false);

  // New ticket form state
  const [newTicket, setNewTicket] = useState({
    title: '',
    description: '',
    category_id: '',
    priority: 'medium' as 'low' | 'medium' | 'high' | 'urgent',
    severity: 'minor' as 'cosmetic' | 'minor' | 'major' | 'critical',
    ticket_type: 'bug' as 'bug' | 'feature_request' | 'improvement' | 'question' | 'documentation' | 'performance',
    attachments: [] as File[],
    browser: '',
    device_type: {},
    url_path: window.location.pathname
  });

  // Comment form state
  const [newComment, setNewComment] = useState({
    comment: '',
    attachments: [] as File[]
  });

  const [filters, setFilters] = useState({
    status: 'all',
    priority: 'all',
    category: 'all',
    search: ''
  });

  useEffect(() => {
    loadCategories();
    loadTickets();
    detectEnvironment();
  }, [user]);

  useEffect(() => {
    if (selectedTicket) {
      loadComments(selectedTicket.id);
    }
  }, [selectedTicket]);

  const detectEnvironment = () => {
    const browser = navigator.userAgent.includes('Chrome') ? 'Chrome' : 
                   navigator.userAgent.includes('Firefox') ? 'Firefox' : 
                   navigator.userAgent.includes('Safari') ? 'Safari' : 'Other';
    
    const deviceInfo = {
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      screenResolution: `${screen.width}x${screen.height}`,
      viewport: `${window.innerWidth}x${window.innerHeight}`,
      language: navigator.language,
      cookieEnabled: navigator.cookieEnabled
    };

    setNewTicket(prev => ({
      ...prev,
      browser,
      device_type: deviceInfo
    }));
  };

  const loadCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('support_categories')
        .select('*')
        .order('name');

      if (error) throw error;
      setCategories(data || []);
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  };

  const loadTickets = async () => {
    try {
      const { data, error } = await supabase
        .from('support_tickets')
        .select(`
          *,
          category:support_categories(*)
        `)
        .eq('reported_by', user?.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTickets(data || []);
    } catch (error) {
      console.error('Error loading tickets:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadComments = async (ticketId: string) => {
    try {
      const { data, error } = await supabase
        .from('ticket_comments')
        .select('*')
        .eq('ticket_id', ticketId)
        .eq('is_customer_visible', true)
        .order('created_at', { ascending: true });

      if (error) throw error;
      setComments(data || []);
    } catch (error) {
      console.error('Error loading comments:', error);
    }
  };

  const createTicket = async () => {
    // Allow demo users to create tickets

    try {
      // Upload attachments if any
      const attachmentUrls: string[] = [];
      for (const file of newTicket.attachments) {
        const userId = user?.id || 'demo-user';
        const fileName = `${userId}/${Date.now()}_${file.name}`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('support-attachments')
          .upload(fileName, file);

        if (uploadError) {
          console.error('Attachment upload error:', uploadError);
        } else {
          const { data: urlData } = supabase.storage
            .from('support-attachments')
            .getPublicUrl(fileName);
          attachmentUrls.push(urlData.publicUrl);
        }
      }

      // Calculate due date based on category SLA
      const category = categories.find(c => c.id === newTicket.category_id);
      const dueDate = new Date();
      dueDate.setHours(dueDate.getHours() + (category?.sla_hours || 24));

      const ticketData = {
        title: newTicket.title,
        description: newTicket.description,
        category_id: newTicket.category_id,
        priority: newTicket.priority,
        severity: newTicket.severity,
        ticket_type: newTicket.ticket_type,
        reported_by: user?.id || 'demo-user',
        reporter_email: user?.email || 'demo@example.com',
        reporter_name: user?.user_metadata?.full_name || user?.email || 'Demo User',
        browser: newTicket.browser,
        device_type: JSON.stringify(newTicket.device_type),
        url_path: newTicket.url_path,
        attachments: attachmentUrls,
        due_date: dueDate.toISOString(),
        status: 'open'
      };

      const { error } = await supabase
        .from('support_tickets')
        .insert([ticketData]);

      if (error) throw error;

      // Reset form and reload tickets
      setNewTicket({
        title: '',
        description: '',
        category_id: '',
        priority: 'medium',
        severity: 'minor',
        ticket_type: 'bug',
        attachments: [],
        browser: newTicket.browser,
        device_type: newTicket.device_type,
        url_path: window.location.pathname
      });

      await loadTickets();
      setShowNewTicketModal(false);
      alert('Support ticket created successfully! You will receive updates via email.');
    } catch (error) {
      console.error('Error creating ticket:', error);
      alert('Error creating support ticket. Please try again.');
    }
  };

  const addComment = async () => {
    if (!selectedTicket || !newComment.comment.trim()) return;

    try {
      // Upload comment attachments
      const attachmentUrls: string[] = [];
      for (const file of newComment.attachments) {
        const fileName = `${user?.id}/${selectedTicket.id}/${Date.now()}_${file.name}`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('support-attachments')
          .upload(fileName, file);

        if (uploadError) {
          console.error('Comment attachment upload error:', uploadError);
        } else {
          const { data: urlData } = supabase.storage
            .from('support-attachments')
            .getPublicUrl(fileName);
          attachmentUrls.push(urlData.publicUrl);
        }
      }

      const commentData = {
        ticket_id: selectedTicket.id,
        comment: newComment.comment,
        comment_type: 'comment',
        is_internal: false,
        is_customer_visible: true,
        created_by: user?.id,
        author_name: user?.user_metadata?.full_name || user?.email,
        author_email: user?.email,
        attachments: attachmentUrls
      };

      const { error } = await supabase
        .from('ticket_comments')
        .insert([commentData]);

      if (error) throw error;

      // Reset comment form and reload
      setNewComment({ comment: '', attachments: [] });
      await loadComments(selectedTicket.id);
    } catch (error) {
      console.error('Error adding comment:', error);
      alert('Error adding comment. Please try again.');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'text-blue-600 bg-blue-100';
      case 'in_progress': return 'text-yellow-600 bg-yellow-100';
      case 'pending': return 'text-orange-600 bg-orange-100';
      case 'resolved': return 'text-green-600 bg-green-100';
      case 'closed': return 'text-gray-600 bg-gray-100';
      case 'cancelled': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'text-red-700 bg-red-200';
      case 'high': return 'text-orange-700 bg-orange-200';
      case 'medium': return 'text-yellow-700 bg-yellow-200';
      case 'low': return 'text-green-700 bg-green-200';
      default: return 'text-gray-700 bg-gray-200';
    }
  };

  const filteredTickets = tickets.filter(ticket => {
    const matchesStatus = filters.status === 'all' || ticket.status === filters.status;
    const matchesPriority = filters.priority === 'all' || ticket.priority === filters.priority;
    const matchesCategory = filters.category === 'all' || ticket.category?.id === filters.category;
    const matchesSearch = !filters.search || 
      ticket.title.toLowerCase().includes(filters.search.toLowerCase()) ||
      ticket.ticket_number.toLowerCase().includes(filters.search.toLowerCase()) ||
      ticket.description.toLowerCase().includes(filters.search.toLowerCase());

    return matchesStatus && matchesPriority && matchesCategory && matchesSearch;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="mb-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Support Center</h1>
            <p className="text-gray-600">Get help with HeartConnect</p>
          </div>
          <button
            onClick={() => setShowNewTicketModal(true)}
            className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
          >
            <Plus size={20} />
            Create Ticket
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <Search size={16} className="inline mr-1" />
              Search
            </label>
            <input
              type="text"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
              placeholder="Search tickets..."
              value={filters.search}
              onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
              value={filters.status}
              onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
            >
              <option value="all">All Status</option>
              <option value="open">Open</option>
              <option value="in_progress">In Progress</option>
              <option value="pending">Pending</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
              value={filters.priority}
              onChange={(e) => setFilters(prev => ({ ...prev, priority: e.target.value }))}
            >
              <option value="all">All Priorities</option>
              <option value="urgent">Urgent</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
              value={filters.category}
              onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))}
            >
              <option value="all">All Categories</option>
              {categories.map(category => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Tickets List */}
      <div className="space-y-4">
        {filteredTickets.map((ticket) => (
          <div
            key={ticket.id}
            className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
            onClick={() => {
              setSelectedTicket(ticket);
              setShowTicketDetail(true);
            }}
          >
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-mono text-sm text-purple-600 bg-purple-50 px-2 py-1 rounded">
                      {ticket.ticket_number}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(ticket.status)}`}>
                      {ticket.status.replace('_', ' ')}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(ticket.priority)}`}>
                      {ticket.priority}
                    </span>
                    {ticket.sla_breached && (
                      <span className="text-red-600 bg-red-100 px-2 py-1 rounded-full text-xs font-medium">
                        SLA Breached
                      </span>
                    )}
                  </div>
                  
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {ticket.title}
                  </h3>
                  
                  <p className="text-gray-600 text-sm line-clamp-2 mb-3">
                    {ticket.description}
                  </p>
                  
                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: ticket.category?.color }}
                      ></span>
                      {ticket.category?.name}
                    </span>
                    <span>Created {new Date(ticket.created_at).toLocaleDateString()}</span>
                    <span>Due {new Date(ticket.due_date).toLocaleDateString()}</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 ml-4">
                  {ticket.attachments && ticket.attachments.length > 0 && (
                    <Paperclip size={16} className="text-gray-400" />
                  )}
                  <MessageCircle size={16} className="text-gray-400" />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredTickets.length === 0 && (
        <div className="text-center py-12">
          <AlertCircle size={48} className="text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 text-lg mb-2">No tickets found</p>
          <p className="text-gray-400">Create your first support ticket to get started.</p>
        </div>
      )}

      {/* New Ticket Modal */}
      {showNewTicketModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-xl font-semibold mb-4">Create Support Ticket</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                    placeholder="Brief description of the issue"
                    value={newTicket.title}
                    onChange={(e) => setNewTicket(prev => ({ ...prev, title: e.target.value }))}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
                    <select
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                      value={newTicket.category_id}
                      onChange={(e) => setNewTicket(prev => ({ ...prev, category_id: e.target.value }))}
                    >
                      <option value="">Select category</option>
                      {categories.map(category => (
                        <option key={category.id} value={category.id}>{category.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                    <select
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                      value={newTicket.ticket_type}
                      onChange={(e) => setNewTicket(prev => ({ 
                        ...prev, 
                        ticket_type: e.target.value as any 
                      }))}
                    >
                      <option value="bug">Bug Report</option>
                      <option value="feature_request">Feature Request</option>
                      <option value="improvement">Improvement</option>
                      <option value="question">Question</option>
                      <option value="documentation">Documentation</option>
                      <option value="performance">Performance</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                    <select
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                      value={newTicket.priority}
                      onChange={(e) => setNewTicket(prev => ({ 
                        ...prev, 
                        priority: e.target.value as any 
                      }))}
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
                  <textarea
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                    rows={5}
                    placeholder="Please provide detailed information about your issue including steps to reproduce, expected behavior, and actual behavior..."
                    value={newTicket.description}
                    onChange={(e) => setNewTicket(prev => ({ ...prev, description: e.target.value }))}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    <Paperclip size={16} className="inline mr-1" />
                    Attachments
                  </label>
                  <input
                    type="file"
                    multiple
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                    onChange={(e) => setNewTicket(prev => ({ 
                      ...prev, 
                      attachments: Array.from(e.target.files || []) 
                    }))}
                  />
                  {newTicket.attachments.length > 0 && (
                    <p className="text-sm text-gray-500 mt-1">
                      {newTicket.attachments.length} file(s) selected
                    </p>
                  )}
                </div>

                {/* Environment Info (Read-only) */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Environment Information</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-gray-600">
                    <div>Browser: {newTicket.browser}</div>
                    <div>Page: {newTicket.url_path}</div>
                    <div>Platform: {newTicket.device_type?.platform}</div>
                    <div>Screen: {newTicket.device_type?.screenResolution}</div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  onClick={() => setShowNewTicketModal(false)}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={createTicket}
                  disabled={!newTicket.title || !newTicket.description || !newTicket.category_id}
                  className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Create Ticket
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Ticket Detail Modal */}
      {showTicketDetail && selectedTicket && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-mono text-lg font-semibold text-purple-600">
                      {selectedTicket.ticket_number}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(selectedTicket.status)}`}>
                      {selectedTicket.status.replace('_', ' ')}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getPriorityColor(selectedTicket.priority)}`}>
                      {selectedTicket.priority}
                    </span>
                  </div>
                  <h2 className="text-xl font-semibold text-gray-900 mb-2">
                    {selectedTicket.title}
                  </h2>
                  <div className="text-sm text-gray-500">
                    Created {new Date(selectedTicket.created_at).toLocaleString()} • 
                    Due {new Date(selectedTicket.due_date).toLocaleString()}
                  </div>
                </div>
                <button
                  onClick={() => setShowTicketDetail(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>

              {/* Ticket Description */}
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <h3 className="font-medium mb-2">Description</h3>
                <p className="text-gray-700 whitespace-pre-wrap">{selectedTicket.description}</p>
              </div>

              {/* Comments */}
              <div className="mb-6">
                <h3 className="font-medium mb-4">Comments & Updates</h3>
                <div className="space-y-4 max-h-64 overflow-y-auto">
                  {comments.map((comment) => (
                    <div key={comment.id} className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <User size={16} className="text-gray-400" />
                          <span className="font-medium text-sm">
                            {comment.created_by === user?.id ? 'You' : 'Support Team'}
                          </span>
                        </div>
                        <span className="text-xs text-gray-500">
                          {new Date(comment.created_at).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-gray-700 whitespace-pre-wrap">{comment.comment}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Add Comment */}
              {selectedTicket.status !== 'closed' && (
                <div className="border-t pt-4">
                  <h4 className="font-medium mb-3">Add Comment</h4>
                  <textarea
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500 mb-3"
                    rows={3}
                    placeholder="Add your comment or additional information..."
                    value={newComment.comment}
                    onChange={(e) => setNewComment(prev => ({ ...prev, comment: e.target.value }))}
                  />
                  
                  <div className="flex justify-between items-center">
                    <input
                      type="file"
                      multiple
                      className="text-sm"
                      onChange={(e) => setNewComment(prev => ({ 
                        ...prev, 
                        attachments: Array.from(e.target.files || []) 
                      }))}
                    />
                    
                    <button
                      onClick={addComment}
                      disabled={!newComment.comment.trim()}
                      className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-md hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Send size={16} />
                      Send Comment
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};