import React, { useState } from 'react';
import { X, Calendar, Clock, Users, Star, AlertCircle } from 'lucide-react';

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
  category: string;
}

interface WorkshopRegistrationProps {
  workshop: Workshop;
  onClose: () => void;
  onRegistered: () => void;
}

export default function WorkshopRegistration({ workshop, onClose, onRegistered }: WorkshopRegistrationProps) {
  const [preferences, setPreferences] = useState({
    emailReminders: true,
    shareContact: false,
    anonymous: true
  });
  const [questions, setQuestions] = useState('');
  const [loading, setLoading] = useState(false);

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

  const handleRegister = async () => {
    setLoading(true);
    try {
      // Registration logic would be handled by parent component
      onRegistered();
    } catch (error) {
      console.error('Registration failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const dateTime = formatDateTime(workshop.scheduled_at);
  const spotsLeft = workshop.max_participants - workshop.registered_count;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-2xl font-bold text-gray-900">Workshop Registration</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Workshop Info */}
          <div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {workshop.title}
            </h3>
            
            <div className="flex items-start mb-4">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-400 to-blue-500 rounded-full flex items-center justify-center text-white font-bold text-xl mr-4">
                {workshop.expert_name.split(' ').map(n => n[0]).join('')}
              </div>
              <div>
                <p className="font-semibold text-gray-900">{workshop.expert_name}</p>
                <p className="text-sm text-gray-600 mb-2">{workshop.expert_credentials}</p>
                <p className="text-sm text-gray-700">{workshop.expert_bio}</p>
              </div>
            </div>

            <p className="text-gray-700 mb-4">{workshop.description}</p>

            {/* Workshop Details */}
            <div className="bg-gray-50 rounded-lg p-4 space-y-3">
              <div className="flex items-center text-gray-700">
                <Calendar className="h-5 w-5 mr-3 text-blue-600" />
                <span>{dateTime.date}</span>
              </div>
              <div className="flex items-center text-gray-700">
                <Clock className="h-5 w-5 mr-3 text-green-600" />
                <span>{dateTime.time} • {workshop.duration_minutes} minutes</span>
              </div>
              <div className="flex items-center text-gray-700">
                <Users className="h-5 w-5 mr-3 text-purple-600" />
                <span>
                  {workshop.registered_count}/{workshop.max_participants} registered
                  {spotsLeft <= 5 && spotsLeft > 0 && (
                    <span className="ml-2 text-orange-600 font-medium">
                      (Only {spotsLeft} spots left!)
                    </span>
                  )}
                </span>
              </div>
            </div>
          </div>

          {/* Registration Preferences */}
          <div>
            <h4 className="font-semibold text-gray-900 mb-4">Registration Preferences</h4>
            
            <div className="space-y-3">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={preferences.emailReminders}
                  onChange={(e) => setPreferences(prev => ({ ...prev, emailReminders: e.target.checked }))}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="ml-3 text-sm text-gray-700">
                  Send me email reminders about this workshop
                </span>
              </label>

              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={preferences.anonymous}
                  onChange={(e) => setPreferences(prev => ({ ...prev, anonymous: e.target.checked }))}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="ml-3 text-sm text-gray-700">
                  Participate anonymously in the workshop
                </span>
              </label>

              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={preferences.shareContact}
                  onChange={(e) => setPreferences(prev => ({ ...prev, shareContact: e.target.checked }))}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="ml-3 text-sm text-gray-700">
                  Allow other participants to connect with me after the workshop
                </span>
              </label>
            </div>
          </div>

          {/* Questions/Comments */}
          <div>
            <h4 className="font-semibold text-gray-900 mb-2">
              Questions or Topics You'd Like Covered (Optional)
            </h4>
            <textarea
              value={questions}
              onChange={(e) => setQuestions(e.target.value)}
              placeholder="Share any specific questions or topics you'd like the expert to address..."
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              maxLength={500}
            />
            <p className="text-xs text-gray-500 mt-1">{questions.length}/500 characters</p>
          </div>

          {/* Privacy Notice */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start">
              <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5 mr-3 flex-shrink-0" />
              <div className="text-sm">
                <h5 className="font-medium text-blue-900 mb-1">Privacy Protection</h5>
                <ul className="text-blue-800 space-y-1">
                  <li>• Your participation can be completely anonymous</li>
                  <li>• Personal information is never shared without consent</li>
                  <li>• Questions submitted are anonymized before being shared</li>
                  <li>• Workshop recordings protect participant privacy</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Registration Actions */}
          <div className="flex justify-end space-x-4 pt-4 border-t">
            <button
              onClick={onClose}
              className="px-6 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleRegister}
              disabled={loading || spotsLeft === 0}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Registering...' : spotsLeft === 0 ? 'Workshop Full' : 'Register Now'}
            </button>
          </div>

          {/* What Happens Next */}
          <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-600">
            <h5 className="font-medium text-gray-900 mb-2">What happens next?</h5>
            <ul className="space-y-1">
              <li>• You'll receive a confirmation email with workshop details</li>
              <li>• Join link and materials will be sent 24 hours before the session</li>
              <li>• Reminder notifications will be sent if you opted in</li>
              <li>• Recording will be available to registered participants after the workshop</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}