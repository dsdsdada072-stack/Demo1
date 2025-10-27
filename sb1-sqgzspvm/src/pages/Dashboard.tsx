import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  SparklesIcon,
  CalendarDaysIcon,
  ExclamationTriangleIcon,
  ChatBubbleLeftIcon,
  UsersIcon,
  BookOpenIcon,
  AcademicCapIcon,
  TruckIcon,
  BanknotesIcon,
  ClockIcon,
  BellIcon,
  BeakerIcon,
  QuestionMarkCircleIcon,
  ArrowRightIcon,
  LightBulbIcon,
  BookmarkIcon,
  MapIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../hooks/useAuth';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    newMatches: 3,
    upcomingEvents: 2,
    newDiscussions: 12,
    openIssues: 3,
    activeQuizzes: 5,
    unreadMessages: 7,
    pendingReminders: 4,
    expensesThisMonth: 4500,
  });

  const features = [
    {
      path: '/discover',
      label: 'Discover People',
      icon: UsersIcon,
      color: 'from-blue-500 to-cyan-500',
      description: 'Find and connect with peers who share your interests',
      stat: stats.newMatches,
      statLabel: 'New Matches',
    },
    {
      path: '/forum',
      label: 'Forum',
      icon: ChatBubbleLeftIcon,
      color: 'from-green-500 to-emerald-500',
      description: 'Join discussions and share knowledge with the community',
      stat: stats.newDiscussions,
      statLabel: 'Active Threads',
    },
    {
      path: '/clubs',
      label: 'Clubs & Events',
      icon: CalendarDaysIcon,
      color: 'from-orange-500 to-amber-500',
      description: 'Stay updated with club activities and campus events',
      stat: stats.upcomingEvents,
      statLabel: 'Upcoming',
    },
    {
      path: '/QuizzesMockTests',
      label: 'Quizzes & Tests',
      icon: AcademicCapIcon,
      color: 'from-pink-500 to-rose-500',
      description: 'Practice with quizzes and mock tests for better preparation',
      stat: stats.activeQuizzes,
      statLabel: 'Available',
    },
    {
      path: '/crispr',
      label: 'CRISPR Library',
      icon: BeakerIcon,
      color: 'from-violet-500 to-purple-500',
      description: 'Access academic resources and study materials',
      stat: '100+',
      statLabel: 'Resources',
    },
    {
      path: '/stories',
      label: 'Senior Stories',
      icon: BookOpenIcon,
      color: 'from-teal-500 to-cyan-500',
      description: 'Learn from experiences and insights of senior students',
      stat: '50+',
      statLabel: 'Stories',
    },
    {
      path: '/complaints',
      label: 'Complaints',
      icon: ExclamationTriangleIcon,
      color: 'from-red-500 to-pink-500',
      description: 'Report and track campus-related issues and complaints',
      stat: stats.openIssues,
      statLabel: 'Open',
    },
    {
      path: '/transportation',
      label: 'Transportation',
      icon: TruckIcon,
      color: 'from-indigo-500 to-blue-500',
      description: 'Book and manage campus transportation services',
      stat: 'Live',
      statLabel: 'Tracking',
    },
    {
      path: '/expenses',
      label: 'Expense Tracker',
      icon: BanknotesIcon,
      color: 'from-yellow-500 to-orange-500',
      description: 'Track and manage your monthly expenses efficiently',
      stat: `₹${stats.expensesThisMonth}`,
      statLabel: 'This Month',
    },
    {
      path: '/timetable',
      label: 'Timetable',
      icon: ClockIcon,
      color: 'from-cyan-500 to-blue-500',
      description: 'View and manage your class schedule and routines',
      stat: 'Today',
      statLabel: '5 Classes',
    },
    {
      path: '/reminders',
      label: 'Reminders',
      icon: BellIcon,
      color: 'from-purple-500 to-pink-500',
      description: 'Set and manage reminders for important tasks and deadlines',
      stat: stats.pendingReminders,
      statLabel: 'Pending',
    },
    {
      path: '/messages',
      label: 'Messages',
      icon: ChatBubbleLeftIcon,
      color: 'from-blue-500 to-indigo-500',
      description: 'Chat with your connections and stay in touch',
      stat: stats.unreadMessages,
      statLabel: 'Unread',
    },
  ];

  const helpGuides = [
    {
      title: 'Getting Started',
      description: 'Learn the basics of using IIIT Nagpur Connect',
      icon: LightBulbIcon,
      steps: [
        'Complete your profile with interests and bio',
        'Connect with people who share your interests',
        'Join relevant clubs and follow events',
        'Participate in forums and discussions',
      ],
    },
    {
      title: 'Finding Connections',
      description: 'Discover and connect with the right people',
      icon: UsersIcon,
      steps: [
        'Visit the Discover page to see AI-powered recommendations',
        'Filter by branch, year, and interests',
        'Send connection requests to interesting profiles',
        'Chat via Messages once connected',
      ],
    },
    {
      title: 'Academic Resources',
      description: 'Access study materials and prepare for exams',
      icon: BookmarkIcon,
      steps: [
        'Browse CRISPR Library for study materials',
        'Take quizzes to test your knowledge',
        'Schedule study time in your Timetable',
        'Set Reminders for important deadlines',
      ],
    },
    {
      title: 'Campus Life',
      description: 'Stay updated with campus activities',
      icon: MapIcon,
      steps: [
        'Check Clubs & Events for upcoming activities',
        'Read Senior Stories for guidance',
        'Track expenses with Expense Tracker',
        'Book transportation for campus travel',
      ],
    },
  ];

  const quickTips = [
    'Complete your profile to get better connection recommendations',
    'Enable notifications to stay updated with events and messages',
    'Join the forum to discuss academics and campus life',
    'Set reminders for important deadlines and assignments',
    'Use the expense tracker to manage your monthly budget',
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <motion.div
          className="bg-gradient-to-r from-blue-600 via-cyan-600 to-teal-600 rounded-2xl p-6 mb-8 text-white"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">
                Welcome back, {user?.name?.split(' ')[0]}!
              </h1>
              <p className="text-blue-100">
                Your one-stop platform for campus life and academic success
              </p>
            </div>
            <div className="hidden sm:block">
              <SparklesIcon className="w-16 h-16 opacity-50" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            All Features
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {features.map((feature, index) => (
              <motion.div
                key={feature.path}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * index }}
              >
                <Link
                  to={feature.path}
                  className="block bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-5 hover:shadow-lg transition-all hover:scale-105 group"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div
                      className={`p-3 rounded-lg bg-gradient-to-r ${feature.color}`}
                    >
                      <feature.icon className="w-6 h-6 text-white" />
                    </div>
                    {feature.stat && (
                      <div className="text-right">
                        <p className="text-lg font-bold text-gray-900 dark:text-white">
                          {feature.stat}
                        </p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                          {feature.statLabel}
                        </p>
                      </div>
                    )}
                  </div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition">
                    {feature.label}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                    {feature.description}
                  </p>
                  <div className="flex items-center text-blue-600 dark:text-blue-400 text-sm font-medium group-hover:translate-x-1 transition-transform">
                    Explore <ArrowRightIcon className="w-4 h-4 ml-1" />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-8"
        >
          <div className="bg-gradient-to-r from-amber-500 to-orange-500 rounded-xl p-6 text-white">
            <div className="flex items-start">
              <QuestionMarkCircleIcon className="w-10 h-10 mr-4 flex-shrink-0" />
              <div>
                <h2 className="text-2xl font-bold mb-2">Need Help?</h2>
                <p className="text-amber-100 mb-4">
                  Get started with our comprehensive guides and quick tips
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {helpGuides.map((guide, index) => (
            <motion.div
              key={guide.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + index * 0.1 }}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
            >
              <div className="flex items-start mb-4">
                <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg mr-4">
                  <guide.icon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                    {guide.title}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {guide.description}
                  </p>
                </div>
              </div>
              <ol className="space-y-2">
                {guide.steps.map((step, stepIndex) => (
                  <li
                    key={stepIndex}
                    className="flex items-start text-sm text-gray-700 dark:text-gray-300"
                  >
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs font-semibold mr-3 flex-shrink-0">
                      {stepIndex + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
        >
          <div className="flex items-center mb-4">
            <LightBulbIcon className="w-6 h-6 text-yellow-500 mr-2" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Quick Tips
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {quickTips.map((tip, index) => (
              <div
                key={index}
                className="flex items-start p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
              >
                <div className="w-2 h-2 rounded-full bg-blue-500 mt-2 mr-3 flex-shrink-0" />
                <p className="text-sm text-gray-700 dark:text-gray-300">{tip}</p>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          className="mt-8 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-xl p-6 text-white text-center"
        >
          <h3 className="text-xl font-semibold mb-2">
            Still have questions?
          </h3>
          <p className="text-blue-100 mb-4">
            Contact support or visit our community forum for more help
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/forum"
              className="px-6 py-3 bg-white text-blue-600 rounded-lg font-medium hover:bg-blue-50 transition"
            >
              Visit Forum
            </Link>
            <Link
              to="/messages"
              className="px-6 py-3 bg-blue-700 text-white rounded-lg font-medium hover:bg-blue-800 transition"
            >
              Contact Support
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
