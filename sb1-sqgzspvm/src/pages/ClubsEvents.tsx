import React, {
  useState,
  useMemo,
  useEffect,
  useCallback,
  useRef,
  createContext,
  useContext,
} from 'react';
import { motion, AnimatePresence } from 'framer-motion';
// Note: Removed useNavigate as it's not used in this component's core logic
// import { useParams, useNavigate } from 'react-router-dom';
import {
  CalendarDaysIcon,
  MapPinIcon,
  UsersIcon,
  ClockIcon,
  CheckCircleIcon,
  PlusIcon,
  LinkIcon,
  StarIcon,
  TrophyIcon,
  BookOpenIcon, // From senior stories
  RocketLaunchIcon, // From senior stories
  LightBulbIcon, // From senior stories
  BriefcaseIcon, // From senior stories
  AcademicCapIcon, // From senior stories
  XMarkIcon, // For modals/notifications
  SparklesIcon, // For AI
  ArrowPathIcon, // For loading
  CheckCircleIcon as CheckCircleSolid, // For Notifications
  ExclamationTriangleIcon as ExclamationTriangleSolid, // For Notifications
  InformationCircleIcon as InformationCircleSolid, // For Notifications
} from '@heroicons/react/24/outline';
// Removed: import { useNotifications } from '../contexts/NotificationContext'; // Replaced with internal context

// --- Gemini API Key ---
// Leave as an empty string, Canvas will handle it.
const apiKey = 'AIzaSyAAY4zBwEchEe7N8pCVfOxjixwWrQq075U'; // Intentionally left blank

// --- Gemini API Helper ---
/**
 * Calls the Gemini API with exponential backoff.
 * @param {object} payload - The payload to send to the API.
 * @param {string} [model='gemini-2.5-flash-preview-09-2025'] - The model to use.
 * @param {number} [retries=3] - Number of retry attempts.
 * @returns {Promise<any>} - The JSON response from the API.
 */
const callGeminiApi = async (
  payload: object,
  model: string = 'gemini-2.5-flash-preview-09-2025',
  retries = 3
) => {
  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
  let attempt = 0;
  while (attempt < retries) {
    try {
      console.log(
        `Calling Gemini API (Attempt ${attempt + 1}):`,
        JSON.stringify(payload).substring(0, 100) + '...'
      );
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorBody = await response.text();
        console.error(
          `API Error ${response.status}: ${response.statusText}`,
          errorBody
        );
        if (response.status === 400)
          throw new Error(
            `API Error 400: Bad Request. Check payload. Details: ${errorBody}`
          );
        if (response.status === 401)
          throw new Error(`API Error 401: Unauthorized. Details: ${errorBody}`);
        if (response.status === 403)
          throw new Error(
            `API Error 403: Permission Denied. Check API key/model access. Details: ${errorBody}`
          );
        if (response.status === 404)
          throw new Error(
            `API Error 404: Not Found. Check model name '${model}'. Details: ${errorBody}`
          );
        throw new Error(`API Error ${response.status}: ${response.statusText}`);
      }
      const result = await response.json();
      console.log(
        'Gemini API Response:',
        JSON.stringify(result).substring(0, 100) + '...'
      );
      return result;
    } catch (error: any) {
      console.error(
        `Gemini API call failed (Attempt ${attempt + 1}/${retries}):`,
        error
      );
      attempt++;
      if (attempt >= retries) {
        console.error(
          `Gemini API call failed permanently after ${retries} attempts.`
        );
        throw error;
      }
      const delay = Math.pow(2, attempt) * 1000 + Math.random() * 1000;
      console.log(`Retrying in ${Math.round(delay / 1000)}s...`);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
  throw new Error('Gemini API call failed after multiple retries.');
};

// --- NEW: Global Helper Function ---
const getEventStatus = (event: { date: Date; endDate: Date }) => {
  const now = Date.now();
  const eventStart = event.date.getTime();
  const eventEnd = event.endDate.getTime();

  if (now < eventStart) {
    if (eventStart - now <= 24 * 60 * 60 * 1000) return 'starting-soon'; // Within 24 hours
    return 'upcoming';
  } else if (now >= eventStart && now <= eventEnd) {
    return 'ongoing';
  } else {
    return 'ended';
  }
};

// --- Notification System (Self-Contained) ---
interface Notification {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message: string;
}

interface NotificationContextType {
  addNotification: (notification: Omit<Notification, 'id'>) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(
  undefined
);

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    // Fallback in case context is not found (e.g., if provider is missing)
    console.error(
      'useNotifications must be used within a NotificationProvider'
    );
    return {
      addNotification: (notification: Omit<Notification, 'id'>) => {
        console.log(
          `[Notification Fallback] ${notification.title}: ${notification.message}`
        );
      },
    };
  }
  return context;
};

// This is a wrapper component that provides the notification context
const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const addNotification = (notification: Omit<Notification, 'id'>) => {
    const id = crypto.randomUUID();
    setNotifications((prev) => [...prev, { ...notification, id }]);
    setTimeout(() => {
      removeNotification(id);
    }, 5000);
  };

  const removeNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const contextValue = useMemo(() => ({ addNotification }), []);

  return (
    <NotificationContext.Provider value={contextValue}>
      {/* Toast Display Container */}
      <div className="fixed top-4 right-4 z-50 space-y-3">
        <AnimatePresence>
          {notifications.map((notification) => (
            <motion.div
              key={notification.id}
              layout
              initial={{ opacity: 0, y: -50, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 100, scale: 0.9 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="w-full max-w-sm bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden"
            >
              <div className="p-4 flex items-start">
                <div className="flex-shrink-0">
                  {notification.type === 'success' && (
                    <CheckCircleSolid className="w-6 h-6 text-green-500" />
                  )}
                  {notification.type === 'error' && (
                    <ExclamationTriangleSolid className="w-6 h-6 text-red-500" />
                  )}
                  {notification.type === 'info' && (
                    <InformationCircleSolid className="w-6 h-6 text-blue-500" />
                  )}
                </div>
                <div className="ml-3 w-0 flex-1 pt-0.5">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {notification.title}
                  </p>
                  <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                    {notification.message}
                  </p>
                </div>
                <div className="ml-4 flex-shrink-0 flex">
                  <button
                    onClick={() => removeNotification(notification.id)}
                    className="inline-flex rounded-md bg-white dark:bg-gray-800 text-gray-400 hover:text-gray-500 dark:hover:text-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
                  >
                    <span className="sr-only">Close</span>
                    <XMarkIcon className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      {/* Render the actual app content */}
      {children}
    </NotificationContext.Provider>
  );
};
// --- End Notification System ---

// --- Mock Data ---
// *** UPDATED MOCK DATA STRUCTURE ***
const mockClubs = [
  {
    id: '1',
    name: 'Crispr',
    logoUrl: '/Logo/1.jpg', // Updated path structure
    description:
      'CRISPR aims to reshape the cultural, technical, and interpersonal DNA of IIIT Nagpur by promoting innovation and collaboration.',
    members: 156,
    coordinator: {
      name: 'Kunal Mohapatra',
      contact: 'crispr@iiitn.ac.in',
      socialLinks: [
        {
          type: 'Instagram',
          url: 'https://www.instagram.com/crispr_iiitn',
          text: '@crispr_iiitn',
        },
        {
          type: 'LinkedIn',
          url: 'https://www.linkedin.com/company/crispr-iiit-nagpur',
          text: 'CRISPR IIIT Nagpur',
        },
      ],
    },
    achievements: [
      'Winner - Inter-College AI Hackathon 2024',
      'Published Crispr website enabling students to access resources more easily',
      'Organized 12 technical workshops',
    ],
    coverImage:
      'https://images.pexels.com/photos/3861972/pexels-photo-3861972.jpeg',
    category: 'Technical',
    established: 2022,
    isActive: true,
  },
  {
    id: '2',
    name: 'Dot Slash',
    logoUrl: '/Logo/2.jpg', // Updated path structure
    description:
      'Promoting competitive programming culture and helping students excel in coding competitions and placement preparations.',
    members: 243,
    coordinator: {
      name: 'Arjun Sharma',
      contact: 'dotslash@iiitn.ac.in',
      socialLinks: [
        {
          type: 'Instagram',
          url: 'https://www.instagram.com/thedotslashcommunity',
          text: '@thedotslashcommunity',
        },
      ],
    },
    achievements: [
      '50+ students placed in top tech companies',
      'Organized 20+ coding contests',
    ],
    coverImage:
      'https://images.pexels.com/photos/1181244/pexels-photo-1181244.jpeg',
    category: 'Technical',
    established: 2019,
    isActive: true,
  },
  {
    id: '3',
    name: 'Iotics',
    logoUrl: '/Logo/3.jpg', // Updated path structure
    description:
      'loTics is the loT and Robotics wing of IIITN, fostering innovation in smart systems and robotics.',
    members: 89,
    coordinator: {
      name: 'Aditya Gupta',
      contact: 'iotics@iiitn.ac.in',
      socialLinks: [
        {
          type: 'Instagram',
          url: 'https://www.instagram.com/iotics_iiitn',
          text: '@iotics_iiitn',
        },
        {
          type: 'LinkedIn',
          url: 'https://www.linkedin.com/company/iotics-club-iiitn',
          text: 'loTics Club IIITN',
        },
      ],
    },
    achievements: [
      'Built 15+ functional robots',
      'Collaborated with industry partners',
    ],
    coverImage:
      'https://images.pexels.com/photos/2085831/pexels-photo-2085831.jpeg',
    category: 'Technical',
    established: 2021,
    isActive: true,
  },
  {
    id: '4',
    name: 'Crescendo',
    logoUrl: '/Logo/4.jpg', // Updated path structure
    description:
      'Established in 2020, Crescendo is the vibrant and dynamic music club of IIIT Nagpur, symbolizing the rising rhythm of creativity and community. ',
    members: 198,
    coordinator: {
      name: 'Prathamesh Kale',
      contact: 'crescendo@iiitn.ac.in ',
      socialLinks: [
        {
          type: 'Instagram',
          url: 'https://www.instagram.com/crescendo_iiitn',
          text: '@crescendo_iiitn',
        },
        {
          type: 'LinkedIn',
          url: 'https://www.linkedin.com/company/crescendo-iiitn',
          text: 'Crescendo IIITN',
        },
      ],
    },
    achievements: [
      'Organized successful Cultural Fest 2025',
      '25+ performances annually',
    ],
    coverImage:
      'https://images.pexels.com/photos/1190297/pexels-photo-1190297.jpeg',
    category: 'Cultural',
    established: 2020,
    isActive: true,
  },
  {
    id: '7', // Note: ID is 7, using Logo/7.jpg
    name: 'D-Taraxia',
    logoUrl: '/Logo/7.jpg', // Updated path structure
    description:
      'D-TARAXIA is the dance wing of IIITN, celebrating culture and creativity through expressive movement and rhythm.',
    members: 100,
    coordinator: {
      name: 'Varshith Yakkala',
      contact: 'dtaraxia@iiitn.ac.in',
      socialLinks: [
        {
          type: 'Instagram',
          url: 'https://www.instagram.com/d.taraxia_iiitn',
          text: '@d.taraxia_iiitn',
        },
      ],
    },
    achievements: [
      'Organized successful Cultural Fest 2025',
      '25+ performances annually',
    ],
    coverImage:
      'https://shotkit.com/wp-content/uploads/2023/08/silhouettes-saeid-anvar.jpeg',
    category: 'Cultural',
    established: 2022,
    isActive: true,
  },
  {
    id: '5',
    name: 'Eklavya',
    logoUrl: '/Logo/5.jpg', // Updated path structure
    description:
      'Eklavya is the sports wing under Kshitij, the annual sports fest of IIITN, celebrating athleticism, competition, and teamwork.',
    members: 100,
    coordinator: {
      name: 'Ayush Rajput & Krish Gupta',
      contact: 'kshitij@iiitn.ac.in',
      socialLinks: [
        {
          type: 'Instagram',
          url: 'https://www.instagram.com/kshitij.iiitn',
          text: '@kshitij.iiitn',
        },
      ],
    },
    achievements: [],
    coverImage:
      'https://cdn.media.amplience.net/i/canon/canon-pro-tom-jenkins-sports-tips-1-1140?w=1140&qlt=70&fmt=jpg&fmt.options=interlaced&bg=rgb(255,255,255).jpeg',
    category: 'Sports',
    established: 2022,
    isActive: true,
  },
  {
    id: '6',
    name: 'MEDIA CELL',
    logoUrl: '/Logo/6.jpg', // Updated path structure
    description:
      ' At its core, Avalok is the creative lens of SAC, capturing and amplifying the spirit of our college through media. Unlike other clubs that focus only on their own niche, Avalok takes the broader responsibility of capturing, curating, and amplifying every voice and every story through the power of media.',
    members: 20,
    coordinator: {
      name: 'Debapallab Das',
      contact: 'NA',
      socialLinks: [],
    },
    achievements: [],
    coverImage:
      'https://images.pexels.com/photos/1190297/pexels-photo-1190297.jpeg',
    category: 'Media',
    established: 2025,
    isActive: true,
  },
  {
    id: '8',
    name: 'Elevate',
    logoUrl: '/Logo/8.jpg', // Updated path structure
    description:
      'Elevate is a peer-to-peer (P2P) skill development club dedicated to empowering students to enhance their skills and knowledge in various domains Like WEB DEV, APP DEV, WEB3, OPEN SOURCE and AIML ',
    members: 50,
    coordinator: {
      name: 'Ayush Kathal',
      contact: 'elevate@iiitn.ac.in',
      socialLinks: [
        {
          type: 'Instagram',
          url: 'https://www.instagram.com/elevate.iiitn',
          text: '@elevate.iiitn',
        },
      ],
    },
    achievements: [],
    coverImage: 'https://interexy.com/wp-content/uploads/2022/09/700-1.png',
    category: 'Technical',
    established: 2020,
    isActive: true,
  },
  {
    id: '9',
    name: 'Strokes',
    logoUrl: '/Logo/9.jpg', // Updated path structure
    description:
      'Whether you are a seasoned designer or a beginner, Strokes provides a collaborative space to explore and master design principles, UI/UX, and creative expression.',
    members: 50,
    coordinator: {
      name: 'Digvijay Pande',
      contact: 'strokes@iiitn.ac.in',
      socialLinks: [
        {
          type: 'Instagram',
          url: 'https://www.instagram.com/strokes.iiitn',
          text: '@strokes.iiitn',
        },
      ],
    },
    achievements: [],
    coverImage:
      'https://c9staff.com/wp-content/uploads/2024/06/appleabulag_Illustrate_a_close-up_scene_of_a_UIUX_designers_han_30e2da6f-6d9c-4249-9849-5c7d8e93cd83-1024x574.png',
    category: 'Technical',
    established: 2021,
    isActive: true,
  },
  {
    id: '10',
    name: 'Dimensions',
    logoUrl: '/Logo/10.jpg', // Updated path structure
    description:
      "The Dimension club's creation stemmed from a resolute dedication to facilitating students' exploration of the dynamic realms of AR, VR, XR, MR, game development, VFX, and virtual ",
    members: 50,
    coordinator: {
      name: 'Romit Raj Bind',
      contact: 'dimensions@iiitn.ac.in',
      socialLinks: [
        {
          type: 'Instagram',
          url: 'https://www.instagram.com/dimensions.iiitn',
          text: '@dimensions.iiitn',
        },
      ],
    },
    achievements: [],
    coverImage:
      'https://www.kidsmentalhealth.ca/wp-content/uploads/2025/03/child-digital-safety-ai-xr-810x500.jpeg',
    category: 'Technical',
    established: 2019,
    isActive: true,
  },
  {
    id: '11',
    name: 'Probe',
    logoUrl: '/Logo/11.jpg', // Updated path structure
    description:
      ' Probe, the official Photography, Videography, and Media club of IIIT Nagpur, is a hub of creativity and storytelling.',
    members: 50,
    coordinator: {
      name: ' Manu Shrivastava',
      contact: 'probe@iiitn.ac.in',
      socialLinks: [
        {
          type: 'Instagram',
          url: 'https://www.instagram.com/probe.iiitn',
          text: '@probe.iiitn',
        },
      ],
    },
    achievements: [],
    coverImage:
      'https://ipt.images.tshiftcdn.com/202715/x/0/the-top-cameras-for-landscape-photography-in-2020-3.jpg?auto=compress%2Cformat&ch=Width%2CDPR&dpr=1&ixlib=php-3.3.0&w=883.jpeg',
    category: 'Cultural',
    established: 2021,
    isActive: true,
  },
  {
    id: '12',
    name: 'Orator',
    logoUrl: '/Logo/12.jpg', // Updated path structure
    description:
      ' The Orator believes in the transformative power of words. The club is founded on the principle that effective communication is not just a skill but a tool for leadership, collaboration, and positive change ',
    members: 50,
    coordinator: {
      name: 'Tanuj Game',
      contact: 'orator@iiitn.ac.in',
      socialLinks: [
        {
          type: 'Instagram',
          url: 'https://www.instagram.com/orator.iiitn',
          text: '@orator.iiitn',
        },
      ],
    },
    achievements: [],
    coverImage:
      'https://static.vecteezy.com/system/resources/thumbnails/071/161/963/small/a-suited-man-addresses-a-large-crowd-outdoors-under-a-sunny-sky-with-a-microphone-free-photo.jpg',
    category: 'Cultural',
    established: 2021,
    isActive: true,
  },
  {
    id: '13',
    name: 'Estoria',
    logoUrl: '/Logo/13.jpg', // Updated path structure
    description:
      'Our Tagline “The Dynamics of Stages and Screens” reflects our fluidity between the expressions of screen and actions of the Stage. We proudly state, “पद, पर्दे और पात्र के परिवेश में आपका स्वागत है।',
    members: 50,
    coordinator: {
      name: 'Mayank Merchandani',
      contact: 'estoria@iiitn.ac.in',
      socialLinks: [
        {
          type: 'Instagram',
          url: 'https://www.instagram.com/estoria.iiitn',
          text: '@estoria.iiitn',
        },
      ],
    },
    achievements: [],
    coverImage:
      'https://2.bp.blogspot.com/-Hl0VCsReNvg/TrSu7yiVybI/AAAAAAAAB2I/GxRkXVnXW1M/s1600/THE+FANTASTICS+-+SET+DESIGN+-LANCE+CARDINAL+1.jpg',
    category: 'Cultural',
    established: 2022,
    isActive: true,
  },
];

// Mock data for events
const mockEvents = [
  {
    id: '1',
    title: 'Tech Talk: Future of AI in Healthcare',
    description:
      'Join us for an insightful discussion on how artificial intelligence is revolutionizing healthcare with real-world case studies and future predictions.',
    club: mockClubs[0],
    date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    endDate: new Date(
      Date.now() + 2 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000
    ),
    location: 'Main Auditorium',
    maxAttendees: 200,
    currentAttendees: 156,
    isRegistrationOpen: true,
    registrationDeadline: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
    speaker: 'Dr. Ankit Gupta - Senior AI Researcher, Google',
    type: 'Workshop',
    isRegistered: false,
  },
  {
    id: '2',
    title: 'Hackathon 2025 - Registration Deadline',
    description:
      'Last day to register for the biggest hackathon of the year. Form your teams and get ready to build innovative solutions!',
    club: mockClubs[1],
    date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    endDate: new Date(
      Date.now() + 3 * 24 * 60 * 60 * 1000 + 6 * 60 * 60 * 1000
    ),
    location: 'Online Registration',
    maxAttendees: 300,
    currentAttendees: 267,
    isRegistrationOpen: true,
    registrationDeadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    speaker: null,
    type: 'Competition',
    isRegistered: true,
  },
  {
    id: '3',
    title: 'Robotics Workshop: Build Your First Robot',
    description:
      'Hands-on workshop for beginners to learn the basics of robotics and build a simple line-following robot.',
    club: mockClubs[2],
    date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    endDate: new Date(
      Date.now() + 5 * 24 * 60 * 60 * 1000 + 4 * 60 * 60 * 1000
    ),
    location: 'Robotics Lab, Academic Block',
    maxAttendees: 50,
    currentAttendees: 23,
    isRegistrationOpen: true,
    registrationDeadline: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
    speaker: 'Robotics Club Team',
    type: 'Workshop',
    isRegistered: false,
  },
  {
    id: '4',
    title: 'Cultural Night 2025',
    description:
      'An evening filled with music, dance, and cultural performances by talented students from different states and countries.',
    club: mockClubs[3],
    date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    endDate: new Date(
      Date.now() + 7 * 24 * 60 * 60 * 1000 + 3 * 60 * 60 * 1000
    ),
    location: 'Open Air Theatre',
    maxAttendees: 500,
    currentAttendees: 423,
    isRegistrationOpen: true,
    registrationDeadline: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000),
    speaker: null,
    type: 'Cultural',
    isRegistered: false,
  },
  {
    id: '5',
    title: 'Coding Contest - Weekly Challenge #15',
    description:
      'Weekly competitive programming contest with exciting prizes for top performers. Practice for ICPC and placement interviews.',
    club: mockClubs[1],
    date: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
    endDate: new Date(
      Date.now() + 1 * 24 * 60 * 60 * 1000 + 3 * 60 * 60 * 1000
    ),
    location: 'Online Platform',
    maxAttendees: 150,
    currentAttendees: 89,
    isRegistrationOpen: true,
    registrationDeadline: new Date(
      Date.now() + 1 * 24 * 60 * 60 * 1000 - 60 * 60 * 1000
    ),
    speaker: null,
    type: 'Competition',
    isRegistered: true,
  },
];

// --- NEW: AI Club Finder Component ---
const AiClubFinder: React.FC<{ clubs: typeof mockClubs }> = ({ clubs }) => {
  const [interests, setInterests] = useState('');
  const [recommendation, setRecommendation] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFindClub = async () => {
    if (!interests.trim()) {
      setError('Please enter your interests.');
      return;
    }
    setIsLoading(true);
    setError('');
    setRecommendation('');

    const clubList = clubs
      .map((c) => `Club: ${c.name}, Description: ${c.description}`)
      .join('\n');
    const prompt = `I am a student interested in: "${interests}".
Based on my interests, which of these college clubs would be the best fit for me?
Here is the list of clubs and their descriptions:
${clubList}

Please recommend the top 1 or 2 clubs for me and provide a 1-sentence reason for each recommendation.`;

    const payload = {
      contents: [{ parts: [{ text: prompt }] }],
      // generationConfig: { maxOutputTokens: 200 } // <-- REMOVED
    };

    try {
      const result = await callGeminiApi(payload);

      // *** MODIFIED: More robust error checking ***
      const candidate = result?.candidates?.[0];
      const text = candidate?.content?.parts?.[0]?.text;
      const finishReason = candidate?.finishReason;

      if (text) {
        setRecommendation(text.replace(/\n/g, '<br />'));
      } else {
        // If no text, check why
        if (
          finishReason &&
          finishReason !== 'STOP' &&
          finishReason !== 'MAX_TOKENS'
        ) {
          console.warn(
            'AI Club Finder finished unexpectedly:',
            finishReason,
            candidate?.safetyRatings
          );
          if (finishReason === 'SAFETY') {
            throw new Error('Content blocked due to safety settings.');
          } else if (finishReason === 'RECITATION') {
            throw new Error('Response blocked due to recitation violation.');
          } else {
            throw new Error(`Generation stopped: ${finishReason}`);
          }
        } else {
          // Finish reason was STOP or MAX_TOKENS, or null, but still no text.
          console.error(
            'AI Club Finder response missing text content:',
            result
          );
          throw new Error(
            'No recommendations returned from AI (empty response).'
          );
        }
      }
      // *** END MODIFICATION ***
    } catch (e: any) {
      console.error('AI Club Finder Error:', e);
      setError(`Failed to get recommendation: ${e.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
    >
      <div className="flex items-center mb-4">
        <SparklesIcon className="w-6 h-6 text-purple-600 mr-2" />
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
          AI Club Finder
        </h2>
      </div>
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
        Not sure which club to join? Describe your interests, and let AI find
        the perfect match for you!
      </p>

      <div className="space-y-4">
        <div>
          <label
            htmlFor="interests"
            className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
          >
            My Interests
          </label>
          <input
            type="text"
            id="interests"
            value={interests}
            onChange={(e) => setInterests(e.target.value)}
            placeholder="e.g., 'coding competitions and AI'"
            className="w-full rounded-lg border-gray-300 bg-gray-50 p-2.5 text-gray-900 shadow-sm focus:border-purple-500 focus:ring-purple-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
          />
        </div>

        <button
          onClick={handleFindClub}
          disabled={isLoading}
          className="w-full flex items-center justify-center px-5 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition font-medium text-sm shadow-sm disabled:opacity-50"
        >
          {isLoading ? (
            <ArrowPathIcon className="w-5 h-5 animate-spin" />
          ) : (
            <>
              <SparklesIcon className="w-5 h-5 mr-2" />
              Find My Club
            </>
          )}
        </button>

        {error && <p className="text-sm text-red-500">{error}</p>}

        {recommendation && (
          <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
            <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
              AI Recommendation:
            </h4>
            <div
              className="prose prose-sm dark:prose-invert max-w-none"
              dangerouslySetInnerHTML={{ __html: recommendation }}
            />
          </div>
        )}
      </div>
    </motion.div>
  );
};

// --- NEW: AI Event Recommender Component ---
const AiEventRecommender: React.FC<{ events: typeof mockEvents }> = ({
  events,
}) => {
  const [recommendation, setRecommendation] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const registeredEvents = useMemo(
    () => events.filter((e) => e.isRegistered),
    [events]
  );
  const upcomingEvents = useMemo(
    () =>
      events.filter((e) => !e.isRegistered && getEventStatus(e) !== 'ended'),
    [events]
  );

  const handleGenerateRecs = async () => {
    setIsLoading(true);
    setError('');
    setRecommendation('');

    if (upcomingEvents.length === 0) {
      setError('No new upcoming events to recommend.');
      setIsLoading(false);
      return;
    }
    if (registeredEvents.length === 0) {
      setRecommendation(
        "You haven't registered for any events yet. Check out the list below!"
      );
      setIsLoading(false);
      return;
    }

    const registeredList = registeredEvents
      .map((e) => `"${e.title}" (Type: ${e.type})`)
      .join(', ');
    const upcomingList = upcomingEvents
      .map(
        (e) =>
          `(ID: ${e.id}) "${e.title}" (Type: ${e.type}, Club: ${e.club.name})`
      )
      .join('\n');

    const prompt = `I am a student. I am already registered for these events: [${registeredList}].
    Based on my existing registrations, which 1 or 2 events from the following "Upcoming Events" list would you recommend I also attend?
    
    Upcoming Events:
    ${upcomingList}
    
    Please respond with just the name of the recommended event(s) and a 1-sentence reason why.`;

    const payload = {
      contents: [{ parts: [{ text: prompt }] }],
      // generationConfig: { maxOutputTokens: 200 } // <-- REMOVED
    };

    try {
      const result = await callGeminiApi(payload);

      // *** MODIFIED: More robust error checking ***
      const candidate = result?.candidates?.[0];
      const text = candidate?.content?.parts?.[0]?.text;
      const finishReason = candidate?.finishReason;

      if (text) {
        setRecommendation(text.replace(/\n/g, '<br />'));
      } else {
        // If no text, check why
        if (
          finishReason &&
          finishReason !== 'STOP' &&
          finishReason !== 'MAX_TOKENS'
        ) {
          console.warn(
            'AI Event Reco finished unexpectedly:',
            finishReason,
            candidate?.safetyRatings
          );
          if (finishReason === 'SAFETY') {
            throw new Error('Content blocked due to safety settings.');
          } else if (finishReason === 'RECITATION') {
            throw new Error('Response blocked due to recitation violation.');
          } else {
            throw new Error(`Generation stopped: ${finishReason}`);
          }
        } else {
          console.error('AI Event Reco response missing text content:', result);
          throw new Error(
            'No recommendations returned from AI (empty response).'
          );
        }
      }
      // *** END MODIFICATION ***
    } catch (e: any) {
      console.error('AI Event Reco Error:', e);
      setError(`Failed to get recommendations: ${e.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
    >
      <div className="flex items-center mb-4">
        <SparklesIcon className="w-6 h-6 text-purple-600 mr-2" />
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
          AI Event Recommendations
        </h2>
      </div>
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
        Based on your registered events, here's what else you might like.
      </p>

      {isLoading ? (
        <div className="flex justify-center items-center h-20">
          <ArrowPathIcon className="w-6 h-6 text-purple-500 animate-spin" />
        </div>
      ) : error ? (
        <p className="text-sm text-red-500">{error}</p>
      ) : recommendation ? (
        <div
          className="prose prose-sm dark:prose-invert max-w-none"
          dangerouslySetInnerHTML={{ __html: recommendation }}
        />
      ) : (
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Click the button to get your personalized event suggestions.
        </p>
      )}

      <button
        onClick={handleGenerateRecs}
        disabled={isLoading}
        className="w-full flex items-center justify-center mt-4 px-5 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition font-medium text-sm shadow-sm disabled:opacity-50"
      >
        {isLoading
          ? 'Generating...'
          : recommendation
          ? 'Regenerate'
          : 'Get Recommendations'}
      </button>
    </motion.div>
  );
};

// --- Main Clubs & Events Component ---
const ClubsEvents = () => {
  const { addNotification } = useNotifications();
  const [activeTab, setActiveTab] = useState<'clubs' | 'events'>('clubs');
  const [events, setEvents] = useState(mockEvents);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [joinedClubIds, setJoinedClubIds] = useState(new Set<string>()); // <-- NEW State

  const categories = ['All', 'Technical', 'Cultural', 'Sports', 'Media'];
  const eventTypes = ['All', 'Workshop', 'Competition', 'Cultural', 'Seminar'];

  const handleRegister = (eventId: string) => {
    setEvents((prevEvents) =>
      prevEvents.map((event) =>
        event.id === eventId
          ? {
              ...event,
              isRegistered: true,
              currentAttendees: event.currentAttendees + 1,
            }
          : event
      )
    );

    const event = events.find((e) => e.id === eventId);
    addNotification({
      type: 'success',
      title: 'Registration Successful',
      message: `You've successfully registered for "${event?.title}"`,
    });
  };

  // --- NEW: Handle Join Club ---
  const handleJoinClub = (clubId: string, clubName: string) => {
    setJoinedClubIds((prev) => new Set(prev).add(clubId));
    addNotification({
      type: 'success',
      title: 'Interest Registered',
      message: `We'll contact you about joining ${clubName}`,
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
            Clubs & Events
          </h1>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Discover active clubs, join exciting events, and be part of the
            vibrant IIIT Nagpur community. Stay updated with upcoming workshops,
            competitions, and cultural programs.
          </p>
        </motion.div>

        {/* Tabs */}
        <motion.div
          className="flex justify-center mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="bg-white dark:bg-gray-800 p-1 rounded-xl border border-gray-200 dark:border-gray-700">
            <button
              onClick={() => setActiveTab('events')}
              className={`px-6 py-3 rounded-lg font-medium transition ${
                activeTab === 'events'
                  ? 'bg-purple-600 text-white'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              Upcoming Events
            </button>
            <button
              onClick={() => setActiveTab('clubs')}
              className={`px-6 py-3 rounded-lg font-medium transition ${
                activeTab === 'clubs'
                  ? 'bg-purple-600 text-white'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              Active Clubs
            </button>
          </div>
        </motion.div>

        {/* Events Tab */}
        {activeTab === 'events' && (
          <div className="space-y-6">
            {/* Quick Stats */}
            <motion.div
              className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-8"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
                <CalendarDaysIcon className="w-8 h-8 text-purple-600 mb-2" />
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {events.length}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Total Events
                </p>
              </div>

              <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
                <ClockIcon className="w-8 h-8 text-blue-600 mb-2" />
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {
                    events.filter((e) => getEventStatus(e) === 'starting-soon')
                      .length
                  }
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Starting Soon
                </p>
              </div>

              <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
                <CheckCircleIcon className="w-8 h-8 text-green-600 mb-2" />
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {events.filter((e) => e.isRegistered).length}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Registered
                </p>
              </div>

              <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
                <UsersIcon className="w-8 h-8 text-orange-600 mb-2" />
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {events.reduce((sum, e) => sum + e.currentAttendees, 0)}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Total Attendees
                </p>
              </div>
            </motion.div>

            {/* NEW: AI Event Recommender */}
            <AiEventRecommender events={events} />

            {/* Events List */}
            <div className="space-y-4">
              {events
                .sort((a, b) => a.date.getTime() - b.date.getTime())
                .map((event, index) => {
                  const status = getEventStatus(event);
                  const isDeadlineSoon =
                    event.registrationDeadline &&
                    event.registrationDeadline.getTime() - Date.now() <=
                      24 * 60 * 60 * 1000;

                  return (
                    <motion.div
                      key={event.id}
                      className={`bg-white dark:bg-gray-800 rounded-xl shadow-sm border transition-all hover:shadow-md ${
                        status === 'starting-soon'
                          ? 'border-purple-300 dark:border-purple-700 ring-1 ring-purple-200 dark:ring-purple-800'
                          : 'border-gray-200 dark:border-gray-700'
                      }`}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 + index * 0.1 }}
                    >
                      <div className="p-6">
                        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                          {/* Event Info */}
                          <div className="flex-1">
                            <div className="flex flex-wrap items-center gap-2 mb-3">
                              <span
                                className={`px-3 py-1 text-xs font-medium rounded-full ${
                                  event.type === 'Workshop'
                                    ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                                    : event.type === 'Competition'
                                    ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                                    : event.type === 'Cultural'
                                    ? 'bg-pink-100 dark:bg-pink-900/30 text-pink-700 dark:text-pink-300'
                                    : 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300'
                                }`}
                              >
                                {event.type}
                              </span>

                              {status === 'starting-soon' && (
                                <span className="px-3 py-1 text-xs font-medium bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 rounded-full">
                                  Starting Soon
                                </span>
                              )}

                              {event.isRegistered && (
                                <span className="px-3 py-1 text-xs font-medium bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-full flex items-center">
                                  <CheckCircleSolid className="w-3 h-3 mr-1" />
                                  Registered
                                </span>
                              )}
                            </div>

                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                              {event.title}
                            </h3>

                            <p className="text-gray-600 dark:text-gray-400 mb-4">
                              {event.description}
                            </p>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-gray-600 dark:text-gray-400">
                              <div className="flex items-center">
                                <CalendarDaysIcon className="w-4 h-4 mr-2" />
                                <div>
                                  <p className="font-medium">
                                    {formatDate(event.date)}
                                  </p>
                                  <p className="text-xs">
                                    {formatTime(event.date)} -{' '}
                                    {formatTime(event.endDate)}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center">
                                <MapPinIcon className="w-4 h-4 mr-2" />
                                {event.location}
                              </div>

                              <div className="flex items-center">
                                <UsersIcon className="w-4 h-4 mr-2" />
                                {event.currentAttendees}/{event.maxAttendees}{' '}
                                attending
                              </div>

                              <div className="flex items-center">
                                <span
                                  className="w-3 h-3 rounded-full mr-2"
                                  style={{
                                    backgroundColor:
                                      event.club.category === 'Technical'
                                        ? '#3B82F6' // Blue
                                        : event.club.category === 'Cultural'
                                        ? '#EC4899' // Pink
                                        : event.club.category === 'Sports'
                                        ? '#F97316' // Orange
                                        : '#6B7280', // Gray for Media
                                  }}
                                ></span>
                                {event.club.name}
                              </div>
                            </div>

                            {event.speaker && (
                              <div className="mt-3 text-sm">
                                <span className="text-gray-500 dark:text-gray-400">
                                  Speaker:{' '}
                                </span>
                                <span className="text-gray-900 dark:text-white font-medium">
                                  {event.speaker}
                                </span>
                              </div>
                            )}

                            {isDeadlineSoon && event.registrationDeadline && (
                              <div className="mt-3 text-sm text-orange-600 dark:text-orange-400">
                                ⚠️ Registration deadline:{' '}
                                {formatDate(event.registrationDeadline)} at{' '}
                                {formatTime(event.registrationDeadline)}
                              </div>
                            )}
                          </div>

                          {/* Action Buttons */}
                          <div className="flex flex-col sm:flex-row lg:flex-col gap-3">
                            {event.isRegistered ? (
                              <button
                                disabled
                                className="px-6 py-3 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-lg font-medium cursor-not-allowed flex items-center justify-center"
                              >
                                <CheckCircleSolid className="w-5 h-5 mr-2" />
                                Registered
                              </button>
                            ) : event.isRegistrationOpen ? (
                              <button
                                onClick={() => handleRegister(event.id)}
                                disabled={
                                  event.currentAttendees >= event.maxAttendees
                                }
                                className={`px-6 py-3 rounded-lg font-medium transition flex items-center justify-center ${
                                  event.currentAttendees >= event.maxAttendees
                                    ? 'bg-gray-100 dark:bg-gray-700 text-gray-500 cursor-not-allowed'
                                    : 'bg-purple-600 text-white hover:bg-purple-700'
                                }`}
                              >
                                <PlusIcon className="w-5 h-5 mr-2" />
                                {event.currentAttendees >= event.maxAttendees
                                  ? 'Event Full'
                                  : 'Register'}
                              </button>
                            ) : (
                              <button
                                disabled
                                className="px-6 py-3 bg-gray-100 dark:bg-gray-700 text-gray-500 rounded-lg font-medium cursor-not-allowed"
                              >
                                Registration Closed
                              </button>
                            )}

                            <a
                              href={`mailto:${event.club.coordinator.contact}?subject=Inquiry about ${event.title}`}
                              className="px-6 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition font-medium flex items-center justify-center"
                            >
                              <LinkIcon className="w-5 h-5 mr-2" />
                              Contact
                            </a>
                          </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="mt-4">
                          <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-1">
                            <span>Registration Progress</span>
                            <span>
                              {Math.round(
                                (event.currentAttendees / event.maxAttendees) *
                                  100
                              )}
                              %
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full transition-all duration-300 ${
                                event.currentAttendees / event.maxAttendees >
                                0.8
                                  ? 'bg-orange-500'
                                  : event.currentAttendees /
                                      event.maxAttendees >
                                    0.6
                                  ? 'bg-yellow-500'
                                  : 'bg-green-500'
                              }`}
                              style={{
                                width: `${Math.min(
                                  (event.currentAttendees /
                                    event.maxAttendees) *
                                    100,
                                  100
                                )}%`,
                              }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
            </div>
          </div>
        )}

        {/* Clubs Tab */}
        {activeTab === 'clubs' && (
          <div className="space-y-6">
            {/* Category Filter */}
            <motion.div
              className="flex flex-wrap justify-center gap-2 mb-8"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-lg font-medium transition ${
                    selectedCategory === category
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                  }`}
                >
                  {category}
                </button>
              ))}
            </motion.div>

            {/* NEW: AI Club Finder */}
            <AiClubFinder clubs={mockClubs} />

            {/* Clubs Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {mockClubs
                .filter(
                  (club) =>
                    selectedCategory === 'All' ||
                    club.category === selectedCategory
                )
                .map((club, index) => (
                  <motion.div
                    key={club.id}
                    className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-md transition-shadow"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 + index * 0.1 }}
                  >
                    {/* Cover Image */}
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={club.coverImage}
                        onError={(e) =>
                          (e.currentTarget.src =
                            'https://placehold.co/600x400/334155/EBF4FF?text=Club+Photo')
                        }
                        alt={club.name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-4 left-4">
                        <span
                          className={`px-3 py-1 text-xs font-medium rounded-full ${
                            club.category === 'Technical'
                              ? 'bg-blue-100 text-blue-700'
                              : club.category === 'Cultural'
                              ? 'bg-pink-100 text-pink-700'
                              : club.category === 'Sports'
                              ? 'bg-orange-100 text-orange-700'
                              : 'bg-gray-100 text-gray-700' // Media
                          }`}
                        >
                          {club.category}
                        </span>
                      </div>
                      <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full">
                        <div className="flex items-center text-sm font-medium">
                          <div className="w-2 h-2 bg-green-500 rounded-full mr-1"></div>
                          Active
                        </div>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        {/* --- Logo is used here --- */}
                        <div className="flex items-center">
                          <img
                            src={club.logoUrl} // Uses the updated logoUrl
                            alt={`${club.name} logo`}
                            className="w-10 h-10 rounded-full border border-gray-300 dark:border-gray-600 mr-3 object-cover bg-gray-200"
                            onError={(e) => {
                              // Fallback placeholder - Corrected: Removed TypeScript syntax
                              e.currentTarget.src = `https://placehold.co/40x40/E0E7FF/4F46E5?text=${club.name.substring(
                                0,
                                1
                              )}`;
                            }}
                          />
                          <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                            {club.name}
                          </h3>
                        </div>
                        {/* --- END MODIFICATION --- */}
                      </div>
                      {/* --- Start of the "rest of the content" --- */}
                      <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mb-3">
                        <UsersIcon className="w-4 h-4 mr-1" />
                        {club.members} members
                        <span className="mx-2">•</span>
                        Est. {club.established}
                      </div>

                      <p className="text-gray-600 dark:text-gray-400 mb-4 leading-relaxed">
                        {club.description}
                      </p>

                      {/* Achievements */}
                      <div className="mb-4">
                        <h4 className="font-semibold text-gray-900 dark:text-white mb-2 flex items-center">
                          <TrophyIcon className="w-4 h-4 mr-1" />
                          Key Achievements
                        </h4>
                        <ul className="space-y-1">
                          {club.achievements.length > 0 ? (
                            club.achievements
                              .slice(0, 2)
                              .map((achievement, idx) => (
                                <li
                                  key={idx}
                                  className="text-sm text-gray-600 dark:text-gray-400 flex items-start"
                                >
                                  <StarIcon className="w-3 h-3 mr-2 mt-1 text-yellow-500 flex-shrink-0" />
                                  {achievement}
                                </li>
                              ))
                          ) : (
                            <li className="text-sm text-gray-500 dark:text-gray-400 italic">
                              No achievements listed yet.
                            </li>
                          )}
                          {club.achievements.length > 2 && (
                            <li className="text-sm text-purple-600 dark:text-purple-400">
                              +{club.achievements.length - 2} more achievements
                            </li>
                          )}
                        </ul>
                      </div>

                      {/* Coordinator Info */}
                      <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                        <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                          Coordinator
                        </h4>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          <p className="font-medium text-gray-900 dark:text-white">
                            {club.coordinator.name}
                          </p>
                          <div className="flex flex-col sm:flex-row sm:items-center sm:flex-wrap gap-x-2 gap-y-1 mt-1">
                            <a
                              href={`mailto:${club.coordinator.contact}`}
                              className="text-purple-600 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-300 transition"
                            >
                              {club.coordinator.contact}
                            </a>
                            {/* --- UPDATED: Clickable Social Links --- */}
                            {club.coordinator.socialLinks &&
                              club.coordinator.socialLinks.map(
                                (link, index) => (
                                  <React.Fragment key={index}>
                                    <span className="hidden sm:inline">•</span>
                                    <a
                                      href={link.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-purple-600 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-300 transition"
                                    >
                                      {link.text}
                                    </a>
                                  </React.Fragment>
                                )
                              )}
                            {/* --- End Update --- */}
                          </div>
                        </div>
                      </div>

                      {/* Join Button */}
                      <button
                        onClick={() => handleJoinClub(club.id, club.name)}
                        disabled={joinedClubIds.has(club.id)}
                        className="w-full mt-4 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed disabled:from-gray-500 disabled:to-gray-400"
                      >
                        {joinedClubIds.has(club.id)
                          ? 'Request Sent'
                          : 'Join Club'}
                      </button>
                    </div>
                  </motion.div>
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// --- Main App Wrapper ---
// This is the component you should export and use in your app.
// It wraps ClubsEvents in the NotificationProvider.
const AppWrapper = () => {
  return (
    <NotificationProvider>
      <ClubsEvents />
    </NotificationProvider>
  );
};

export default AppWrapper;
