import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { NotificationProvider } from './contexts/NotificationContext';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Discover from './pages/Discover';
import Forum from './pages/Forum';
import QuizzesMockTests from './pages/QuizzesMockTests';
import ClubsEvents from './pages/ClubsEvents';
import Complaints from './pages/Complaints';
import SeniorStories from './pages/SeniorStories';
import Messages from './pages/Messages';
import Settings from './pages/Settings';
import Transportation from './pages/Transportation';
import ExpenseTracker from './pages/ExpenseTracker';
import Timetable from './pages/Timetable';
import Reminders from './pages/Reminders';
import CRISPR from './pages/CRISPR Library';
import Navigation from './components/Navigation';
import { useAuth } from './hooks/useAuth';

function AppContent() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-pink-600 to-blue-600 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-white"></div>
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
        {user ? (
          <div className="flex flex-col lg:flex-row">
            <Navigation />
            <main className="flex-1 lg:ml-64 pb-16 lg:pb-0">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/profile/:id" element={<Profile />} />
                <Route path="/discover" element={<Discover />} />
                <Route path="/forum" element={<Forum />} />
                <Route
                  path="/QuizzesMockTests"
                  element={<QuizzesMockTests />}
                />
                <Route path="/clubs" element={<ClubsEvents />} />
                <Route path="/complaints" element={<Complaints />} />
                <Route path="/stories" element={<SeniorStories />} />
                <Route path="/messages" element={<Messages />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/transportation" element={<Transportation />} />
                <Route path="/expenses" element={<ExpenseTracker />} />
                <Route path="/timetable" element={<Timetable />} />
                <Route path="/reminders" element={<Reminders />} />
                <Route path="/crispr" element={<CRISPR />} />
              </Routes>
            </main>
          </div>
        ) : (
          <Routes>
            <Route path="/*" element={<LandingPage />} />
          </Routes>
        )}
      </div>
    </Router>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <NotificationProvider>
          <AppContent />
        </NotificationProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
