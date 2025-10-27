import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BellIcon,
  DocumentTextIcon,
  AcademicCapIcon,
  BookOpenIcon,
  PlusIcon,
  CheckCircleIcon,
  ClockIcon,
  CalendarIcon,
  XMarkIcon, // Import XMarkIcon for closing the modal
  SparklesIcon, // <-- ADDED THIS ICON
} from '@heroicons/react/24/outline';
import { BellAlertIcon } from '@heroicons/react/24/solid';

// --- Helper Hook: useDebounce ---
// This hook is used for the AI feature. It delays processing the input
// until the user has stopped typing for a specific duration (e.g., 500ms).
const useDebounce = (value: string, delay: number) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Cleanup function to cancel the timeout if value changes
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

// --- New Component: AddReminderModal ---
// This is the modal that appears when you click "Add Reminder".
// It contains the AI-powered form.

interface AddReminderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (newReminder: Omit<Reminder, 'id' | 'icon' | 'completed'>) => void;
}

const AddReminderModal: React.FC<AddReminderModalProps> = ({
  isOpen,
  onClose,
  onAdd,
}) => {
  const [formData, setFormData] = useState({
    title: '',
    type: 'assignment' as 'assignment' | 'exam',
    dueDate: '',
    subject: '',
    description: '',
    priority: 'medium' as 'high' | 'medium' | 'low',
  });

  // --- AI Feature Integration ---
  // 1. Debounce the title input.
  const debouncedTitle = useDebounce(formData.title, 500);

  // 2. Mock AI parsing function
  const parseWithAI = (title: string) => {
    const suggestions: Partial<typeof formData> = {};
    const lowerTitle = title.toLowerCase();

    // Suggest Type
    if (
      lowerTitle.includes('exam') ||
      lowerTitle.includes('quiz') ||
      lowerTitle.includes('mid-term') ||
      lowerTitle.includes('end-term')
    ) {
      suggestions.type = 'exam';
    } else if (
      lowerTitle.includes('assignment') ||
      lowerTitle.includes('lab') ||
      lowerTitle.includes('project') ||
      lowerTitle.includes('report')
    ) {
      suggestions.type = 'assignment';
    }

    // Suggest Subject
    if (lowerTitle.includes('dsa') || lowerTitle.includes('data structures')) {
      suggestions.subject = 'Data Structures';
    } else if (lowerTitle.includes('cn') || lowerTitle.includes('networks')) {
      suggestions.subject = 'Computer Networks';
    } else if (lowerTitle.includes('dbms')) {
      suggestions.subject = 'DBMS';
    } else if (
      lowerTitle.includes('os') ||
      lowerTitle.includes('operating systems')
    ) {
      suggestions.subject = 'Operating Systems';
    } else if (
      lowerTitle.includes('web dev') ||
      lowerTitle.includes('web development')
    ) {
      suggestions.subject = 'Web Development';
    }

    // Suggest Priority
    if (
      lowerTitle.includes('urgent') ||
      lowerTitle.includes('final') ||
      lowerTitle.includes('mid-term')
    ) {
      suggestions.priority = 'high';
    } else if (lowerTitle.includes('quiz') || lowerTitle.includes('lab')) {
      suggestions.priority = 'medium';
    }

    return suggestions;
  };

  // 3. useEffect to trigger AI parsing when debounced title changes
  useEffect(() => {
    if (debouncedTitle) {
      const aiSuggestions = parseWithAI(debouncedTitle);
      // Only apply suggestions if the field hasn't been manually set
      // (or if the suggestion is different)
      setFormData((prev) => ({
        ...prev,
        type: aiSuggestions.type || prev.type,
        subject: aiSuggestions.subject || prev.subject,
        priority: aiSuggestions.priority || prev.priority,
      }));
    }
  }, [debouncedTitle]);
  // --- End of AI Feature ---

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd(formData);
    onClose(); // Close modal after submission
    // Reset form for next time
    setFormData({
      title: '',
      type: 'assignment',
      dueDate: '',
      subject: '',
      description: '',
      priority: 'medium',
    });
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={{ duration: 0.2 }}
        className="relative w-full max-w-lg rounded-xl bg-white p-6 shadow-xl dark:bg-gray-800"
        onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside
      >
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white"
        >
          <XMarkIcon className="h-6 w-6" />
        </button>
        <h2 className="mb-4 text-xl font-bold text-gray-900 dark:text-white">
          Add New Reminder
        </h2>
        <p className="mb-6 text-sm text-gray-600 dark:text-gray-400">
          Fill in the details. Start by typing a title, and the AI will try to
          help.
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="title"
              className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Title
            </label>
            <input
              type="text"
              name="title"
              id="title"
              value={formData.title}
              onChange={handleChange}
              required
              className="w-full rounded-lg border-gray-300 bg-gray-50 p-2.5 text-gray-900 shadow-sm focus:border-red-500 focus:ring-red-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400"
            />
          </div>

          <div>
            <label
              htmlFor="description"
              className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Description
            </label>
            <textarea
              name="description"
              id="description"
              rows={3}
              value={formData.description}
              onChange={handleChange}
              className="w-full rounded-lg border-gray-300 bg-gray-50 p-2.5 text-gray-900 shadow-sm focus:border-red-500 focus:ring-red-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="subject"
                className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Subject
              </label>
              <input
                type="text"
                name="subject"
                id="subject"
                value={formData.subject}
                onChange={handleChange}
                className="w-full rounded-lg border-gray-300 bg-gray-50 p-2.5 text-gray-900 shadow-sm focus:border-red-500 focus:ring-red-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400"
              />
            </div>
            <div>
              <label
                htmlFor="dueDate"
                className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Due Date
              </label>
              <input
                type="date"
                name="dueDate"
                id="dueDate"
                value={formData.dueDate}
                onChange={handleChange}
                required
                className="w-full rounded-lg border-gray-300 bg-gray-50 p-2.5 text-gray-900 shadow-sm focus:border-red-500 focus:ring-red-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="type"
                className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Type
              </label>
              <select
                name="type"
                id="type"
                value={formData.type}
                onChange={handleChange}
                className="w-full rounded-lg border-gray-300 bg-gray-50 p-2.5 text-gray-900 shadow-sm focus:border-red-500 focus:ring-red-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              >
                <option value="assignment">Assignment</option>
                <option value="exam">Exam</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="priority"
                className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Priority
              </label>
              <select
                name="priority"
                id="priority"
                value={formData.priority}
                onChange={handleChange}
                className="w-full rounded-lg border-gray-300 bg-gray-50 p-2.5 text-gray-900 shadow-sm focus:border-red-500 focus:ring-red-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-200 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center rounded-lg bg-gradient-to-r from-red-600 to-pink-600 px-4 py-2 text-sm font-medium text-white shadow-md transition hover:from-red-700 hover:to-pink-700"
            >
              <PlusIcon className="mr-1 h-5 w-5" />
              Add Reminder
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

// --- Main Reminders Component (Updated) ---

interface Reminder {
  id: string;
  title: string;
  type: 'assignment' | 'exam' | 'syllabus';
  dueDate: string;
  subject: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  completed: boolean;
  icon: any;
}

// Initial mock data
const initialReminders: Reminder[] = [
  {
    id: '1',
    title: 'Data Structures Assignment 3',
    type: 'assignment',
    dueDate: '2025-10-25',
    subject: 'Data Structures',
    description: 'Implement AVL Tree and Red-Black Tree with all operations',
    priority: 'high',
    completed: false,
    icon: DocumentTextIcon,
  },
  {
    id: '2',
    title: 'Computer Networks Mid-Term',
    type: 'exam',
    dueDate: '2025-10-28',
    subject: 'Computer Networks',
    description: 'Chapters 1-5: OSI Model, TCP/IP, Network Layer',
    priority: 'high',
    completed: false,
    icon: AcademicCapIcon,
  },
  {
    id: '3',
    title: 'Web Development Lab Report',
    type: 'assignment',
    dueDate: '2025-10-26',
    subject: 'Web Development',
    description: 'Submit React project with documentation',
    priority: 'medium',
    completed: false,
    icon: DocumentTextIcon,
  },
  {
    id: '4',
    title: 'Database Management Quiz',
    type: 'exam',
    dueDate: '2025-10-24',
    subject: 'DBMS',
    description: 'SQL Queries, Normalization, Transactions',
    priority: 'high',
    completed: true,
    icon: AcademicCapIcon,
  },
  {
    id: '5',
    title: 'Operating Systems Assignment',
    type: 'assignment',
    dueDate: '2025-10-29',
    subject: 'Operating Systems',
    description: 'Implement Process Scheduling Algorithms',
    priority: 'medium',
    completed: false,
    icon: DocumentTextIcon,
  },
];

const Reminders = () => {
  const [activeTab, setActiveTab] = useState<'all' | 'assignments' | 'exams'>(
    'all'
  );
  const [showAddModal, setShowAddModal] = useState(false);

  // *** CHANGE 1: Move reminders data into state ***
  const [reminders, setReminders] = useState<Reminder[]>(initialReminders);

  const examSyllabus = [
    // ... (your syllabus data remains unchanged)
    {
      id: '1',
      subject: 'Computer Networks',
      exam: 'Mid-Term',
      date: '2025-10-28',
      topics: [
        'OSI and TCP/IP Models',
        'Network Layer Protocols',
        'IP Addressing and Subnetting',
        'Routing Algorithms',
        'Transport Layer (TCP/UDP)',
      ],
    },
    {
      id: '2',
      subject: 'Database Management',
      exam: 'End-Term',
      date: '2025-11-15',
      topics: [
        'SQL Advanced Queries',
        'Normalization (1NF to BCNF)',
        'Transaction Management',
        'Concurrency Control',
        'Database Recovery',
      ],
    },
  ];

  // *** CHANGE 2: Add functions to modify state ***

  /**
   * Toggles the 'completed' status of a reminder.
   */
  const handleToggleComplete = (id: string) => {
    setReminders((prevReminders) =>
      prevReminders.map((r) =>
        r.id === id ? { ...r, completed: !r.completed } : r
      )
    );
  };

  /**
   * Adds a new reminder to the state.
   */
  const handleAddReminder = (
    newReminderData: Omit<Reminder, 'id' | 'icon' | 'completed'>
  ) => {
    const getIcon = (type: string) => {
      if (type === 'exam') return AcademicCapIcon;
      if (type === 'syllabus') return BookOpenIcon;
      return DocumentTextIcon; // Default to assignment
    };

    const newReminder: Reminder = {
      ...newReminderData,
      id: crypto.randomUUID(), // Generate a unique ID
      completed: false,
      icon: getIcon(newReminderData.type),
    };

    // Add new reminder and sort by due date
    setReminders((prev) =>
      [...prev, newReminder].sort(
        (a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
      )
    );
  };

  // --- (Your existing logic, now reactive to state) ---

  const filteredReminders = reminders.filter((reminder) => {
    if (activeTab === 'assignments') return reminder.type === 'assignment';
    if (activeTab === 'exams') return reminder.type === 'exam';
    return true;
  });

  const upcomingReminders = filteredReminders.filter((r) => !r.completed);
  const completedReminders = filteredReminders.filter((r) => r.completed);

  const getDaysUntil = (date: string) => {
    // ... (your function remains unchanged)
    const today = new Date();
    const dueDate = new Date(date);
    const diffTime = dueDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getPriorityColor = (priority: string) => {
    // ... (your function remains unchanged)
    switch (priority) {
      case 'high':
        return 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30';
      case 'medium':
        return 'text-yellow-600 dark:text-yellow-400 bg-yellow-100 dark:bg-yellow-900/30';
      case 'low':
        return 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30';
      default:
        return 'text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-700';
    }
  };

  // --- AI Pathway Component ---
  const AiPathway: React.FC<{ assignments: Reminder[] }> = ({
    assignments,
  }) => {
    if (assignments.length === 0) {
      return (
        <div className="flex items-center gap-3 rounded-lg bg-green-50 p-4 dark:bg-green-900/10">
          <CheckCircleIcon className="h-6 w-6 flex-shrink-0 text-green-500" />
          <div>
            <h4 className="font-semibold text-green-800 dark:text-green-300">
              All Caught Up!
            </h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              You have no pending assignments. Great job!
            </p>
          </div>
        </div>
      );
    }

    // Create the pathway, sorted by priority (high -> medium -> low)
    // and then by due date (which is already done).
    const highPriority = assignments.filter((a) => a.priority === 'high');
    const mediumPriority = assignments.filter((a) => a.priority === 'medium');
    const lowPriority = assignments.filter((a) => a.priority === 'low');

    const pathway = [...highPriority, ...mediumPriority, ...lowPriority];

    return (
      <div className="space-y-3">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Here's an efficient path based on priority and due dates:
        </p>
        <ol className="list-inside list-decimal space-y-3">
          {pathway.map((assignment) => (
            <li
              key={assignment.id}
              className="rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm dark:border-gray-700 dark:bg-gray-700/50"
            >
              <div className="flex items-center justify-between">
                <span className="font-medium text-gray-900 dark:text-white">
                  {assignment.title}
                </span>
                <span
                  className={`ml-2 flex-shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${
                    assignment.priority === 'high'
                      ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
                      : assignment.priority === 'medium'
                      ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300'
                      : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                  }`}
                >
                  {assignment.priority}
                </span>
              </div>
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Due: {new Date(assignment.dueDate).toLocaleDateString()}
              </p>
            </li>
          ))}
        </ol>
      </div>
    );
  };

  // Calculate the dedicated list of upcoming assignments for the AI pathway
  const upcomingAssignments = reminders
    .filter((r) => r.type === 'assignment' && !r.completed)
    .sort(
      (a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
    );

  return (
    // ... (Your existing header and stats cards UI is unchanged)
    <div className="min-h-screen bg-gray-50 py-8 px-4 dark:bg-gray-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Reminders
              </h1>
              <p className="mt-2 text-gray-600 dark:text-gray-400">
                Track assignments, exams, and syllabus
              </p>
            </div>
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center rounded-lg bg-gradient-to-r from-red-600 to-pink-600 px-4 py-2 text-white shadow-md transition hover:from-red-700 hover:to-pink-700"
            >
              <PlusIcon className="mr-2 h-5 w-5" />
              Add Reminder
            </button>
          </div>

          <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Total
                  </p>
                  <p className="mt-1 text-3xl font-bold text-gray-900 dark:text-white">
                    {reminders.length}
                  </p>
                </div>
                <BellIcon className="h-10 w-10 text-gray-400" />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Pending
                  </p>
                  <p className="mt-1 text-3xl font-bold text-orange-600 dark:text-orange-400">
                    {upcomingReminders.length}
                  </p>
                </div>
                <ClockIcon className="h-10 w-10 text-orange-400" />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Completed
                  </p>
                  <p className="mt-1 text-3xl font-bold text-green-600 dark:text-green-400">
                    {completedReminders.length}
                  </p>
                </div>
                <CheckCircleIcon className="h-10 w-10 text-green-400" />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Urgent
                  </p>
                  <p className="mt-1 text-3xl font-bold text-red-600 dark:text-red-400">
                    {
                      upcomingReminders.filter((r) => r.priority === 'high')
                        .length
                    }
                  </p>
                </div>
                <BellAlertIcon className="h-10 w-10 text-red-400" />
              </div>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                <div className="mb-4 flex gap-2 border-b border-gray-200 dark:border-gray-700">
                  <button
                    onClick={() => setActiveTab('all')}
                    className={`px-4 py-2 font-medium transition ${
                      activeTab === 'all'
                        ? 'border-b-2 border-red-600 text-red-600 dark:border-red-400 dark:text-red-400'
                        : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white'
                    }`}
                  >
                    All
                  </button>
                  <button
                    onClick={() => setActiveTab('assignments')}
                    className={`px-4 py-2 font-medium transition ${
                      activeTab === 'assignments'
                        ? 'border-b-2 border-red-600 text-red-600 dark:border-red-400 dark:text-red-400'
                        : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white'
                    }`}
                  >
                    Assignments
                  </button>
                  <button
                    onClick={() => setActiveTab('exams')}
                    className={`px-4 py-2 font-medium transition ${
                      activeTab === 'exams'
                        ? 'border-b-2 border-red-600 text-red-600 dark:border-red-400 dark:text-red-400'
                        : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white'
                    }`}
                  >
                    Exams
                  </button>
                </div>

                <div className="space-y-3">
                  {upcomingReminders.length === 0 && (
                    <p className="text-center text-gray-500 dark:text-gray-400">
                      No upcoming reminders in this category.
                    </p>
                  )}
                  {upcomingReminders.map((reminder, index) => {
                    const daysUntil = getDaysUntil(reminder.dueDate);
                    return (
                      <motion.div
                        key={reminder.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3, delay: index * 0.05 }}
                        className="rounded-lg border border-gray-200 p-4 transition hover:shadow-md dark:border-gray-700"
                      >
                        <div className="mb-2 flex items-start justify-between">
                          <div className="flex flex-1 items-start">
                            <div
                              className={`mr-3 rounded-lg p-2 ${
                                reminder.type === 'exam'
                                  ? 'bg-red-100 dark:bg-red-900/30'
                                  : 'bg-blue-100 dark:bg-blue-900/30'
                              }`}
                            >
                              <reminder.icon
                                className={`h-5 w-5 ${
                                  reminder.type === 'exam'
                                    ? 'text-red-600 dark:text-red-400'
                                    : 'text-blue-600 dark:text-blue-400'
                                }`}
                              />
                            </div>
                            <div className="flex-1">
                              <h3 className="font-semibold text-gray-900 dark:text-white">
                                {reminder.title}
                              </h3>
                              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                                {reminder.description}
                              </p>
                              <div className="mt-2 flex items-center gap-3">
                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                  {reminder.subject}
                                </span>
                                <span
                                  className={`rounded-full px-2 py-1 text-xs font-medium ${getPriorityColor(
                                    reminder.priority
                                  )}`}
                                >
                                  {reminder.priority}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="ml-4 text-right">
                            <p
                              className={`text-sm font-semibold ${
                                daysUntil <= 2
                                  ? 'text-red-600 dark:text-red-400'
                                  : 'text-gray-900 dark:text-white'
                              }`}
                            >
                              {daysUntil === 0
                                ? 'Today'
                                : daysUntil === 1
                                ? 'Tomorrow'
                                : daysUntil < 0
                                ? 'Overdue'
                                : `${daysUntil} days`}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {new Date(reminder.dueDate).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        {/* *** CHANGE 3: Add onClick to the button *** */}
                        <button
                          onClick={() => handleToggleComplete(reminder.id)}
                          className="mt-3 w-full rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
                        >
                          Mark as Complete
                        </button>
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              {completedReminders.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                  className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800"
                >
                  <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                    Completed
                  </h2>
                  <div className="space-y-2">
                    {completedReminders.map((reminder) => (
                      <div
                        key={reminder.id}
                        className="flex items-center justify-between rounded-lg bg-green-50 p-3 dark:bg-green-900/10"
                      >
                        <div className="flex flex-1 items-center">
                          <CheckCircleIcon className="mr-3 h-5 w-5 text-green-500" />
                          <span className="text-sm text-gray-600 line-through dark:text-gray-400">
                            {reminder.title}
                          </span>
                        </div>
                        {/* Optional: Add a button to mark as incomplete */}
                        <button
                          onClick={() => handleToggleComplete(reminder.id)}
                          className="ml-4 text-xs text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white"
                        >
                          Undo
                        </button>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </div>

            {/* ... (Your existing Syllabus and 'Stay on Track' card UI is unchanged) ... */}
            <div className="space-y-6">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800"
              >
                <h2 className="mb-4 flex items-center text-lg font-semibold text-gray-900 dark:text-white">
                  <BookOpenIcon className="mr-2 h-5 w-5" />
                  Exam Syllabus
                </h2>
                <div className="space-y-4">
                  {examSyllabus.map((syllabus) => (
                    <div
                      key={syllabus.id}
                      className="rounded-lg bg-gray-50 p-4 dark:bg-gray-700/50"
                    >
                      <h3 className="mb-1 font-semibold text-gray-900 dark:text-white">
                        {syllabus.subject}
                      </h3>
                      <p className="mb-3 text-xs text-gray-500 dark:text-gray-400">
                        {syllabus.exam} -{' '}
                        {new Date(syllabus.date).toLocaleDateString()}
                      </p>
                      <ul className="space-y-1">
                        {syllabus.topics.map((topic, idx) => (
                          <li
                            key={idx}
                            className="flex items-start text-xs text-gray-600 dark:text-gray-400"
                          >
                            <span className="mr-2">•</span>
                            <span>{topic}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="rounded-xl bg-gradient-to-br from-red-600 to-pink-600 p-6 text-white shadow-sm"
              >
                <CalendarIcon className="mb-4 h-10 w-10" />
                <h3 className="mb-2 text-lg font-semibold">Stay on Track</h3>
                <p className="text-sm text-red-100">
                  Never miss a deadline again. Get timely reminders for all your
                  assignments and exams.
                </p>
              </motion.div>

              {/* --- NEW AI PATHWAY CARD --- */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }} // Staggered delay
                className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800"
              >
                <h2 className="mb-4 flex items-center text-lg font-semibold text-gray-900 dark:text-white">
                  <SparklesIcon className="mr-2 h-5 w-5 text-red-500" />
                  AI-Generated Pathway
                </h2>
                <AiPathway assignments={upcomingAssignments} />
              </motion.div>
              {/* --- END OF NEW CARD --- */}
            </div>
          </div>
        </motion.div>
      </div>

      {/* *** CHANGE 4: Render the modal *** */}
      <AnimatePresence>
        {showAddModal && (
          <AddReminderModal
            isOpen={showAddModal}
            onClose={() => setShowAddModal(false)}
            onAdd={handleAddReminder}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default Reminders;
