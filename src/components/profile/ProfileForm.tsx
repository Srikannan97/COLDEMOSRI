import React, { useState, useEffect } from 'react';
import {
  User,
  Mail,
  MapPin,
  Calendar,
  Users,
  FileText,
  Camera,
  Upload,
  X,
  Plus,
  Loader,
  AlertCircle,
  Check
} from 'lucide-react';
import * as database from '../../lib/database';
import { decryptUserData, encryptUserData } from '../../lib/encryption/user-data-encryption';

// Utility function to calculate age from birth date
const calculateAge = (birthDate: string): number => {
  if (!birthDate) return 0;

  const today = new Date();
  const birth = new Date(birthDate);

  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }

  return age;
};

interface ProfileFormProps {
  profileData: any;
  onSave: (data: any) => Promise<void>;
  saving: boolean;
}

interface FormData {
  first_name: string;
  last_name: string;
  gender: string;
  location: string;
  bio: string;
  interests: string[];
  profile_photo_url: string;
  occupation: string;
  education: string;
  height: string;
  exercise_frequency: string;
  drinking: string;
  smoking: string;
  diet: string;
  religion: string;
  political_views: string;
  languages: string[];
}

const ProfileForm: React.FC<ProfileFormProps> = ({ profileData, onSave, saving }) => {
  const [formData, setFormData] = useState<FormData>({
    first_name: '',
    last_name: '',
    gender: '',
    location: '',
    bio: '',
    interests: [],
    profile_photo_url: '',
    occupation: '',
    education: '',
    height: '',
    exercise_frequency: '',
    drinking: '',
    smoking: '',
    diet: '',
    religion: '',
    political_views: '',
    languages: []
  });

  const [newInterest, setNewInterest] = useState('');
  const [newLanguage, setNewLanguage] = useState('');
  const [photoUploading, setPhotoUploading] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string>('');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    if (profileData) {
      setFormData({
        first_name: decryptUserData(profileData.first_name || ''),
        last_name: decryptUserData(profileData.last_name || ''),
        gender: profileData.gender || '',
        location: profileData.location || '',
        bio: profileData.bio || '',
        interests: profileData.interests || [],
        profile_photo_url: profileData.profile_photo_url || '',
        occupation: profileData.occupation || '',
        education: profileData.education || '',
        height: profileData.height || '',
        exercise_frequency: profileData.exercise_frequency || '',
        drinking: profileData.drinking || '',
        smoking: profileData.smoking || '',
        diet: profileData.diet || '',
        religion: profileData.religion || '',
        political_views: profileData.political_views || '',
        languages: profileData.languages || []
      });
      setPhotoPreview(profileData.profile_photo_url || '');
      setHasChanges(false);
    }
  }, [profileData]);

  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.first_name.trim()) {
      newErrors.first_name = 'First name is required';
    }
    if (!formData.last_name.trim()) {
      newErrors.last_name = 'Last name is required';
    }
    if (!formData.gender) {
      newErrors.gender = 'Please select your gender';
    }
    if (!formData.location.trim()) {
      newErrors.location = 'Location is required';
    }
    if (formData.bio.length < 50) {
      newErrors.bio = 'Bio should be at least 50 characters long';
    }
    if (formData.interests.length < 3) {
      newErrors.interests = 'Please add at least 3 interests';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setHasChanges(true);
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleArrayAdd = (field: 'interests' | 'languages', value: string) => {
    if (!value.trim()) return;
    
    const currentArray = formData[field];
    if (!currentArray.includes(value.trim())) {
      setFormData(prev => ({
        ...prev,
        [field]: [...currentArray, value.trim()]
      }));
      setHasChanges(true);
    }
    
    if (field === 'interests') setNewInterest('');
    if (field === 'languages') setNewLanguage('');
  };

  const handleArrayRemove = (field: 'interests' | 'languages', index: number) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index)
    }));
    setHasChanges(true);
  };

  const handlePhotoUpload = async (file: File) => {
    if (!file) return;

    // Validate file
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const maxSize = 5 * 1024 * 1024; // 5MB
    
    if (!allowedTypes.includes(file.type)) {
      setErrors(prev => ({ ...prev, photo: 'Please upload a JPEG, PNG, or WebP image' }));
      return;
    }
    
    if (file.size > maxSize) {
      setErrors(prev => ({ ...prev, photo: 'Image must be smaller than 5MB' }));
      return;
    }

    try {
      setPhotoUploading(true);
      setErrors(prev => ({ ...prev, photo: '' }));

      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setPhotoPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);

      // Upload to storage
      const uploadResult = await database.uploadProfilePhoto(profileData.id, file);
      
      setFormData(prev => ({ ...prev, profile_photo_url: uploadResult.publicUrl }));
      setHasChanges(true);
    } catch (error: any) {
      setErrors(prev => ({ ...prev, photo: 'Failed to upload photo: ' + error.message }));
    } finally {
      setPhotoUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    // Encrypt sensitive personal data before saving
    const encryptedFormData = {
      ...formData,
      first_name: encryptUserData(formData.first_name),
      last_name: encryptUserData(formData.last_name)
    };

    await onSave(encryptedFormData);
    setHasChanges(false);
  };

  const genderOptions = [
    { value: 'man', label: 'Man' },
    { value: 'woman', label: 'Woman' },
    { value: 'non-binary', label: 'Non-binary' },
    { value: 'prefer-not-to-say', label: 'Prefer not to say' }
  ];

  const educationOptions = [
    'High School',
    'Some College',
    "Bachelor's Degree",
    "Master's Degree",
    'PhD/Doctorate',
    'Trade School',
    'Other'
  ];

  const exerciseOptions = [
    'Never',
    'Rarely',
    '1-2 times per week',
    '3-4 times per week',
    '5+ times per week',
    'Daily'
  ];

  const lifestyleOptions = {
    drinking: ['Never', 'Rarely', 'Socially', 'Regularly'],
    smoking: ['Never', 'Rarely', 'Socially', 'Regularly'],
    diet: ['Omnivore', 'Vegetarian', 'Vegan', 'Pescatarian', 'Keto', 'Other']
  };

  const religionOptions = [
    'Christian',
    'Catholic',
    'Jewish',
    'Muslim',
    'Hindu',
    'Buddhist',
    'Sikh',
    'Spiritual but not religious',
    'Agnostic',
    'Atheist',
    'Other',
    'Prefer not to say'
  ];

  const politicalOptions = [
    'Liberal',
    'Moderate',
    'Conservative',
    'Libertarian',
    'Socialist',
    'Other',
    'Prefer not to say'
  ];

  return (
    <div className="space-y-8">
      <div className="text-center">
        <User className="h-12 w-12 text-teal-600 mx-auto mb-4" />
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
          Basic Information
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Share your basic information to help potential matches get to know you
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Profile Photo */}
        <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Profile Photo</h3>
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="relative">
              {photoPreview ? (
                <img
                  src={photoPreview}
                  alt="Profile preview"
                  className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center">
                  <Camera className="h-8 w-8 text-gray-500" />
                </div>
              )}
              {photoUploading && (
                <div className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center">
                  <Loader className="h-6 w-6 text-white animate-spin" />
                </div>
              )}
            </div>
            <div className="flex-1">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => e.target.files?.[0] && handlePhotoUpload(e.target.files[0])}
                className="hidden"
                id="profile-photo"
                disabled={photoUploading}
              />
              <label
                htmlFor="profile-photo"
                className="inline-flex items-center gap-2 bg-white border border-gray-300 rounded-lg px-4 py-2 cursor-pointer hover:bg-gray-50 transition-colors text-gray-700 hover:text-gray-900"
              >
                <Upload className="h-4 w-4" />
                Upload Photo
              </label>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                JPEG, PNG, or WebP. Max 5MB.
              </p>
              {errors.photo && (
                <p className="text-red-600 dark:text-red-400 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  {errors.photo}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Basic Details */}
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              First Name *
            </label>
            <input
              type="text"
              value={formData.first_name}
              onChange={(e) => handleInputChange('first_name', e.target.value)}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-white ${
                errors.first_name ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Enter your first name"
            />
            {errors.first_name && (
              <p className="text-red-600 dark:text-red-400 text-xs mt-1">{errors.first_name}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Last Name *
            </label>
            <input
              type="text"
              value={formData.last_name}
              onChange={(e) => handleInputChange('last_name', e.target.value)}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-white ${
                errors.last_name ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Enter your last name"
            />
            {errors.last_name && (
              <p className="text-red-600 dark:text-red-400 text-xs mt-1">{errors.last_name}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Age
            </label>
            <div className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-700">
              {profileData?.birth_date ? (
                <div className="flex items-center justify-between">
                  <span className="font-medium">
                    {calculateAge(profileData.birth_date)} years old
                  </span>
                  <span className="text-sm text-gray-500">
                    Born: {new Date(profileData.birth_date).toLocaleDateString()}
                  </span>
                </div>
              ) : (
                <span className="text-gray-500 italic">
                  Age will be calculated from your birth date
                </span>
              )}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Age is automatically calculated from your birth date in spiritual analysis settings
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Gender *
            </label>
            <select
              value={formData.gender}
              onChange={(e) => handleInputChange('gender', e.target.value)}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-white ${
                errors.gender ? 'border-red-500' : 'border-gray-300'
              }`}
            >
              <option value="">Select gender</option>
              {genderOptions.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
            {errors.gender && (
              <p className="text-red-600 dark:text-red-400 text-xs mt-1">{errors.gender}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Location *
            </label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => handleInputChange('location', e.target.value)}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-white ${
                errors.location ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="City, State/Country"
            />
            {errors.location && (
              <p className="text-red-600 dark:text-red-400 text-xs mt-1">{errors.location}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Occupation
            </label>
            <input
              type="text"
              value={formData.occupation}
              onChange={(e) => handleInputChange('occupation', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-white"
              placeholder="What do you do for work?"
            />
          </div>
        </div>

        {/* Bio */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Bio *
          </label>
          <textarea
            value={formData.bio}
            onChange={(e) => handleInputChange('bio', e.target.value)}
            rows={4}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-white ${
              errors.bio ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Tell potential matches about yourself, your interests, and what you're looking for in a relationship..."
          />
          <div className="flex justify-between items-center mt-1">
            <span className={`text-xs ${formData.bio.length < 50 ? 'text-red-600' : 'text-gray-500'}`}>
              {formData.bio.length}/500 characters (minimum 50)
            </span>
          </div>
          {errors.bio && (
            <p className="text-red-600 dark:text-red-400 text-xs mt-1">{errors.bio}</p>
          )}
        </div>

        {/* Interests */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Interests * (minimum 3)
          </label>
          <div className="flex gap-2 mb-3">
            <input
              type="text"
              value={newInterest}
              onChange={(e) => setNewInterest(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleArrayAdd('interests', newInterest))}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-white"
              placeholder="Add an interest (e.g., hiking, cooking, reading)"
            />
            <button
              type="button"
              onClick={() => handleArrayAdd('interests', newInterest)}
              className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg transition-colors"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {formData.interests.map((interest, index) => (
              <span
                key={index}
                className="bg-teal-100 dark:bg-teal-900/30 text-teal-800 dark:text-teal-300 px-3 py-1 rounded-full text-sm flex items-center gap-2"
              >
                {interest}
                <button
                  type="button"
                  onClick={() => handleArrayRemove('interests', index)}
                  className="hover:text-red-600 transition-colors"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
          {errors.interests && (
            <p className="text-red-600 dark:text-red-400 text-xs mt-1">{errors.interests}</p>
          )}
        </div>

        {/* Additional Details */}
        <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Additional Details</h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Education
              </label>
              <select
                value={formData.education}
                onChange={(e) => handleInputChange('education', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-white"
              >
                <option value="">Select education level</option>
                {educationOptions.map(option => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Height
              </label>
              <input
                type="text"
                value={formData.height}
                onChange={(e) => handleInputChange('height', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-white"
                placeholder="e.g., 5'8&quot; or 173cm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Exercise Frequency
              </label>
              <select
                value={formData.exercise_frequency}
                onChange={(e) => handleInputChange('exercise_frequency', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-white"
              >
                <option value="">Select frequency</option>
                {exerciseOptions.map(option => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Drinking
              </label>
              <select
                value={formData.drinking}
                onChange={(e) => handleInputChange('drinking', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-white"
              >
                <option value="">Select frequency</option>
                {lifestyleOptions.drinking.map(option => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Smoking
              </label>
              <select
                value={formData.smoking}
                onChange={(e) => handleInputChange('smoking', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-white"
              >
                <option value="">Select frequency</option>
                {lifestyleOptions.smoking.map(option => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Diet
              </label>
              <select
                value={formData.diet}
                onChange={(e) => handleInputChange('diet', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-white"
              >
                <option value="">Select diet type</option>
                {lifestyleOptions.diet.map(option => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Religion
              </label>
              <select
                value={formData.religion}
                onChange={(e) => handleInputChange('religion', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-white"
              >
                <option value="">Select religion</option>
                {religionOptions.map(option => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Political Views
              </label>
              <select
                value={formData.political_views}
                onChange={(e) => handleInputChange('political_views', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-white"
              >
                <option value="">Select political views</option>
                {politicalOptions.map(option => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Languages */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Languages Spoken
          </label>
          <div className="flex gap-2 mb-3">
            <input
              type="text"
              value={newLanguage}
              onChange={(e) => setNewLanguage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleArrayAdd('languages', newLanguage))}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-white"
              placeholder="Add a language (e.g., English, Spanish, French)"
            />
            <button
              type="button"
              onClick={() => handleArrayAdd('languages', newLanguage)}
              className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg transition-colors"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {formData.languages.map((language, index) => (
              <span
                key={index}
                className="bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300 px-3 py-1 rounded-full text-sm flex items-center gap-2"
              >
                {language}
                <button
                  type="button"
                  onClick={() => handleArrayRemove('languages', index)}
                  className="hover:text-red-600 transition-colors"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-between items-center pt-6 border-t border-gray-200 dark:border-gray-700">
          <div className="text-sm text-gray-500 dark:text-gray-400">
            {hasChanges && 'You have unsaved changes'}
          </div>
          <button
            type="submit"
            disabled={saving || !hasChanges}
            className="bg-teal-600 hover:bg-teal-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2"
          >
            {saving ? (
              <>
                <Loader className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Check className="h-4 w-4" />
                Save Profile
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProfileForm;