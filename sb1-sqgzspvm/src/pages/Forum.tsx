import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  PlusIcon,
  ChatBubbleLeftIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  EyeIcon,
  ClockIcon,
  FireIcon,
  SparklesIcon,
  HomeIcon,
  BuildingOfficeIcon,
  AcademicCapIcon,
  ChatBubbleBottomCenterTextIcon,
  BuildingLibraryIcon, // Added for new category, but not used in categories list yet
  WalletIcon, // Added for lost & found
  SpeakerWaveIcon, // Added for noise complaint
  BookOpenIcon, // Added for notes
  TrophyIcon, // Added for tournament
} from '@heroicons/react/24/outline';

// We'll use a mock context for this standalone file
const useNotifications = () => ({
  addNotification: (notification) => {
    console.log('Notification:', notification.title, '-', notification.message);
  },
});

// Mock data for forum posts
const mockPosts = [
  {
    id: '1',
    title: 'WiFi issues in Hostel A - Third floor completely down',
    content:
      'The WiFi on the third floor of Hostel A has been down for the past 2 days. Multiple students are affected and unable to attend online classes. Has anyone else faced this issue?',
    author: {
      name: 'Anonymous',
      avatar: null,
      year: 2,
      branch: 'Computer Science',
    },
    category: 'hostel',
    votes: 24,
    comments: 8,
    views: 156,
    timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000),
    isAnonymous: true,
    userVote: null, // null, 'up', or 'down'
    tags: ['wifi', 'hostel-a', 'urgent'],
    isPinned: false,
  },
  {
    id: '2',
    title: 'Mess food quality has significantly improved!',
    content:
      'I wanted to appreciate the mess committee and staff for the recent improvements in food quality. The new dal recipe is amazing and the sabzi portions have increased. Keep up the good work!',
    author: {
      name: 'Priya Patel',
      avatar:
        'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
      year: 3,
      branch: 'Electronics',
    },
    category: 'mess',
    votes: 42,
    comments: 15,
    views: 289,
    timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000),
    isAnonymous: false,
    userVote: 'up',
    tags: ['appreciation', 'food-quality'],
    isPinned: false,
  },
  {
    id: '3',
    title: 'Study Group for Data Structures and Algorithms',
    content:
      'Looking to form a study group for DSA preparation. Planning to meet every weekend for problem-solving sessions. We can also prepare for coding contests together. Comment if interested!',
    author: {
      name: 'Rohan Kumar',
      avatar:
        'https://images.pexels.com/photos/1212984/pexels-photo-1212984.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
      year: 2,
      branch: 'Computer Science',
    },
    category: 'academic',
    votes: 18,
    comments: 12,
    views: 134,
    timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000),
    isAnonymous: false,
    userVote: null,
    tags: ['study-group', 'dsa', 'coding'],
    isPinned: true,
  },
  {
    id: '4',
    title: 'College Fest 2024 - Volunteer Registration Open',
    content:
      "The annual college fest is approaching! We're looking for enthusiastic volunteers to help organize various events. This is a great opportunity to showcase your leadership skills and contribute to the college community.",
    author: {
      name: 'Student Council',
      avatar: null,
      year: null,
      branch: 'Official',
    },
    category: 'general',
    votes: 67,
    comments: 28,
    views: 445,
    timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000),
    isAnonymous: false,
    userVote: null,
    tags: ['fest', 'volunteers', 'official'],
    isPinned: true,
  },
  {
    id: '5',
    title: 'Air conditioning not working in LH-3',
    content:
      "The AC in Lecture Hall 3 has not been working for a week now. With the rising temperatures, it's becoming difficult to concentrate during lectures. Please look into this urgently.",
    author: {
      name: 'Anonymous',
      avatar: null,
      year: 1,
      branch: 'Mechanical',
    },
    category: 'academic',
    votes: 31,
    comments: 6,
    views: 198,
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
    isAnonymous: true,
    userVote: 'up',
    tags: ['ac', 'lecture-hall', 'maintenance'],
    isPinned: false,
  },
  // --- 10 NEW POSTS START HERE ---
  {
    id: '6',
    title: 'Breakfast quality in Mess B is really bad.',
    content:
      'The poha and upma being served for breakfast in Mess B are watery and tasteless. This has been the case for the last few days. Can the mess committee please check on this?',
    author: {
      name: 'Anonymous',
      avatar: null,
      year: 1,
      branch: 'Civil',
    },
    category: 'mess',
    votes: 15,
    comments: 4,
    views: 98,
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    isAnonymous: true,
    userVote: null,
    tags: ['mess-b', 'breakfast', 'complaint'],
    isPinned: false,
  },
  {
    id: '7',
    title: 'Library timings during end-sem exams?',
    content:
      "Does anyone know if the central library will be open 24/7 during the upcoming end-semester exams? Last time it was, but I can't find an official notice for this semester.",
    author: {
      name: 'Aisha Sharma',
      avatar:
        'https://images.pexels.com/photos/1181519/pexels-photo-1181519.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
      year: 3,
      branch: 'Chemical',
    },
    category: 'academic',
    votes: 9,
    comments: 2,
    views: 76,
    timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
    isAnonymous: false,
    userVote: null,
    tags: ['library', 'exams', 'timings'],
    isPinned: false,
  },
  {
    id: '8',
    title: 'Lost & Found: Black leather wallet near sports complex',
    content:
      'I found a black leather wallet near the basketball court at the sports complex. It has an ID card for a "Rahul Verma". Please contact me to collect it. I have deposited it with the complex security.',
    author: {
      name: 'Anonymous',
      avatar: null,
      year: 4,
      branch: 'Electrical',
    },
    category: 'general',
    votes: 22,
    comments: 3,
    views: 112,
    timestamp: new Date(Date.now() - 9 * 60 * 60 * 1000), // 9 hours ago
    isAnonymous: true,
    userVote: 'up',
    tags: ['lost-found', 'wallet'],
    isPinned: false,
  },
  {
    id: '9',
    title: 'Serious noise complaint - Hostel C, 4th Floor',
    content:
      'There is a group of students on the 4th floor, C-wing of Hostel C who play loud music every night past 1 AM. It is impossible to sleep or study. Requesting the warden to please take strict action.',
    author: {
      name: 'Vikram Singh',
      avatar:
        'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
      year: 2,
      branch: 'Mechanical',
    },
    category: 'hostel',
    votes: 38,
    comments: 11,
    views: 215,
    timestamp: new Date(Date.now() - 15 * 60 * 60 * 1000), // 15 hours ago
    isAnonymous: false,
    userVote: 'up',
    tags: ['noise', 'hostel-c', 'complaint'],
    isPinned: false,
  },
  {
    id: '10',
    title: 'Seeking notes for "Advanced Physics" (PHY301)',
    content:
      'Hi, I missed a few lectures of Advanced Physics last week due to being unwell. Can anyone please share their notes for the topics covered from Monday to Wednesday? It would be a great help!',
    author: {
      name: 'Meera Krishnan',
      avatar:
        'https://images.pexels.com/photos/1181690/pexels-photo-1181690.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
      year: 3,
      branch: 'Physics',
    },
    category: 'academic',
    votes: 7,
    comments: 1,
    views: 55,
    timestamp: new Date(Date.now() - 22 * 60 * 60 * 1000), // 22 hours ago
    isAnonymous: false,
    userVote: null,
    tags: ['notes', 'physics', 'help'],
    isPinned: false,
  },
  {
    id: '11',
    title: 'Inter-branch Cricket Tournament Registrations',
    content:
      'Get your teams ready! The much-awaited inter-branch cricket tournament is back. Registrations are open from today until the 30th. Find the registration link on the official sports website. May the best branch win!',
    author: {
      name: 'Student Council',
      avatar: null,
      year: null,
      branch: 'Official',
    },
    category: 'general',
    votes: 51,
    comments: 19,
    views: 380,
    timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
    isAnonymous: false,
    userVote: null,
    tags: ['sports', 'cricket', 'tournament', 'official'],
    isPinned: true,
  },
  {
    id: '12',
    title: 'Suggestion: Add more healthy options to Mess A menu',
    content:
      'It would be great if we could have more healthy food options like salads, fruits, and sprouts in the Mess A menu, especially for dinner. The current menu is very carb-heavy.',
    author: {
      name: 'Anonymous',
      avatar: null,
      year: 2,
      branch: 'Biotechnology',
    },
    category: 'mess',
    votes: 29,
    comments: 7,
    views: 170,
    timestamp: new Date(
      Date.now() - 2 * 24 * 60 * 60 * 1000 + 4 * 60 * 60 * 1000
    ), // 2 days ago (approx)
    isAnonymous: true,
    userVote: 'up',
    tags: ['suggestion', 'mess-a', 'healthy-food'],
    isPinned: false,
  },
  {
    id: '13',
    title: 'Water cooler not working, Hostel B, 2nd floor',
    content:
      'The water cooler on the 2nd floor of Hostel B has not been working for three days. With the summer heat, this is a major problem. Please get it repaired ASAP.',
    author: {
      name: 'Anonymous',
      avatar: null,
      year: 1,
      branch: 'Electronics',
    },
    category: 'hostel',
    votes: 19,
    comments: 3,
    views: 105,
    timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
    isAnonymous: true,
    userVote: null,
    tags: ['water-cooler', 'hostel-b', 'maintenance', 'urgent'],
    isPinned: false,
  },
  {
    id: '14',
    title: 'Doubt in "Machine Learning" Assignment 2, Q3',
    content:
      "I'm stuck on question 3 of the ML assignment. I'm not sure which activation function to use for the output layer for this specific problem. Can anyone who has solved it provide a hint?",
    author: {
      name: 'Arjun Reddy',
      avatar:
        'https://images.pexels.com/photos/1681010/pexels-photo-1681010.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
      year: 4,
      branch: 'Computer Science',
    },
    category: 'academic',
    votes: 12,
    comments: 5,
    views: 92,
    timestamp: new Date(
      Date.now() - 3 * 24 * 60 * 60 * 1000 + 6 * 60 * 60 * 1000
    ), // 3 days ago (approx)
    isAnonymous: false,
    userVote: null,
    tags: ['machine-learning', 'assignment', 'doubt'],
    isPinned: false,
  },
  {
    id: '15',
    title: 'Looking for a roommate for an off-campus apartment (2BHK)',
    content:
      'My friend and I are looking for a third roommate (male, preferably 3rd or 4th year) to share a 2BHK apartment in the locality near the campus. Rent would be around 6k per person. We are clean and focus on studies. DM if interested.',
    author: {
      name: 'Karan Malhotra',
      avatar:
        'https://images.pexels.com/photos/91227/pexels-photo-91227.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
      year: 3,
      branch: 'Civil',
    },
    category: 'general',
    votes: 8,
    comments: 2,
    views: 115,
    timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), // 4 days ago
    isAnonymous: false,
    userVote: null,
    tags: ['roommate', 'off-campus', 'apartment'],
    isPinned: false,
  },
  // --- 10 NEW POSTS END HERE ---
];

const categories = [
  {
    id: 'all',
    name: 'All Posts',
    icon: ChatBubbleBottomCenterTextIcon,
    color: 'text-gray-600',
  },
  {
    id: 'hostel',
    name: 'Hostel Issues',
    icon: HomeIcon,
    color: 'text-blue-600',
  },
  {
    id: 'mess',
    name: 'Mess/Food',
    icon: BuildingOfficeIcon,
    color: 'text-green-600',
  },
  {
    id: 'academic',
    name: 'Academic',
    icon: AcademicCapIcon,
    color: 'text-purple-600',
  },
  {
    id: 'general',
    name: 'General',
    icon: ChatBubbleBottomCenterTextIcon,
    color: 'text-orange-600',
  },
];

const sortOptions = [
  { id: 'hot', name: 'Trending', icon: FireIcon },
  { id: 'new', name: 'New', icon: ClockIcon },
  { id: 'top', name: 'Top', icon: SparklesIcon },
];

const Forum = () => {
  const { addNotification } = useNotifications();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('hot');
  const [posts, setPosts] = useState(mockPosts);
  const [showCreatePost, setShowCreatePost] = useState(false);

  const [newPost, setNewPost] = useState({
    title: '',
    content: '',
    category: 'general',
    isAnonymous: false,
    tags: '',
  });

  const filteredPosts = posts
    .filter(
      (post) => selectedCategory === 'all' || post.category === selectedCategory
    )
    .sort((a, b) => {
      // Pinned posts always come first
      if (a.isPinned !== b.isPinned) {
        return a.isPinned ? -1 : 1;
      }

      // Then sort by the selected option
      switch (sortBy) {
        case 'new':
          return b.timestamp.getTime() - a.timestamp.getTime();
        case 'top':
          return b.votes - a.votes;
        case 'hot':
        default:
          // Simple hot algorithm: votes + comments - time decay
          const aHot =
            a.votes +
            a.comments * 2 -
            (Date.now() - a.timestamp.getTime()) / (1000 * 60 * 60 * 24);
          const bHot =
            b.votes +
            b.comments * 2 -
            (Date.now() - b.timestamp.getTime()) / (1000 * 60 * 60 * 24);
          return bHot - aHot;
      }
    });

  const handleVote = (postId: string, voteType: 'up' | 'down') => {
    setPosts((prevPosts) =>
      prevPosts.map((post) => {
        if (post.id === postId) {
          let newVotes = post.votes;
          let newUserVote = voteType;

          // Handle vote logic
          if (post.userVote === voteType) {
            // Remove vote
            newUserVote = null;
            newVotes += voteType === 'up' ? -1 : 1;
          } else if (post.userVote) {
            // Change vote
            newVotes += voteType === 'up' ? 2 : -2;
          } else {
            // New vote
            newVotes += voteType === 'up' ? 1 : -1;
          }

          return { ...post, votes: newVotes, userVote: newUserVote };
        }
        return post;
      })
    );
  };

  const handleCreatePost = () => {
    if (!newPost.title.trim() || !newPost.content.trim()) {
      addNotification({
        type: 'error',
        title: 'Missing Information',
        message: 'Please fill in all required fields',
      });
      return;
    }

    const post = {
      id: Date.now().toString(),
      title: newPost.title,
      content: newPost.content,
      author: {
        name: newPost.isAnonymous ? 'Anonymous' : 'Current User', // Replace with actual user data
        avatar: newPost.isAnonymous
          ? null
          : 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1', // Replace with actual user data
        year: 2, // Replace with actual user data
        branch: 'Computer Science', // Replace with actual user data
      },
      category: newPost.category,
      votes: 1,
      comments: 0,
      views: 0,
      timestamp: new Date(),
      isAnonymous: newPost.isAnonymous,
      userVote: 'up' as const,
      tags: newPost.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
      isPinned: false,
    };

    setPosts((prev) => [post, ...prev]);
    setNewPost({
      title: '',
      content: '',
      category: 'general',
      isAnonymous: false,
      tags: '',
    });
    setShowCreatePost(false);
    addNotification({
      type: 'success',
      title: 'Post Created',
      message: 'Your post has been published successfully',
    });
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return 'Just now';
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;

    return `${Math.floor(diffInHours / 24)}d ago`;
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Campus Forum
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Discuss hostel issues, mess feedback, academic topics, and general
            campus life. Your voice matters.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <motion.div
            className="lg:sticky lg:top-8 space-y-6 self-start"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            {/* Create Post Button */}
            <button
              onClick={() => setShowCreatePost(true)}
              className="w-full flex items-center justify-center px-4 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl shadow-lg hover:shadow-xl hover:from-purple-700 hover:to-pink-700 transition font-medium text-lg"
            >
              <PlusIcon className="w-6 h-6 mr-2" />
              Create Post
            </button>

            {/* Categories */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-5">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Categories
              </h3>
              <div className="space-y-2">
                {categories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={`w-full flex items-center text-left px-3 py-2.5 rounded-lg transition-all duration-200 ${
                      selectedCategory === category.id
                        ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 font-semibold'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700/50 hover:text-gray-900 dark:hover:text-gray-200'
                    }`}
                  >
                    <category.icon
                      className={`w-5 h-5 mr-3 flex-shrink-0 ${
                        selectedCategory === category.id
                          ? 'text-purple-600 dark:text-purple-400'
                          : category.color
                      }`}
                    />
                    <span>{category.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Sort Options */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-5">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Sort By
              </h3>
              <div className="space-y-2">
                {sortOptions.map((option) => (
                  <button
                    key={option.id}
                    onClick={() => setSortBy(option.id)}
                    className={`w-full flex items-center text-left px-3 py-2.5 rounded-lg transition-all duration-200 ${
                      sortBy === option.id
                        ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 font-semibold'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700/50 hover:text-gray-900 dark:hover:text-gray-200'
                    }`}
                  >
                    <option.icon className="w-5 h-5 mr-3 flex-shrink-0" />
                    <span>{option.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Posts */}
            <div className="space-y-4">
              {filteredPosts.map((post, index) => (
                <motion.div
                  key={post.id}
                  className={`bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden transition-all duration-300 hover:shadow-md ${
                    post.isPinned
                      ? 'ring-2 ring-purple-300 dark:ring-purple-700 ring-offset-2 dark:ring-offset-gray-900'
                      : ''
                  }`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + index * 0.05 }}
                >
                  <div className="p-5 sm:p-6">
                    {/* Post Header */}
                    <div className="flex items-start space-x-4">
                      <div className="flex flex-col items-center space-y-1.5 pt-1">
                        <button
                          onClick={() => handleVote(post.id, 'up')}
                          className={`p-1.5 rounded-full transition-colors duration-200 ${
                            post.userVote === 'up'
                              ? 'text-green-600 bg-green-100 dark:bg-green-900/30'
                              : 'text-gray-400 dark:text-gray-500 hover:text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20'
                          }`}
                          aria-label="Upvote"
                        >
                          <ArrowUpIcon className="w-5 h-5" />
                        </button>
                        <span
                          className={`font-semibold text-sm ${
                            post.votes > 0
                              ? 'text-green-600'
                              : post.votes < 0
                              ? 'text-red-600'
                              : 'text-gray-600 dark:text-gray-400'
                          }`}
                        >
                          {post.votes}
                        </span>
                        <button
                          onClick={() => handleVote(post.id, 'down')}
                          className={`p-1.5 rounded-full transition-colors duration-200 ${
                            post.userVote === 'down'
                              ? 'text-red-600 bg-red-100 dark:bg-red-900/30'
                              : 'text-gray-400 dark:text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20'
                          }`}
                          aria-label="Downvote"
                        >
                          <ArrowDownIcon className="w-5 h-5" />
                        </button>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-500 dark:text-gray-400 mb-2">
                          <div className="flex items-center">
                            {post.isAnonymous ? (
                              <span className="font-medium">Anonymous</span>
                            ) : (
                              <>
                                <img
                                  src={
                                    post.author.avatar ||
                                    `https://placehold.co/20x20/E0E7FF/4F46E5?text=${post.author.name[0]}`
                                  }
                                  alt={post.author.name}
                                  className="w-5 h-5 rounded-full mr-2"
                                  onError={(e) => {
                                    (
                                      e.target as HTMLImageElement
                                    ).src = `https://placehold.co/20x20/E0E7FF/4F46E5?text=${post.author.name[0]}`;
                                  }}
                                />
                                <span className="font-medium text-gray-700 dark:text-gray-300">
                                  {post.author.name}
                                </span>
                              </>
                            )}
                          </div>
                          <span className="flex items-center">
                            <ClockIcon className="w-4 h-4 mr-1" />{' '}
                            {formatTimeAgo(post.timestamp)}
                          </span>
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 text-xs font-medium rounded-full ${
                              categories.find((c) => c.id === post.category)
                                ?.id === 'hostel'
                                ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                                : categories.find((c) => c.id === post.category)
                                    ?.id === 'mess'
                                ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                                : categories.find((c) => c.id === post.category)
                                    ?.id === 'academic'
                                ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300'
                                : 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300'
                            }`}
                          >
                            {
                              categories.find((c) => c.id === post.category)
                                ?.name
                            }
                          </span>
                        </div>

                        <h2 className="text-lg font-semibold text-gray-900 dark:text-white break-words mb-2">
                          {post.isPinned && (
                            <span className="inline-flex items-center px-2 py-0.5 text-xs font-medium bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-full mr-2">
                              Pinned
                            </span>
                          )}
                          {post.title}
                        </h2>

                        <p className="text-gray-700 dark:text-gray-300 mb-4 break-words">
                          {post.content}
                        </p>

                        {/* Tags */}
                        {post.tags.length > 0 && (
                          <div className="flex flex-wrap gap-2 mb-4">
                            {post.tags.map((tag, tagIndex) => (
                              <span
                                key={tagIndex}
                                className="px-2.5 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 text-xs rounded-full font-medium"
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Post Stats */}
                        <div className="flex items-center space-x-6 text-sm text-gray-500 dark:text-gray-400">
                          <div className="flex items-center">
                            <ChatBubbleLeftIcon className="w-4 h-4 mr-1.5" />
                            {post.comments} comments
                          </div>
                          <div className="flex items-center">
                            <EyeIcon className="w-4 h-4 mr-1.5" />
                            {post.views} views
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Empty State */}
            {filteredPosts.length === 0 && (
              <motion.div
                className="text-center py-16 px-6 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                <ChatBubbleBottomCenterTextIcon className="w-16 h-16 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  No posts found
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Be the first to start a discussion in this category
                </p>
                <button
                  onClick={() => setShowCreatePost(true)}
                  className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition font-medium"
                >
                  <PlusIcon className="w-5 h-5 mr-2" />
                  Create the first post
                </button>
              </motion.div>
            )}
          </div>
        </div>

        {/* Create Post Modal */}
        {showCreatePost && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div
              className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.2 }}
            >
              <div className="p-6 sm:p-8">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                  Create New Post
                </h2>

                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Title *
                    </label>
                    <input
                      type="text"
                      value={newPost.title}
                      onChange={(e) =>
                        setNewPost({ ...newPost, title: e.target.value })
                      }
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700 dark:text-white shadow-sm"
                      placeholder="What's your post about?"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Content *
                    </label>
                    <textarea
                      value={newPost.content}
                      onChange={(e) =>
                        setNewPost({ ...newPost, content: e.target.value })
                      }
                      rows={6}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none dark:bg-gray-700 dark:text-white shadow-sm"
                      placeholder="Describe your issue, question, or discussion topic..."
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Category
                      </label>
                      <select
                        value={newPost.category}
                        onChange={(e) =>
                          setNewPost({ ...newPost, category: e.target.value })
                        }
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700 dark:text-white shadow-sm appearance-none"
                      >
                        {categories
                          .filter((c) => c.id !== 'all')
                          .map((category) => (
                            <option key={category.id} value={category.id}>
                              {category.name}
                            </option>
                          ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Tags (comma-separated)
                      </label>
                      <input
                        type="text"
                        value={newPost.tags}
                        onChange={(e) =>
                          setNewPost({ ...newPost, tags: e.target.value })
                        }
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700 dark:text-white shadow-sm"
                        placeholder="e.g. wifi, urgent, help"
                      />
                    </div>
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="anonymous"
                      checked={newPost.isAnonymous}
                      onChange={(e) =>
                        setNewPost({
                          ...newPost,
                          isAnonymous: e.target.checked,
                        })
                      }
                      className="w-4 h-4 text-purple-600 bg-gray-100 border-gray-300 rounded focus:ring-purple-500 dark:focus:ring-purple-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                    />
                    <label
                      htmlFor="anonymous"
                      className="ml-2 text-sm text-gray-700 dark:text-gray-300"
                    >
                      Post anonymously
                    </label>
                  </div>
                </div>

                <div className="flex justify-end space-x-4 mt-8">
                  <button
                    onClick={() => setShowCreatePost(false)}
                    className="px-6 py-3 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleCreatePost}
                    className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition font-medium shadow-md"
                  >
                    Create Post
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
};

// This export is needed for the component to be usable in a React project
export default Forum;
