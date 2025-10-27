import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ClockIcon,
  XCircleIcon,
  PaperAirplaneIcon,
  DocumentTextIcon,
  BuildingOfficeIcon,
  WrenchScrewdriverIcon,
  WifiIcon,
  HomeIcon,
  SparklesIcon,
  InboxStackIcon, // Added for the log tab
  EnvelopeIcon, // Added for the email log cards
} from '@heroicons/react/24/outline';
import { useNotifications } from '../contexts/NotificationContext';

// Mock data for complaints
const mockComplaints = [
  {
    id: '1',
    title: 'WiFi connectivity issues in Hostel ',
    description:
      'The WiFi connection in Hostel , room 301-310, has been intermittent for the past 3 days. Students are unable to attend online classes properly.',
    category: 'Internet',
    priority: 'High',
    status: 'In Progress',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    assignedTo: 'IT Department',
    generatedEmail: `Subject: High Priority Issue - WiFi connectivity issues in Hostel 

Dear IT Department,

I hope this email finds you well. I am writing to report an issue that requires your attention.

Issue Details:
- Title: WiFi connectivity issues in Hostel 
- Location: Hostel , room 301-310
- Priority: High
- Category: Internet

Description:
The WiFi connection in Hostel , room 301-310, has been intermittent for the past 3 days. Students are unable to attend online classes properly.

This matter requires prompt attention to ensure the well-being and comfort of students on campus.

Thank you for your assistance in resolving this issue.

Best regards,
Anonymous Student
IIIT Nagpur Student Portal`,
    isAnonymous: true,
  },
  {
    id: '2',
    title: 'Broken air conditioning in LH-2',
    description:
      'The air conditioning system in Lecture Hall 2 has not been working for over a week. The classroom becomes very hot during afternoon lectures.',
    category: 'Electrical',
    priority: 'Medium',
    status: 'Resolved',
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    assignedTo: 'Maintenance Department',
    generatedEmail: `Subject: Medium Priority Issue - Broken air conditioning in LH-2

Dear Maintenance Department,

I hope this email finds you well. I am writing to report an issue that requires your attention.

Issue Details:
- Title: Broken air conditioning in LH-2
- Location: Lecture Hall 2
- Priority: Medium
- Category: Electrical

Description:
The air conditioning system in Lecture Hall 2 has not been working for over a week. The classroom becomes very hot during afternoon lectures.

This matter requires prompt attention to ensure the well-being and comfort of students on campus.

Thank you for your assistance in resolving this issue.

Best regards,
Student
IIIT Nagpur Student Portal`,
    isAnonymous: false,
  },
  {
    id: '3',
    title: 'Mess food quality concerns',
    description:
      'The quality of food served in the mess has declined recently. Several students have reported stomach issues after meals. Please look into the food preparation and hygiene standards.',
    category: 'Mess',
    priority: 'High',
    status: 'Under Review',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    assignedTo: 'Mess Committee',
    generatedEmail: `Subject: High Priority Issue - Mess food quality concerns

Dear Mess Committee,

I hope this email finds you well. I am writing to report an issue that requires your attention.

Issue Details:
- Title: Mess food quality concerns
- Location: Mess Facility
- Priority: High
- Category: Mess

Description:
The quality of food served in the mess has declined recently. Several students have reported stomach issues after meals. Please look into the food preparation and hygiene standards.

This matter requires prompt attention to ensure the well-being and comfort of students on campus.

Thank you for your assistance in resolving this issue.

Best regards,
Anonymous Student
IIIT Nagpur Student Portal`,
    isAnonymous: true,
  },
  // --- 10 NEW COMPLAINTS ---
  {
    id: '4',
    title: 'No water in Hostel , 2nd floor',
    description:
      'There has been no water supply on the 2nd floor of Hostel  since morning. Please look into this.',
    category: 'Plumbing',
    priority: 'Low',
    status: 'Submitted',
    createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
    assignedTo: 'Plumbing Services',
    generatedEmail: `Subject: Low Priority Issue - No water in Hostel , 2nd floor

Dear Plumbing Services,

I hope this email finds you well. I am writing to report an issue that requires your attention.

Issue Details:
- Title: No water in Hostel , 2nd floor
- Location: Hostel , 2nd floor
- Priority: Low
- Category: Plumbing

Description:
There has been no water supply on the 2nd floor of Hostel  since morning. Please look into this.

This matter requires prompt attention to ensure the well-being and comfort of students on campus.

Thank you for your assistance in resolving this issue.

Best regards,
Student
IIIT Nagpur Student Portal`,
    isAnonymous: false,
  },
  {
    id: '5',
    title: 'Unhygienic conditions in Mess kitchen',
    description:
      'The mess kitchen area was observed to be very dirty today. There were leftover food scraps on the floor, and the staff were not wearing gloves. This is a serious health concern.',
    category: 'Mess',
    priority: 'High',
    status: 'In Progress',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    assignedTo: 'Mess Committee',
    generatedEmail: `Subject: High Priority Issue - Unhygienic conditions in Mess kitchen

Dear Mess Committee,

I hope this email finds you well. I am writing to report an issue that requires your attention.

Issue Details:
- Title: Unhygienic conditions in Mess kitchen
- Location: Mess kitchen
- Priority: High
- Category: Mess/Food

Description:
The mess kitchen area was observed to be very dirty today. There were leftover food scraps on the floor, and the staff were not wearing gloves. This is a serious health concern.

This matter requires prompt attention to ensure the well-being and comfort of students on campus.

Thank you for your assistance in resolving this issue.

Best regards,
Anonymous Student
IIIT Nagpur Student Portal`,
    isAnonymous: true,
  },
  {
    id: '6',
    title: 'Broken cupboard in Hostel , Room 204',
    description:
      "The cupboard door in my room (Hostel , 204) is broken and won't close. Please send someone to fix it.",
    category: 'Hostel Issues',
    priority: 'Medium',
    status: 'Under Review',
    createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    assignedTo: 'Hostel Administration',
    generatedEmail: `Subject: Medium Priority Issue - Broken cupboard in Hostel , Room 204

Dear Hostel Administration,

I hope this email finds you well. I am writing to report an issue that requires your attention.

Issue Details:
- Title: Broken cupboard in Hostel , Room 204
- Location: Hostel , Room 204
- Priority: Medium
- Category: Hostel Issues

Description:
The cupboard door in my room (Hostel , 204) is broken and won't close. Please send someone to fix it.

This matter requires prompt attention to ensure the well-being and comfort of students on campus.

Thank you for your assistance in resolving this issue.

Best regards,
Student
IIIT Nagpur Student Portal`,
    isAnonymous: false,
  },
  {
    id: '7',
    title: 'Fan not working in LH-1',
    description:
      'The ceiling fan in the middle row of Lecture Hall 1 is not working. It gets very stuffy during classes.',
    category: 'Electrical',
    priority: 'Medium',
    status: 'In Progress',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    assignedTo: 'Electrical Maintenance',
    generatedEmail: `Subject: Medium Priority Issue - Fan not working in LH-1

Dear Electrical Maintenance,

I hope this email finds you well. I am writing to report an issue that requires your attention.

Issue Details:
- Title: Fan not working in LH-1
- Location: Lecture Hall 1
- Priority: Medium
- Category: Electrical

Description:
The ceiling fan in the middle row of Lecture Hall 1 is not working. It gets very stuffy during classes.

This matter requires prompt attention to ensure the well-being and comfort of students on campus.

Thank you for your assistance in resolving this issue.

Best regards,
Student
IIIT Nagpur Student Portal`,
    isAnonymous: false,
  },
  {
    id: '8',
    title: 'Very slow internet in library',
    description:
      'The WiFi speed in the central library is extremely slow, especially in the evenings. It is difficult to access research papers and online resources.',
    category: 'Internet',
    priority: 'Medium',
    status: 'In Progress',
    createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    assignedTo: 'IT Department',
    generatedEmail: `Subject: Medium Priority Issue - Very slow internet in library

Dear IT Department,

I hope this email finds you well. I am writing to report an issue that requires your attention.

Issue Details:
- Title: Very slow internet in library
- Location: Central Library
- Priority: Medium
- Category: Internet/WiFi

Description:
The WiFi speed in the central library is extremely slow, especially in the evenings. It is difficult to access research papers and online resources.

This matter requires prompt attention to ensure the well-being and comfort of students on campus.

Thank you for your assistance in resolving this issue.

Best regards,
Anonymous Student
IIIT Nagpur Student Portal`,
    isAnonymous: true,
  },
  {
    id: '9',
    title: 'Leaky tap in Hostel  washroom',
    description:
      "One of the taps in the 3rd-floor washroom of Hostel  is continuously leaking. It's a waste of water.",
    category: 'Plumbing',
    priority: 'Low',
    status: 'Resolved',
    createdAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
    assignedTo: 'Plumbing Services',
    generatedEmail: `Subject: Low Priority Issue - Leaky tap in Hostel C washroom

Dear Plumbing Services,

I hope this email finds you well. I am writing to report an issue that requires your attention.

Issue Details:
- Title: Leaky tap in Hostel washroom
- Location: Hostel , 3rd Floor Washroom
- Priority: Low
- Category: Plumbing

Description:
One of the taps in the 3rd-floor washroom of Hostel C is continuously leaking. It's a waste of water.

This matter requires prompt attention to ensure the well-being and comfort of students on campus.

Thank you for your assistance in resolving this issue.

Best regards,
Student
IIIT Nagpur Student Portal`,
    isAnonymous: false,
  },
  {
    id: '10',
    title: 'Library AC is too cold',
    description:
      "The air conditioning in the library's main reading room is set too low. It is uncomfortably cold to sit and study for long periods.",
    category: 'Electrical',
    priority: 'Low',
    status: 'Submitted',
    createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
    assignedTo: 'Electrical Maintenance',
    generatedEmail: `Subject: Low Priority Issue - Library AC is too cold

Dear Electrical Maintenance,

I hope this email finds you well. I am writing to report an issue that requires your attention.

Issue Details:
- Title: Library AC is too cold
- Location: Library Main Reading Room
- Priority: Low
- Category: Electrical

Description:
The air conditioning in the library's main reading room is set too low. It is uncomfortably cold to sit and study for long periods.

This matter requires prompt attention to ensure the well-being and comfort of students on campus.

Thank you for your assistance in resolving this issue.

Best regards,
Anonymous Student
IIIT Nagpur Student Portal`,
    isAnonymous: true,
  },
  {
    id: '11',
    title: 'Treadmill in Gym is broken',
    description:
      "The main treadmill in the boys' hostel gym has been out of order for a week. The display is not working.",
    category: 'Hostel Issues',
    priority: 'Medium',
    status: 'Under Review',
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    assignedTo: 'Hostel Administration',
    generatedEmail: `Subject: Medium Priority Issue - Treadmill in Gym is broken

Dear Hostel Administration,

I hope this email finds you well. I am writing to report an issue that requires your attention.

Issue Details:
- Title: Treadmill in Gym is broken
- Location: Boys Hostel Gym
- Priority: Medium
- Category: Hostel Issues

Description:
The main treadmill in the boys' hostel gym has been out of order for a week. The display is not working.

This matter requires prompt attention to ensure the well-being and comfort of students on campus.

Thank you for your assistance in resolving this issue.

Best regards,
Student
IIIT Nagpur Student Portal`,
    isAnonymous: false,
  },
  {
    id: '12',
    title: 'Repetitive mess menu',
    description:
      'The mess menu for dinner has been almost the same for the past two weeks. Requesting more variety in the food.',
    category: 'Mess',
    priority: 'Low',
    status: 'Submitted',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    assignedTo: 'Mess Committee',
    generatedEmail: `Subject: Low Priority Issue - Repetitive mess menu

Dear Mess Committee,

I hope this email finds you well. I am writing to report an issue that requires your attention.

Issue Details:
- Title: Repetitive mess menu
- Location: Main Mess Hall
- Priority: Low
- Category: Mess/Food

Description:
The mess menu for dinner has been almost the same for the past two weeks. Requesting more variety in the food.

This matter requires prompt attention to ensure the well-being and comfort of students on campus.

Thank you for your assistance in resolving this issue.

Best regards,
Anonymous Student
IIIT Nagpur Student Portal`,
    isAnonymous: true,
  },
  {
    id: '13',
    title: 'No hot water in Hostel ',
    description:
      'There is no hot water supply in the entire Hostel  for 2 days. It is very difficult in this cold weather. Please fix the geysers immediately.',
    category: 'Plumbing',
    priority: 'High',
    status: 'In Progress',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
    assignedTo: 'Plumbing Services',
    generatedEmail: `Subject: High Priority Issue - No hot water in Hostel 

Dear Plumbing Services,

I hope this email finds you well. I am writing to report an issue that requires your attention.

Issue Details:
- Title: No hot water in Hostel 
- Location: Hostel (Whole building)
- Priority: High
- Category: Plumbing

Description:
There is no hot water supply in the entire Hostel  for 2 days. It is very difficult in this cold weather. Please fix the geysers immediately.

This matter requires prompt attention to ensure the well-being and comfort of students on campus.

Thank you for your assistance in resolving this issue.

Best regards,
Anonymous Student
IIIT Nagpur Student Portal`,
    isAnonymous: false,
  },
];

// Categories for AI routing
const complaintCategories = [
  {
    id: 'hostel',
    name: 'Hostel Issues',
    icon: HomeIcon,
    color: 'text-blue-600',
    department: 'Hostel Administration',
    email: 'hostel.admin@iiitn.ac.in',
  },
  {
    id: 'electrical',
    name: 'Electrical',
    icon: WrenchScrewdriverIcon,
    color: 'text-yellow-600',
    department: 'Electrical Maintenance',
    email: 'electrical.maintenance@iiitn.ac.in',
  },
  {
    id: 'internet',
    name: 'Internet/WiFi',
    icon: WifiIcon,
    color: 'text-purple-600',
    department: 'IT Department',
    email: 'it.support@iiitn.ac.in',
  },
  {
    id: 'mess',
    name: 'Mess/Food',
    icon: BuildingOfficeIcon,
    color: 'text-green-600',
    department: 'Mess Committee',
    email: 'mess.committee@iiitn.ac.in',
  },
  {
    id: 'plumbing',
    name: 'Plumbing',
    icon: WrenchScrewdriverIcon,
    color: 'text-cyan-600',
    department: 'Plumbing Services',
    email: 'plumbing.services@iiitn.ac.in',
  },
];

// Define type for the email log entry
interface SentEmailLogEntry {
  id: string;
  title: string;
  department: string;
  email: string;
  sentAt: Date;
}

const Complaints = () => {
  const { addNotification } = useNotifications();
  const [complaints, setComplaints] = useState(mockComplaints);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newComplaint, setNewComplaint] = useState({
    title: '',
    description: '',
    isAnonymous: true,
    location: '',
  });
  const [aiCategory, setAiCategory] = useState<string>('');
  const [generatedEmail, setGeneratedEmail] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // State for the view email modal
  const [viewEmailModalOpen, setViewEmailModalOpen] = useState(false);
  const [selectedEmail, setSelectedEmail] = useState('');

  // *** NEW STATE FOR TABS AND EMAIL LOG ***
  const [activeTab, setActiveTab] = useState('complaints'); // 'complaints' or 'log'
  const [sentEmailLog, setSentEmailLog] = useState<SentEmailLogEntry[]>([]);

  // Simulate AI categorization
  const analyzeComplaint = async (description: string) => {
    setIsAnalyzing(true);

    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // Simple keyword-based categorization (simulating AI)
    const text = description.toLowerCase();
    let category = '';
    let priority = 'Medium';

    if (
      text.includes('wifi') ||
      text.includes('internet') ||
      text.includes('network')
    ) {
      category = 'internet';
      priority = 'High';
    } else if (
      text.includes('ac') ||
      text.includes('fan') ||
      text.includes('light') ||
      text.includes('electrical')
    ) {
      category = 'electrical';
      priority = 'Medium';
    } else if (
      text.includes('mess') ||
      text.includes('food') ||
      text.includes('meal') ||
      text.includes('dining')
    ) {
      category = 'mess';
      priority = 'High';
    } else if (
      text.includes('water') ||
      text.includes('tap') ||
      text.includes('bathroom') ||
      text.includes('plumb')
    ) {
      category = 'plumbing';
      priority = 'Medium';
    } else {
      category = 'hostel';
      priority = 'Low';
    }

    setAiCategory(category);
    generateEmail(category, description, priority);
    setIsAnalyzing(false);
  };

  // generateEmail
  const generateEmail = (
    category: string,
    description: string,
    priority: string
  ) => {
    const categoryInfo = complaintCategories.find((c) => c.id === category);
    const email = `Subject: ${priority} Priority Issue - ${newComplaint.title}

Dear ${categoryInfo?.department || 'Concerned Department'},

I hope this email finds you well. I am writing to report an issue that requires your attention.

Issue Details:
- Title: ${newComplaint.title}
- Location: ${newComplaint.location || 'Campus premises'}
- Priority: ${priority}
- Category: ${categoryInfo?.name || 'General'}

Description:
${description}

This matter requires prompt attention to ensure the well-being and comfort of students on campus.

Thank you for your assistance in resolving this issue.

Best regards,
${newComplaint.isAnonymous ? 'Anonymous Student' : 'Student'}
IIIT Nagpur Student Portal`;

    setGeneratedEmail(email);
  };

  // *** UPDATED handleSubmitComplaint ***
  const handleSubmitComplaint = () => {
    if (!newComplaint.title.trim() || !newComplaint.description.trim()) {
      addNotification({
        type: 'error',
        title: 'Missing Information',
        message: 'Please fill in all required fields',
      });
      return;
    }

    const categoryInfo = complaintCategories.find((c) => c.id === aiCategory);

    // 1. Create the complaint object
    const complaint = {
      id: Date.now().toString(),
      title: newComplaint.title,
      description: newComplaint.description,
      category: categoryInfo?.name || 'General',
      priority: 'Medium', // This could be set from the analyzeComplaint function
      status: 'Submitted',
      createdAt: new Date(),
      updatedAt: new Date(),
      assignedTo: categoryInfo?.department || 'General Administration',
      generatedEmail,
      isAnonymous: newComplaint.isAnonymous,
    };

    // 2. Create the log entry object
    const logEntry: SentEmailLogEntry = {
      id: complaint.id,
      title: complaint.title,
      department: categoryInfo?.department || 'General Administration',
      email: categoryInfo?.email || 'N/A',
      sentAt: new Date(),
    };

    // 3. Update complaints state
    setComplaints((prev) => [complaint, ...prev]);

    // 4. Update sent email log state
    setSentEmailLog((prev) => [logEntry, ...prev]);

    // 5. Reset form and close modal
    setNewComplaint({
      title: '',
      description: '',
      isAnonymous: true,
      location: '',
    });
    setShowCreateForm(false);
    setAiCategory('');
    setGeneratedEmail('');

    // 6. Show simpler success notification
    addNotification({
      type: 'success',
      title: 'Complaint Submitted',
      message: `Your complaint has been logged and forwarded to ${categoryInfo?.department}.`,
    });
  };

  // Helper functions getStatusIcon, getStatusColor, getPriorityColor
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Resolved':
        return <CheckCircleIcon className="w-5 h-5 text-green-600" />;
      case 'In Progress':
        return <ClockIcon className="w-5 h-5 text-yellow-600" />;
      case 'Under Review':
        return <ExclamationTriangleIcon className="w-5 h-5 text-orange-600" />;
      default:
        return <DocumentTextIcon className="w-5 h-5 text-blue-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Resolved':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
      case 'In Progress':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300';
      case 'Under Review':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300';
      default:
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300';
      case 'Medium':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300';
      case 'Low':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-center justify-center mb-4">
            <SparklesIcon className="w-8 h-8 text-purple-600 mr-3" />
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Smart Complaint System
            </h1>
          </div>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Report issues and our AI-powered system will automatically
            categorize and forward your complaint to the appropriate department.
            Track the status of your complaints in real-time.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Statistics */}
          <motion.div
            className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-4 gap-4 mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
              <DocumentTextIcon className="w-8 h-8 text-blue-600 mb-3" />
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {complaints.length}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Total Complaints
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
              <ClockIcon className="w-8 h-8 text-yellow-600 mb-3" />
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {
                  complaints.filter(
                    (c) =>
                      c.status === 'In Progress' || c.status === 'Under Review'
                  ).length
                }
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                In Progress
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
              <CheckCircleIcon className="w-8 h-8 text-green-600 mb-3" />
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {complaints.filter((c) => c.status === 'Resolved').length}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Resolved
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
              <SparklesIcon className="w-8 h-8 text-purple-600 mb-3" />
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                98%
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                AI Accuracy
              </p>
            </div>
          </motion.div>

          {/* Create Complaint Button */}
          <motion.div
            className="lg:col-span-3 mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <button
              onClick={() => setShowCreateForm(true)}
              className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl hover:from-purple-700 hover:to-pink-700 transition font-semibold flex items-center justify-center"
            >
              <PaperAirplaneIcon className="w-6 h-6 mr-3" />
              Submit New Complaint
            </button>
          </motion.div>

          {/* *** TABS UI *** */}
          <div className="lg:col-span-3 mb-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex space-x-4">
              <button
                onClick={() => setActiveTab('complaints')}
                className={`flex items-center px-4 py-3 font-medium text-sm transition ${
                  activeTab === 'complaints'
                    ? 'border-b-2 border-purple-600 text-purple-600 dark:text-purple-400'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                }`}
              >
                <DocumentTextIcon className="w-5 h-5 mr-2" />
                All Complaints ({complaints.length})
              </button>
              <button
                onClick={() => setActiveTab('log')}
                className={`flex items-center px-4 py-3 font-medium text-sm transition ${
                  activeTab === 'log'
                    ? 'border-b-2 border-purple-600 text-purple-600 dark:text-purple-400'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                }`}
              >
                <InboxStackIcon className="w-5 h-5 mr-2" />
                Sent Email Log ({sentEmailLog.length})
              </button>
            </div>
          </div>

          {/* *** CONDITIONAL COMPLAINTS LIST *** */}
          {activeTab === 'complaints' && (
            <div className="lg:col-span-3 space-y-6">
              {complaints.map((complaint, index) => (
                <motion.div
                  key={complaint.id}
                  className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }} // Reduced delay for faster list load
                >
                  <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-3">
                        <span
                          className={`px-3 py-1 text-xs font-medium rounded-full ${getStatusColor(
                            complaint.status
                          )}`}
                        >
                          {getStatusIcon(complaint.status)}
                          <span className="ml-1">{complaint.status}</span>
                        </span>
                        <span
                          className={`px-3 py-1 text-xs font-medium rounded-full ${getPriorityColor(
                            complaint.priority
                          )}`}
                        >
                          {complaint.priority} Priority
                        </span>
                        <span className="px-3 py-1 text-xs font-medium bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-full">
                          {complaint.category}
                        </span>
                      </div>

                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                        {complaint.title}
                      </h3>

                      <p className="text-gray-600 dark:text-gray-400 mb-4 leading-relaxed">
                        {complaint.description}
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-gray-500 dark:text-gray-400">
                        <div>
                          <span className="font-medium">Submitted:</span>{' '}
                          {complaint.createdAt.toLocaleDateString()}
                        </div>
                        <div>
                          <span className="font-medium">Last Updated:</span>{' '}
                          {complaint.updatedAt.toLocaleDateString()}
                        </div>
                        <div>
                          <span className="font-medium">Assigned To:</span>{' '}
                          {complaint.assignedTo}
                        </div>
                        <div>
                          <span className="font-medium">Reporter:</span>{' '}
                          {complaint.isAnonymous ? 'Anonymous' : 'Student'}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <button
                        onClick={() => {
                          setSelectedEmail(complaint.generatedEmail);
                          setViewEmailModalOpen(true);
                        }}
                        className="px-4 py-2 text-sm bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition"
                      >
                        View Generated Email
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {/* *** SENT EMAIL LOG TAB CONTENT *** */}
          {activeTab === 'log' && (
            <div className="lg:col-span-3 space-y-6">
              {sentEmailLog.length === 0 ? (
                <div className="text-center text-gray-500 dark:text-gray-400 py-12">
                  <InboxStackIcon className="w-12 h-12 mx-auto mb-4" />
                  <p className="text-lg font-medium">No emails sent yet.</p>
                  <p>Submit a new complaint to see it logged here.</p>
                </div>
              ) : (
                sentEmailLog.map((log, index) => (
                  <motion.div
                    key={log.id}
                    className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <div className="flex items-center mb-3">
                      <PaperAirplaneIcon className="w-5 h-5 text-purple-600 mr-3" />
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {log.title}
                      </h3>
                    </div>
                    <div className="space-y-3 text-sm">
                      <div className="flex items-center text-gray-700 dark:text-gray-300">
                        <BuildingOfficeIcon className="w-5 h-5 mr-3 text-gray-400" />
                        <span className="font-medium mr-2">To Whom:</span>
                        <span>{log.department}</span>
                      </div>
                      <div className="flex items-center text-gray-700 dark:text-gray-300">
                        <EnvelopeIcon className="w-5 h-5 mr-3 text-gray-400" />
                        <span className="font-medium mr-2">Email Address:</span>
                        <span className="font-mono">{log.email}</span>
                      </div>
                      <div className="flex items-center text-gray-500 dark:text-gray-400">
                        <ClockIcon className="w-5 h-5 mr-3" />
                        <span className="font-medium mr-2">Sent At:</span>
                        <span>{log.sentAt.toLocaleString()}</span>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Create Complaint Modal */}
        {showCreateForm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <motion.div
              className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <div className="p-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
                  <SparklesIcon className="w-6 h-6 mr-2 text-purple-600" />
                  AI-Powered Complaint Submission
                </h2>

                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Issue Title *
                    </label>
                    <input
                      type="text"
                      value={newComplaint.title}
                      onChange={(e) =>
                        setNewComplaint({
                          ...newComplaint,
                          title: e.target.value,
                        })
                      }
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                      placeholder="Brief description of the issue"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Location (Optional)
                    </label>
                    <input
                      type="text"
                      value={newComplaint.location}
                      onChange={(e) =>
                        setNewComplaint({
                          ...newComplaint,
                          location: e.target.value,
                        })
                      }
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                      placeholder="e.g., Hostel A Room 301, Lecture Hall 2"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Detailed Description *
                    </label>
                    <textarea
                      value={newComplaint.description}
                      onChange={(e) =>
                        setNewComplaint({
                          ...newComplaint,
                          description: e.target.value,
                        })
                      }
                      rows={6}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none dark:bg-gray-700 dark:text-white"
                      placeholder="Please describe the issue in detail. Include when it started, how it affects you, and any other relevant information."
                    />
                  </div>

                  {/* AI Analysis Button */}
                  {newComplaint.description && !aiCategory && (
                    <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
                      <button
                        onClick={() =>
                          analyzeComplaint(newComplaint.description)
                        }
                        disabled={isAnalyzing}
                        className="w-full flex items-center justify-center px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition disabled:opacity-50"
                      >
                        <SparklesIcon className="w-5 h-5 mr-2" />
                        {isAnalyzing
                          ? 'Analyzing with AI...'
                          : 'Analyze & Generate Email'}
                      </button>
                      <p className="text-sm text-purple-600 dark:text-purple-400 mt-2 text-center">
                        Our AI will categorize your complaint and generate a
                        formal email
                      </p>
                    </div>
                  )}

                  {/* AI Results */}
                  {aiCategory && (
                    <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                      <div className="flex items-center mb-3">
                        <CheckCircleIcon className="w-5 h-5 text-green-600 mr-2" />
                        <span className="font-medium text-green-800 dark:text-green-300">
                          AI Analysis Complete
                        </span>
                      </div>
                      <div className="text-sm space-y-2">
                        <p>
                          <span className="font-medium">Category:</span>{' '}
                          {
                            complaintCategories.find((c) => c.id === aiCategory)
                              ?.name
                          }
                        </p>
                        <p>
                          <span className="font-medium">Will be sent to:</span>{' '}
                          {
                            complaintCategories.find((c) => c.id === aiCategory)
                              ?.department
                          }
                        </p>
                        <div>
                          <span className="font-medium">
                            Generated Email Preview:
                          </span>
                          <pre className="mt-2 p-3 bg-white dark:bg-gray-800 rounded border text-xs font-mono max-h-32 overflow-y-auto whitespace-pre-wrap">
                            {generatedEmail}
                          </pre>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="anonymous"
                      checked={newComplaint.isAnonymous}
                      onChange={(e) =>
                        setNewComplaint({
                          ...newComplaint,
                          isAnonymous: e.target.checked,
                        })
                      }
                      className="w-4 h-4 text-purple-600 bg-gray-100 border-gray-300 rounded focus:ring-purple-500 dark:focus:ring-purple-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                    />
                    <label
                      htmlFor="anonymous"
                      className="ml-2 text-sm text-gray-700 dark:text-gray-300"
                    >
                      Submit complaint anonymously
                    </label>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row justify-end gap-4 mt-8">
                  <button
                    onClick={() => {
                      setShowCreateForm(false);
                      setNewComplaint({
                        title: '',
                        description: '',
                        isAnonymous: true,
                        location: '',
                      });
                      setAiCategory('');
                      setGeneratedEmail('');
                    }}
                    className="px-6 py-3 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSubmitComplaint}
                    disabled={!aiCategory || isAnalyzing}
                    className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                  >
                    <PaperAirplaneIcon className="w-5 h-5 mr-2" />
                    Submit Complaint
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {/* View Email Modal */}
        {viewEmailModalOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <motion.div
              className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <div className="p-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                  Generated Email Preview
                </h2>
                <div className="p-4 bg-gray-100 dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 mb-6">
                  <pre className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap font-mono">
                    {selectedEmail}
                  </pre>
                </div>
                <div className="flex justify-end gap-4">
                  <button
                    onClick={() => setViewEmailModalOpen(false)}
                    className="px-6 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition"
                  >
                    Close
                  </button>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(selectedEmail);
                      addNotification({
                        type: 'success',
                        title: 'Email Copied',
                        message: 'Generated email copied to clipboard',
                      });
                    }}
                    className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
                  >
                    Copy Email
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

export default Complaints;
