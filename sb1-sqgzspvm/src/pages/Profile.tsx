import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  PencilIcon,
  LinkIcon,
  CalendarDaysIcon,
  MapPinIcon,
  CheckBadgeIcon,
  ArrowUpOnSquareIcon,
  UserPlusIcon,
  ChatBubbleLeftIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../hooks/useAuth';

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    name: '',
    bio: '',
    interests: '',
    branch: '',
    year: '',
    hostel: '',
    instagram: '',
    linkedin: '',
    github: '',
  });
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (user && !isEditing) {
      setEditData({
        name: user.name || '',
        bio: user.bio || '',
        interests: Array.isArray(user.interests) ? user.interests.join(', ') : '',
        branch: user.branch || '',
        year: user.year?.toString() || '',
        hostel: user.hostel || '',
        instagram: user.socialLinks?.instagram || '',
        linkedin: user.socialLinks?.linkedin || '',
        github: user.socialLinks?.github || '',
      });
      setAvatarPreview(user.avatar);
    }
  }, [user, isEditing]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerFileSelect = () => {
    if (isEditing) {
      fileInputRef.current?.click();
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const interests = editData.interests
        .split(',')
        .map((i) => i.trim())
        .filter(Boolean);

      await updateProfile({
        name: editData.name,
        avatar: avatarPreview,
        bio: editData.bio,
        branch: editData.branch,
        year: editData.year ? parseInt(editData.year) : null,
        hostel: editData.hostel,
        interests,
        socialLinks: {
          instagram: editData.instagram,
          linkedin: editData.linkedin,
          github: editData.github,
        },
      });

      setIsEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Failed to update profile. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setAvatarPreview(user?.avatar || null);
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-gray-500 dark:text-gray-400">Loading profile...</div>
      </div>
    );
  }

  const userStats = {
    following: user.following?.length || 0,
    followers: user.followers?.length || 0,
    posts: 0,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 font-sans text-gray-800 dark:text-gray-200">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <motion.div
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="h-40 sm:h-56 bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 relative" />

          <div className="relative px-6 pb-6">
            <div className="flex flex-col sm:flex-row sm:items-end sm:space-x-6 -mt-16 sm:-mt-20">
              <div className="relative mx-auto sm:mx-0 flex-shrink-0">
                {avatarPreview ? (
                  <motion.img
                    src={avatarPreview}
                    alt={user.name || 'User Avatar'}
                    className="w-28 h-28 sm:w-36 sm:h-36 rounded-full border-4 border-white dark:border-gray-800 object-cover bg-gray-300 dark:bg-gray-600 shadow-lg"
                  />
                ) : (
                  <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-full border-4 border-white dark:border-gray-800 bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-4xl shadow-lg">
                    {user.name?.[0]?.toUpperCase() || 'U'}
                  </div>
                )}
                {isEditing && (
                  <button
                    onClick={triggerFileSelect}
                    className="absolute bottom-1 right-1 bg-blue-600 hover:bg-blue-700 text-white rounded-full p-2 shadow-md transition transform hover:scale-110"
                    aria-label="Change profile picture"
                  >
                    <ArrowUpOnSquareIcon className="w-5 h-5" />
                  </button>
                )}
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/*"
                  className="hidden"
                />
              </div>

              <div className="flex-1 text-center sm:text-left mt-4 sm:mt-0 sm:pb-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editData.name}
                        onChange={(e) =>
                          setEditData({ ...editData, name: e.target.value })
                        }
                        className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white bg-gray-100 dark:bg-gray-700 border-2 border-purple-500 focus:outline-none rounded px-2 py-1 mb-1 w-full sm:w-auto"
                      />
                    ) : (
                      <div className="flex items-center justify-center sm:justify-start mb-1">
                        <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white">
                          {user.name || 'User Name'}
                        </h1>
                        {user.isVerified && (
                          <CheckBadgeIcon className="w-6 h-6 text-blue-500 ml-2 flex-shrink-0" />
                        )}
                      </div>
                    )}
                    <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base">
                      {isEditing ? (
                        <>
                          <input
                            type="text"
                            value={editData.branch}
                            onChange={(e) =>
                              setEditData({ ...editData, branch: e.target.value })
                            }
                            placeholder="Branch"
                            className="input-edit-sm"
                          />{' '}
                          • Year{' '}
                          <input
                            type="number"
                            value={editData.year}
                            onChange={(e) =>
                              setEditData({ ...editData, year: e.target.value })
                            }
                            placeholder="Year"
                            className="input-edit-sm w-16"
                          />
                        </>
                      ) : (
                        <>
                          {user.branch || 'Branch'} • Year {user.year || '?'}
                        </>
                      )}
                    </p>
                    <div className="flex items-center justify-center sm:justify-start mt-1 text-sm text-gray-500 dark:text-gray-500">
                      <MapPinIcon className="w-4 h-4 mr-1 flex-shrink-0" />
                      {isEditing ? (
                        <input
                          type="text"
                          value={editData.hostel}
                          onChange={(e) =>
                            setEditData({ ...editData, hostel: e.target.value })
                          }
                          placeholder="Location"
                          className="input-edit-sm"
                        />
                      ) : (
                        user.hostel || 'Location'
                      )}
                      <CalendarDaysIcon className="w-4 h-4 ml-3 mr-1 flex-shrink-0" />
                      Joined{' '}
                      {user.joinDate?.toLocaleDateString('en-US', {
                        month: 'long',
                        year: 'numeric',
                      }) || 'N/A'}
                    </div>
                  </div>
                  <div className="flex items-center justify-center sm:justify-end space-x-2 mt-4 sm:mt-0">
                    {isEditing ? (
                      <div className="flex space-x-2">
                        <button
                          onClick={handleSave}
                          disabled={isSaving}
                          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition text-sm font-medium shadow-md disabled:opacity-50"
                        >
                          {isSaving ? 'Saving...' : 'Save'}
                        </button>
                        <button
                          onClick={handleCancelEdit}
                          disabled={isSaving}
                          className="px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500 transition text-sm font-medium"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setIsEditing(true)}
                        className="flex items-center px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition text-sm font-medium shadow-sm"
                      >
                        <PencilIcon className="w-4 h-4 mr-2" />
                        Edit Profile
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-center sm:justify-start mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
              <div className="grid grid-cols-3 gap-8 text-center w-full max-w-sm sm:max-w-none sm:w-auto">
                <div>
                  <p className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                    {userStats.following}
                  </p>
                  <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                    Following
                  </p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                    {userStats.followers}
                  </p>
                  <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                    Followers
                  </p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                    {userStats.posts}
                  </p>
                  <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                    Posts
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-6">
            <motion.div
              className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
            >
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                About
              </h2>
              {isEditing ? (
                <textarea
                  value={editData.bio}
                  onChange={(e) =>
                    setEditData({ ...editData, bio: e.target.value })
                  }
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Tell others about yourself..."
                />
              ) : (
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-sm">
                  {user.bio || 'No bio available yet.'}
                </p>
              )}
            </motion.div>

            <motion.div
              className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Interests
              </h3>
              {isEditing ? (
                <div>
                  <input
                    type="text"
                    value={editData.interests}
                    onChange={(e) =>
                      setEditData({ ...editData, interests: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="React, Python, AI, etc."
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Separate interests with commas.
                  </p>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {user.interests && user.interests.length > 0 ? (
                    user.interests.map((interest, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-sm rounded-full font-medium"
                      >
                        {interest}
                      </span>
                    ))
                  ) : (
                    <p className="text-gray-500 dark:text-gray-400 text-sm">
                      No interests added yet.
                    </p>
                  )}
                </div>
              )}
            </motion.div>

            <motion.div
              className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Social Links
              </h3>
              <div className="space-y-3">
                {isEditing ? (
                  <>
                    <div>
                      <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">
                        Instagram
                      </label>
                      <input
                        type="text"
                        value={editData.instagram}
                        onChange={(e) =>
                          setEditData({ ...editData, instagram: e.target.value })
                        }
                        className="input-edit-sm w-full"
                        placeholder="username"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">
                        LinkedIn
                      </label>
                      <input
                        type="text"
                        value={editData.linkedin}
                        onChange={(e) =>
                          setEditData({ ...editData, linkedin: e.target.value })
                        }
                        className="input-edit-sm w-full"
                        placeholder="profile-name"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">
                        GitHub
                      </label>
                      <input
                        type="text"
                        value={editData.github}
                        onChange={(e) =>
                          setEditData({ ...editData, github: e.target.value })
                        }
                        className="input-edit-sm w-full"
                        placeholder="username"
                      />
                    </div>
                  </>
                ) : (
                  <>
                    {user.socialLinks?.instagram && (
                      <a
                        href={`https://instagram.com/${user.socialLinks.instagram}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="social-link"
                      >
                        <LinkIcon className="w-4 h-4 mr-2 flex-shrink-0" />
                        <span className="truncate">{`instagram.com/${user.socialLinks.instagram}`}</span>
                      </a>
                    )}
                    {user.socialLinks?.linkedin && (
                      <a
                        href={`https://linkedin.com/in/${user.socialLinks.linkedin}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="social-link"
                      >
                        <LinkIcon className="w-4 h-4 mr-2 flex-shrink-0" />
                        <span className="truncate">{`linkedin.com/in/${user.socialLinks.linkedin}`}</span>
                      </a>
                    )}
                    {user.socialLinks?.github && (
                      <a
                        href={`https://github.com/${user.socialLinks.github}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="social-link"
                      >
                        <LinkIcon className="w-4 h-4 mr-2 flex-shrink-0" />
                        <span className="truncate">{`github.com/${user.socialLinks.github}`}</span>
                      </a>
                    )}
                    {!user.socialLinks?.instagram &&
                      !user.socialLinks?.linkedin &&
                      !user.socialLinks?.github && (
                        <p className="text-gray-500 dark:text-gray-400 text-sm">
                          No social links added yet.
                        </p>
                      )}
                  </>
                )}
              </div>
            </motion.div>
          </div>

          <div className="lg:col-span-2 space-y-6">
            <motion.div
              className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 }}
            >
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Recent Activity
              </h2>
              <div className="text-center text-gray-500 dark:text-gray-400 py-8">
                No recent activity to display
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      <style>{`
        .input-edit-sm {
          background-color: transparent;
          border: none;
          border-bottom: 1px solid #a78bfa;
          padding: 2px 1px;
          color: inherit;
          font-size: 0.875rem;
          line-height: 1.25rem;
        }
        .input-edit-sm:focus {
          outline: none;
          border-bottom-color: #8b5cf6;
        }
        .dark .input-edit-sm {
          border-bottom-color: #7c3aed;
        }
        .social-link {
          display: flex;
          align-items: center;
          color: #374151;
          transition: color 0.2s;
          font-size: 0.875rem;
        }
        .dark .social-link {
          color: #d1d5db;
        }
        .social-link:hover {
          color: #4f46e5;
        }
        .dark .social-link:hover {
          color: #818cf8;
        }
      `}</style>
    </div>
  );
};

export default Profile;
