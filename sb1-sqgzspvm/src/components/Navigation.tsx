import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  HomeIcon,
  UserIcon,
  UsersIcon,
  ChatBubbleLeftRightIcon,
  CalendarDaysIcon,
  ExclamationTriangleIcon,
  BookOpenIcon,
  EnvelopeIcon,
  SunIcon,
  MoonIcon,
  Cog6ToothIcon,
  AcademicCapIcon,
  TruckIcon,
  BanknotesIcon,
  ClockIcon,
  BellIcon,
  BeakerIcon,
} from '@heroicons/react/24/outline';
import {
  HomeIcon as HomeIconSolid,
  UserIcon as UserIconSolid,
  UsersIcon as UsersIconSolid,
  ChatBubbleLeftRightIcon as ChatIconSolid,
  CalendarDaysIcon as CalendarIconSolid,
  ExclamationTriangleIcon as ExclamationIconSolid,
  BookOpenIcon as BookIconSolid,
  EnvelopeIcon as EnvelopeIconSolid,
  AcademicCapIcon as AcademicCapIconSolid,
  TruckIcon as TruckIconSolid,
  BanknotesIcon as BanknotesIconSolid,
  ClockIcon as ClockIconSolid,
  BellIcon as BellIconSolid,
  BeakerIcon as BeakerIconSolid,
} from '@heroicons/react/24/solid';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../contexts/ThemeContext';

const Navigation = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const navigationItems = [
    { path: '/', label: 'Home', icon: HomeIcon, iconSolid: HomeIconSolid },
    {
      path: '/profile',
      label: 'Profile',
      icon: UserIcon,
      iconSolid: UserIconSolid,
    },
    {
      path: '/discover',
      label: 'Discover',
      icon: UsersIcon,
      iconSolid: UsersIconSolid,
    },
    {
      path: '/forum',
      label: 'Forum',
      icon: ChatBubbleLeftRightIcon,
      iconSolid: ChatIconSolid,
    },
    {
      path: '/clubs',
      label: 'Clubs',
      icon: CalendarDaysIcon,
      iconSolid: CalendarIconSolid,
    },
    {
      path: '/complaints',
      label: 'Complaints',
      icon: ExclamationTriangleIcon,
      iconSolid: ExclamationIconSolid,
    },
    {
      path: '/stories',
      label: 'Stories',
      icon: BookOpenIcon,
      iconSolid: BookIconSolid,
    },
    {
      path: '/messages',
      label: 'Messages',
      icon: EnvelopeIcon,
      iconSolid: EnvelopeIconSolid,
    },
    {
      path: '/QuizzesMockTests',
      label: 'Quizzes & Tests',
      icon: AcademicCapIcon,
      iconSolid: AcademicCapIconSolid,
    },
    {
      path: '/transportation',
      label: 'Transportation',
      icon: TruckIcon,
      iconSolid: TruckIconSolid,
    },
    {
      path: '/expenses',
      label: 'Expenses',
      icon: BanknotesIcon,
      iconSolid: BanknotesIconSolid,
    },
    {
      path: '/timetable',
      label: 'Timetable',
      icon: ClockIcon,
      iconSolid: ClockIconSolid,
    },
    {
      path: '/reminders',
      label: 'Reminders',
      icon: BellIcon,
      iconSolid: BellIconSolid,
    },
    {
      path: '/crispr',
      label: 'CRISPR Library',
      icon: BeakerIcon,
      iconSolid: BeakerIconSolid,
    },
  ];


  return (
    <>
      {/* Desktop Sidebar */}
      <motion.nav
        className="hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700"
        initial={{ x: -264 }}
        animate={{ x: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex flex-col flex-1 min-h-0">
          {/* Header */}
          <div className="flex items-center flex-shrink-0 px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h1 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              IIIT Nagpur Connect
            </h1>
          </div>

          {/* User Info */}
          <div className="flex items-center px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={user?.name || 'User Avatar'}
                className="w-10 h-10 rounded-full object-cover bg-gray-200 dark:bg-gray-600"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.onerror = null;
                  target.style.display = 'none';
                  const fallback = target.nextElementSibling as HTMLElement;
                  if (fallback) fallback.style.display = 'flex';
                }}
              />
            ) : null}
            <div
              className={`w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-semibold text-sm flex-shrink-0 ${
                user?.avatar ? 'hidden' : 'flex'
              }`}
            >
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="ml-3 overflow-hidden">
              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                {user?.name || 'User Name'}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {user?.branch || 'Branch'} • Year {user?.year || '?'}
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
            {navigationItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `group flex items-center px-3 py-3 text-sm font-medium rounded-lg transition-colors ${
                    isActive
                      ? 'bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 dark:from-purple-900/30 dark:to-pink-900/30 dark:text-purple-300'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {React.createElement(
                      isActive ? item.iconSolid : item.icon,
                      {
                        className: 'mr-3 h-5 w-5 flex-shrink-0',
                      }
                    )}
                    {item.label}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Footer */}
          <div className="flex-shrink-0 border-t border-gray-200 dark:border-gray-700 p-4">
            <div className="flex items-center justify-between mb-4">
              <button
                onClick={toggleTheme}
                title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
                className="flex items-center px-3 py-2 text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition"
              >
                {theme === 'light' ? (
                  <MoonIcon className="w-5 h-5 mr-2" />
                ) : (
                  <SunIcon className="w-5 h-5 mr-2" />
                )}
                {theme === 'light' ? 'Dark' : 'Light'} Mode
              </button>
              <button
                onClick={() => navigate('/settings')}
                title="Settings"
                className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition"
              >
                <Cog6ToothIcon className="w-5 h-5" />
              </button>
            </div>
            <button
              onClick={logout}
              className="w-full text-left px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition"
            >
              Sign Out
            </button>
          </div>
        </div>
      </motion.nav>

      {/* Mobile Bottom Navigation */}
      <motion.nav
        className="lg:hidden fixed bottom-0 inset-x-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 z-50"
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex items-center justify-around py-2">
          {navigationItems.slice(0, 5).map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center py-2 px-3 ${
                  isActive
                    ? 'text-purple-600 dark:text-purple-400'
                    : 'text-gray-600 dark:text-gray-400 hover:text-purple-500 dark:hover:text-purple-400'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {React.createElement(isActive ? item.iconSolid : item.icon, {
                    className: 'h-5 w-5',
                  })}
                  <span className="text-xs mt-1">{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </motion.nav>
    </>
  );
};

export default Navigation;
