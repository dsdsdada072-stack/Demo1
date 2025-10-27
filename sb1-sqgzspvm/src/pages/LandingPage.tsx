import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  UserGroupIcon,
  ChatBubbleLeftRightIcon,
  AcademicCapIcon,
  SparklesIcon,
  EyeIcon,
  EyeSlashIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../hooks/useAuth';

const LandingPage = () => {
  const [isSignup, setIsSignup] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    year: 1,
    branch: '',
    hostel: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { login, signup, loading } = useAuth();

  const branches = [
    'Computer Science',
    'Computer Science(AI/ML)',
    'Computer Science(Data Science)',
    'Computer Science(HCIGT)',
    'Electronics',
    'Electronics and Communication(IoT)',
  ];

  const hostels = ['Campus', 'Dia', 'Others', 'Day Scholar'];

  const features = [
    {
      icon: <SparklesIcon className="h-8 w-8" />,
      title: 'AI-Powered Recommendations',
      description:
        'Find students with similar interests using advanced AI matching',
    },
    {
      icon: <UserGroupIcon className="h-8 w-8" />,
      title: 'Connect & Network',
      description:
        'Build meaningful connections within the IIIT Nagpur community',
    },
    {
      icon: <ChatBubbleLeftRightIcon className="h-8 w-8" />,
      title: 'Campus Forums',
      description: 'Discuss hostel issues, mess feedback, and academic topics',
    },
    {
      icon: <AcademicCapIcon className="h-8 w-8" />,
      title: 'Senior Mentorship',
      description: 'Get guidance from experienced seniors in your domain',
    },
  ];

  const validateEmail = (email: string) => {
    return email.endsWith('@iiitn.ac.in');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    // Validation
    const newErrors: Record<string, string> = {};

    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please use your IIIT Nagpur email (@iiitn.ac.in)';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (isSignup) {
      if (!formData.name) newErrors.name = 'Name is required';
      if (!formData.branch) newErrors.branch = 'Branch is required';
      if (!formData.hostel) newErrors.hostel = 'Hostel information is required';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    let success = false;
    if (isSignup) {
      success = await signup(formData);
    } else {
      success = await login(formData.email, formData.password);
    }

    if (!success) {
      setErrors({
        general: isSignup
          ? 'Signup failed. Please try again.'
          : 'Invalid credentials',
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-pink-600 to-blue-600">
      <div className="min-h-screen flex items-center justify-center px-4 py-12">
        <div className="max-w-6xl w-full flex flex-col lg:flex-row items-center gap-12">
          {/* Hero Section */}
          <motion.div
            className="flex-1 text-center lg:text-left"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-4xl lg:text-6xl font-bold text-white mb-6">
              Connect with your
              <span className="block bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">
                IIIT Nagpur
              </span>
              community
            </h1>
            <p className="text-xl text-purple-100 mb-8 leading-relaxed">
              The exclusive social platform for IIIT Nagpur students. Connect,
              collaborate, and grow together with AI-powered recommendations.
            </p>

            {/* Features Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-12">
              {features.map((feature, index) => (
                <motion.div
                  key={feature.title}
                  className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + index * 0.1 }}
                >
                  <div className="text-purple-200 mb-3">{feature.icon}</div>
                  <h3 className="text-white font-semibold mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-purple-100 text-sm">
                    {feature.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Auth Form */}
          <motion.div
            className="w-full max-w-md"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-8 shadow-2xl">
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  {isSignup ? 'Join IIIT Nagpur' : 'Welcome Back'}
                </h2>
                <p className="text-gray-600">
                  {isSignup
                    ? 'Create your account to get started'
                    : 'Sign in to your account'}
                </p>
              </div>

              {errors.general && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-6">
                  <p className="text-red-600 text-sm">{errors.general}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                {isSignup && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition ${
                        errors.name ? 'border-red-300' : 'border-gray-300'
                      }`}
                      placeholder="Enter your full name"
                    />
                    {errors.name && (
                      <p className="text-red-500 text-sm mt-1">{errors.name}</p>
                    )}
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition ${
                      errors.email ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="your.name@iiitn.ac.in"
                  />
                  {errors.email && (
                    <p className="text-red-500 text-sm mt-1">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Password *
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={(e) =>
                        setFormData({ ...formData, password: e.target.value })
                      }
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition pr-12 ${
                        errors.password ? 'border-red-300' : 'border-gray-300'
                      }`}
                      placeholder="Enter your password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                    >
                      {showPassword ? (
                        <EyeSlashIcon className="h-5 w-5" />
                      ) : (
                        <EyeIcon className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.password}
                    </p>
                  )}
                </div>

                {isSignup && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Year *
                        </label>
                        <select
                          value={formData.year}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              year: parseInt(e.target.value),
                            })
                          }
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        >
                          <option value={1}>1st Year</option>
                          <option value={2}>2nd Year</option>
                          <option value={3}>3rd Year</option>
                          <option value={4}>4th Year</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Branch *
                        </label>
                        <select
                          value={formData.branch}
                          onChange={(e) =>
                            setFormData({ ...formData, branch: e.target.value })
                          }
                          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent ${
                            errors.branch ? 'border-red-300' : 'border-gray-300'
                          }`}
                        >
                          <option value="">Select Branch</option>
                          {branches.map((branch) => (
                            <option key={branch} value={branch}>
                              {branch}
                            </option>
                          ))}
                        </select>
                        {errors.branch && (
                          <p className="text-red-500 text-sm mt-1">
                            {errors.branch}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Hostel *
                      </label>
                      <select
                        value={formData.hostel}
                        onChange={(e) =>
                          setFormData({ ...formData, hostel: e.target.value })
                        }
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent ${
                          errors.hostel ? 'border-red-300' : 'border-gray-300'
                        }`}
                      >
                        <option value="">Select Hostel</option>
                        {hostels.map((hostel) => (
                          <option key={hostel} value={hostel}>
                            {hostel}
                          </option>
                        ))}
                      </select>
                      {errors.hostel && (
                        <p className="text-red-500 text-sm mt-1">
                          {errors.hostel}
                        </p>
                      )}
                    </div>
                  </>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 px-6 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      {isSignup ? 'Creating Account...' : 'Signing In...'}
                    </div>
                  ) : isSignup ? (
                    'Create Account'
                  ) : (
                    'Sign In'
                  )}
                </button>
              </form>

              <div className="mt-8 text-center">
                <p className="text-gray-600">
                  {isSignup
                    ? 'Already have an account?'
                    : "Don't have an account?"}{' '}
                  <button
                    onClick={() => {
                      setIsSignup(!isSignup);
                      setErrors({});
                      setFormData({
                        email: '',
                        password: '',
                        name: '',
                        year: 1,
                        branch: '',
                        hostel: '',
                      });
                    }}
                    className="text-purple-600 hover:text-purple-800 font-semibold transition"
                  >
                    {isSignup ? 'Sign In' : 'Sign Up'}
                  </button>
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
