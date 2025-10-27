import React, {
  useState,
  useMemo,
  useEffect,
  useCallback,
  useRef,
  createContext, // Added for Notifications
  useContext, // Added for Notifications
} from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  UserPlusIcon,
  SparklesIcon,
  FunnelIcon,
  MagnifyingGlassIcon,
  HeartIcon,
  ChatBubbleLeftIcon,
  AdjustmentsHorizontalIcon,
  XCircleIcon,
  ArrowPathIcon,
  ExclamationCircleIcon,
  PaperAirplaneIcon,
  ArrowLeftIcon,
  PhoneIcon,
  VideoCameraIcon,
  PhoneXMarkIcon, // Icon for ending call
  MicrophoneIcon, // Icon for mute
  VideoCameraSlashIcon, // Icon for video off
  CheckCircleIcon as CheckCircleSolid, // For Notifications
  ExclamationTriangleIcon as ExclamationTriangleSolid, // For Notifications
  InformationCircleIcon as InformationCircleSolid, // For Notifications
  XMarkIcon as XMarkIconSolid, // For Notifications
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartIconSolid } from '@heroicons/react/24/solid';
// Removed Papa import, will load from CDN

// --- Embedded CSV Data ---
// <<< UPDATED with data from loki.csv >>>
const csvDataString = `name,ph no,clg email
KUNAL MISRA ,8201589745,bt25eci001@iiitn.ac.in
PRATHAM CHOUDHARY,9445120875,bt25eci002@iiitn.ac.in
SHREYANSH JAIN,7533690184,bt25eci003@iiitn.ac.in
VAIBHAV SRIVASTAVA,8996247501,bt25eci004@iiitn.ac.in
PRANAV DHAMANE,9120785633,bt25eci005@iiitn.ac.in
RUGVED VINOD SADAFALE,8655013924,bt25eci006@iiitn.ac.in
AYUSH SHUKLA,7802369415,bt25eci007@iiitn.ac.in
ANIMESH SHRIVASTAV,9630147852,bt25eci008@iiitn.ac.in
BHAVYA GARG,8475201369,bt25eci009@iiitn.ac.in
HARSHIT SONI,9336874012,bt25eci010@iiitn.ac.in
HARSHIT JAKHETIA,7985102463,bt25eci011@iiitn.ac.in
DHARAVATH VAMSHI KRISHNA,9012358746,bt25eci012@iiitn.ac.in
GADHE SARTHAK GOVINDRAO,8114753209,bt25eci013@iiitn.ac.in
GATLA NIKHIL,9220874513,bt25eci014@iiitn.ac.in
ANUJ MODI,7669012345,bt25eci015@iiitn.ac.in
NAGRALE SAMRUDDHI DINESH,9887450123,bt25eci016@iiitn.ac.in
TANMAY BALU POHANKAR,8547012369,bt25eci017@iiitn.ac.in
ISHAN SHARMA,7410258963,bt25eci018@iiitn.ac.in
WRICHIK PAUL,9558740123,bt25eci019@iiitn.ac.in
ADVIKA WADHWA,8221036987,bt25eci020@iiitn.ac.in
TANMAY DEVENDRA BURADKAR,9774102583,bt25eci021@iiitn.ac.in
MACHA DIVYESH ADITYA,7885201479,bt25eci022@iiitn.ac.in
ARUL ZODAPE,9336587401,bt25eci023@iiitn.ac.in
AAROOS PATEL,8669741025,bt25eci024@iiitn.ac.in
ABHAY RAJ JHA,7550123698,bt25eci025@iiitn.ac.in
KUNAL SEN,9447852013,bt25eci026@iiitn.ac.in
EKANSH DWIVEDI,8995147852,bt25eci027@iiitn.ac.in
KUSHAL THAKARE,9112036987,bt25eci028@iiitn.ac.in
TANMAY GHODKE,7889654123,bt25eci029@iiitn.ac.in
PRASENJIT BHARAT WATHORE,9665874102,bt25eci030@iiitn.ac.in
DEVKATE KARTIK SHANKAR,8447102589,bt25eci031@iiitn.ac.in
YASH RASTOGI,9220147856,bt25eci032@iiitn.ac.in
AAYUSH KUMAR,7998520147,bt25eci033@iiitn.ac.in
GAURAV BAGMAR,9001478520,bt25eci034@iiitn.ac.in
ANKIT MEHROTRA,8112036987,bt25eci035@iiitn.ac.in
GHODKE NISHANT NATHARAM,9663201478,bt25eci036@iiitn.ac.in
JOGDAND ANAGHA ANAND,7558963201,bt25eci037@iiitn.ac.in
ROHAN NANDADEEP MANDLIK,9447852013,bt25eci038@iiitn.ac.in
KRISHNA MALL,8220147852,bt25eci039@iiitn.ac.in
SAUMY PANDEY,9774102583,bt25eci040@iiitn.ac.in
PEDADA SRAVANCHANDAR,7885201479,bt25eci041@iiitn.ac.in
RAMAVATH ANIL,9336587401,bt25eci042@iiitn.ac.in
AARNAV BHARTI,8669741025,bt25eci043@iiitn.ac.in
HARDIK JAGDISH KALBANDE,7550123698,bt25eci044@iiitn.ac.in
ABHINAV SINGH,9447852013,bt25eci045@iiitn.ac.in
RUDRA ANAND,8995147852,bt25eci046@iiitn.ac.in
KUSHAL KUMAR,9112036987,bt25eci047@iiitn.ac.in
ANDE SRI VENKATA SAI KRISHNA,7889654123,bt25eci048@iiitn.ac.in
PRANAV BHUPENDRA MAKADE,9665874102,bt25eci049@iiitn.ac.in
EESV KUMAR LODHI,8447102589,bt25eci050@iiitn.ac.in
S Kashynadhan,9544516124,bt25ece001@iiitn.ac.in 
Thakur Mahesh Shitalsingh,8625088383,bt25ece002@iiitn.ac.in
Vedant Vinod Jumde,9422735152,bt25ece003@iiitn.ac.in
Rohan Mishra,9450728209,bt25ece004@iiitn.ac.in
Shamit Chandra,8960565026,bt25ece005@iiitn.ac.in
Chinmay Tupkari,7620345279,bt25ece006@iiitn.ac.in
Bishal Dey,9765280025,bt25ece007@iiitn.ac.in
Patel Khush Mulapikumar,9023176713,bt25ece008@iiitn.ac.in
Adish Jain,9680618801,bt25ece009@iiitn.ac.in
Punyarth Katharya,7000848216,bt25ece010@iiitn.ac.in
Manav Sharma,9879219669,bt25ece011@iiitn.ac.in
Kurapati Pranav Jayanth,9952061452,bt25ece012@iiitn.ac.in
Atharv Kishor Kshatriya,7447356597,bt25ece013@iiitn.ac.in
Atharva Rajesh Sharma,8788760139,bt25ece014@iiitn.ac.in
Samarth Hedau,8962785787,bt25ece015@iiitn.ac.in
Gabani Pranshu Dilipbhai,9376977776,bt25ece016@iiitn.ac.in
Beladiya Priteshkumar Nareshbhai,8780453622,bt25ece017@iiitn.ac.in
Soumya Iiitn,9343110490,bt25ece018@iiitn.ac.in
Atharva Trivedi,8604842898,bt25ece019@iiitn.ac.in
Abhinav Verma,7355455610,bt25ece020@iiitn.ac.in
Rahul Singh,7727944558,bt25ece021@iiitn.ac.in
Jiddugu Koushik Verma,9381669823,bt25ece022@iiitn.ac.in
Daksh Anilkumar Khandekar,7028589382,bt25ece023@iiitn.ac.in
Deependra Rajendra Kuhikar,9699468656,bt25ece024@iiitn.ac.in
Harsh Kamlesh,7898023308,bt25ece025@iiitn.ac.in
Nachiket Chande,6232639348,bt25ece026@iiitn.ac.in
Mayur Kailas Avhad,8369669227,bt25ece027@iiitn.ac.in
Samarth Virendra Mahanur,8262079681,bt25ece028@iiitn.ac.in
Vaibhav Santosh Vishwambhare,9370925018,bt25ece029@iiitn.ac.in
Banoth Venkatesh,9676629787,bt25ece030@iiitn.ac.in
Aditya Tyagi,9099026603,bt25ece031@iiitn.ac.in
Ammanamanchi Datta Sai Sastry,9493405839,bt25ece032@iiitn.ac.in
Kuruva Revanth,9542242008,bt25ece033@iiitn.ac.in
Voleti Sudhish Raghav,9701234426,bt25ece034@iiitn.ac.in
Rajvardhan Singh,7456906992,bt25ece035@iiitn.ac.in
Shlok Khandelwal,8160105058,bt25ece036@iiitn.ac.in
Aryan Jayavanth Kadam,9595996919,bt25ece037@iiitn.ac.in
Vishal Kumar Mahato,9907085290,bt25ece038@iiitn.ac.in
Anand Madan,9927986217,bt25ece039@iiitn.ac.in
Sathivada Gnana Prasanna,6305452964,bt25ece040@iiitn.ac.in
Prince Raj,8160797296,bt25ece041@iiitn.ac.in
Kurru Teja,9966859922,bt25ece042@iiitn.ac.in
Vishesh Sharma,8447345886,bt25ece043@iiitn.ac.in
Akshat Prasad Joshi,9893195909,bt25ece044@iiitn.ac
Rohak Anand Chandak,8591572621,bt25ece045@iiitn.ac.in
Gaykwad Aryan Nandkishor,8459361366,bt25ece046@iiitn.ac.in
Kushaal Akode,6302909072,bt25eceo47@iiitn.ac.in
Hardik Agarwal,8433174453,bt25ece048@iiitn.ac.in
Prasant Pushkar,8887960742,bt25ece049@iiitn.ac.in
Deepanshu Iiitn,9817544368,bt25ece050@iiitn.ac.in
`;

// --- Type Definitions ---

// Type for the row structure from CSV
type CsvRow = {
  name: string;
  'ph no': string; // CSV header has a space
  'clg email': string;
};

// Type definition for a message
type Message = {
  id: string;
  sender: string;
  text: string;
  timestamp: Date;
  self: boolean;
};

// Type definition for User info (for chat header)
type User = { name: string; avatar: string; isOnline: boolean };

// Type definition for the full Student profile
type Student = {
  id: string; // Will use 'clg email' as ID
  name: string;
  avatar: string;
  branch: string;
  year: number;
  hostel: string;
  bio: string;
  interests: string[];
  socialLinks: Record<string, string>;
  matchScore: number;
  mutualConnections: number;
  isOnline: boolean;
  lastActive: Date;
  joinDate: Date;
  phNo: string; // From CSV
  email: string; // From CSV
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

  // Use useCallback here to memoize addNotification
  const addNotification = useCallback(
    (notification: Omit<Notification, 'id'>) => {
      const id = crypto.randomUUID();
      setNotifications((prev) => [...prev, { ...notification, id }]);
      setTimeout(() => {
        removeNotification(id);
      }, 5000);
    },
    []
  ); // Empty dependency array means this function is created once

  const removeNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  // Memoize the context value
  const contextValue = useMemo(() => ({ addNotification }), [addNotification]);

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
                    <XMarkIconSolid className="h-5 w-5" aria-hidden="true" />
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

// --- Lists for Avatar Generation ---
const maleIndianNames = [
  'Rahul',
  'Aarav',
  'Rohan',
  'Vikram',
  'Kabir',
  'Advik',
  'Vihaan',
  'Ishaan',
  'Sameer',
  'Amit',
  'Aryan',
  'Ajay',
  'Reyansh',
  'Arjun',
  'Sai',
  'Gagan',
  'Ganesh',
  'Akhil',
  'Venkatesh',
  'Anirudha',
  'Bhavya',
  'Harsh',
  'Arnav',
  'Utsav',
  'Yash',
  'Gudipati',
  'Swarup',
  'Akshat',
  'Priyanshu',
  'Soham',
  'Pranav',
  'Naitik',
  'Deependra',
  'Nachiket',
  'Mayur',
  'Samarth',
  'Vaibhav',
  'Banoth',
  'Aditya',
  'Ammanamanchi',
  'Kuruva',
  'Gaddi',
  'Shaik',
  'Ayushman',
  'Ujwal',
  'Rajesh',
  'Prashant',
  'Pratham',
  'Ayush',
  'Aniket',
  'Vivaan',
  'Krishna',
  'Varun',
  'Parth',
  'Neel',
  'Dev',
  'Shaurya',
  'Atharv',
  'Anvesh',
];

const femaleIndianNames = [
  'Priya',
  'Saanvi',
  'Ananya',
  'Diya',
  'Isha',
  'Riya',
  'Manya',
  'Lakshita',
  'Tripti',
  'Vibhuti',
  'Aadhya',
  'Kiara',
  'Pari',
  'Myra',
  'Aarohi',
  'Anika',
  'Ahana',
  'Aisha',
  'Navya',
  'Zara',
  'Avni',
  'Siya',
  'Preeti',
  'Pooja',
  'Meera',
];

const maleIndianAvatars = [
  'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg',
  'https://images.pexels.com/photos/937481/pexels-photo-937481.jpeg',
  'https://images.pexels.com/photos/1043474/pexels-photo-1043474.jpeg',
  'https://images.pexels.com/photos/1681010/pexels-photo-1681010.jpeg',
  'https://images.pexels.com/photos/1212984/pexels-photo-1212984.jpeg',
  'https://images.pexels.com/photos/1516680/pexels-photo-1516680.jpeg',
  'https://images.pexels.com/photos/91227/pexels-photo-91227.jpeg',
  'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg',
  'https://images.pexels.com/photos/1040881/pexels-photo-1040881.jpeg',
  'https://images.pexels.com/photos/1121796/pexels-photo-1121796.jpeg',
];

const femaleIndianAvatars = [
  'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg',
  'https://images.pexels.com/photos/1181519/pexels-photo-1181519.jpeg',
  'https://images.pexels.com/photos/1130626/pexels-photo-1130626.jpeg',
  'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg',
  'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg',
  'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg',
  'https://images.pexels.com/photos/1840608/pexels-photo-1840608.jpeg',
  'https://images.pexels.com/photos/1674752/pexels-photo-1674752.jpeg',
  'https://images.pexels.com/photos/943084/pexels-photo-943084.jpeg',
  'https://images.pexels.com/photos/1181690/pexels-photo-1181690.jpeg',
];
// --- End Avatar Lists ---

// --- KEPT Helpers for enriching data ---
const branchOptions = [
  'Computer Science',
  'Computer Science(AI/ML)',
  'Computer Science(Data Science)',
  'Computer Science(HCIGT)',
  'Electronics',
  'Electronics and Communication(IoT)',
];
const hostelOptions = ['Campus', 'Dia', 'Others', 'Day Scholar'];

const interestPools = {
  web: {
    interests: [
      'React',
      'Node.js',
      'JavaScript',
      'HTML/CSS',
      'Frontend',
      'Backend',
      'Full-Stack',
      'MongoDB',
      'Express',
    ],
    bio: 'Passionate about full-stack web development. Currently building projects with the MERN stack and exploring new frontend libraries.',
  },
  ai: {
    interests: [
      'Machine Learning',
      'AI',
      'Deep Learning',
      'TensorFlow',
      'PyTorch',
      'NLP',
      'Computer Vision',
      'Data Science',
    ],
    bio: 'Fascinated by AI and its applications. Working on a personal project in Natural Language Processing and looking to collaborate.',
  },
  cp: {
    interests: [
      'Competitive Programming',
      'C++',
      'Java',
      'Algorithms',
      'Data Structures',
      'Problem Solving',
      'ICPC',
    ],
    bio: 'Active on Codeforces and LeetCode. Love solving algorithmic puzzles and preparing for coding competitions.',
  },
  iot: {
    interests: [
      'IoT',
      'Arduino',
      'Raspberry Pi',
      'Embedded Systems',
      'Sensors',
      'Electronics',
      'Wireless Communication',
    ],
    bio: 'Building smart devices and IoT solutions. My current project involves creating a home automation system using ESP32.',
  },
  design: {
    interests: [
      'UI/UX',
      'Figma',
      'Adobe XD',
      'User Research',
      'Prototyping',
      'Design Thinking',
      'Web Design',
    ],
    bio: 'Creative mind with a passion for user-centric design. I enjoy turning complex problems into beautiful and intuitive interfaces.',
  },
  other: {
    interests: [
      'Cloud',
      'AWS',
      'Azure',
      'DevOps',
      'Cybersecurity',
      'Blockchain',
      'CAD Design',
      '3D Printing',
    ],
    bio: 'Exploring the world of cloud infrastructure and DevOps. Always eager to learn new technologies and improve system efficiency.',
  },
};

const getRandom = (arr: any[]) => arr[Math.floor(Math.random() * arr.length)];
const getRandomInt = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

// --- NEW: Helper function to guess gender ---
const getGender = (firstName: string) => {
  if (femaleIndianNames.includes(firstName)) return 'female';
  if (maleIndianNames.includes(firstName)) return 'male';
  // Fallback for names not in the list (e.g. "Gudipati Yaswanth Sriram")
  // A simple heuristic, not perfect.
  if (['a', 'i'].includes(firstName.slice(-1).toLowerCase())) return 'female';
  return 'male';
};

/**
 * UPDATED: Function to enrich minimal CSV data to the full Student profile.
 * This keeps the UI rich while using the real names/emails from the CSV.
 */
const enrichStudentData = (csvRow: CsvRow): Student => {
  const { name, 'clg email': email, 'ph no': phNo } = csvRow;
  const id = email; // Use email as the unique ID
  const firstName = name.split(' ')[0] || 'User';

  // --- UPDATED AVATAR LOGIC ---
  const gender = getGender(firstName);
  let avatar = '';
  if (gender === 'female') {
    avatar = getRandom(femaleIndianAvatars);
  } else {
    avatar = getRandom(maleIndianAvatars);
  }
  // --- END UPDATED AVATAR LOGIC ---

  // Generate random profile data to fill the UI
  const branch = getRandom(branchOptions);
  const year = getRandomInt(1, 4);
  const hostel = getRandom(hostelOptions);
  const interestKeys = Object.keys(interestPools);
  const interestProfile =
    interestPools[getRandom(interestKeys) as keyof typeof interestPools];
  const interests = [...interestProfile.interests];
  const bio = interestProfile.bio;
  const socialLinks =
    Math.random() > 0.5
      ? { github: `${firstName.toLowerCase()}` }
      : {
          linkedin: `${firstName.toLowerCase()}-${getRandomInt(10, 99)}`,
        };
  const matchScore = getRandomInt(65, 95);
  const mutualConnections = getRandomInt(0, 5);
  const isOnline = Math.random() > 0.6;
  const lastActive = new Date(
    Date.now() - getRandomInt(0, 48) * 60 * 60 * 1000
  );
  const joinDate = new Date(
    Date.now() - getRandomInt(10, 1000) * 24 * 60 * 60 * 1000
  );

  return {
    id,
    name,
    avatar, // This is now the new dynamic avatar
    branch,
    year,
    hostel,
    bio,
    interests,
    socialLinks,
    matchScore,
    mutualConnections,
    isOnline,
    lastActive,
    joinDate,
    phNo,
    email,
  };
};

// --- API Call Helper ---
const callGeminiApiWithBackoff = async (
  payload: object,
  maxRetries = 5,
  baseDelayMs = 1000
) => {
  let retries = 0;
  // The API key is an empty string and will be injected by the environment
  const apiKey = 'AIzaSyAAY4zBwEchEe7N8pCVfOxjixwWrQq075U'; // Intentionally left blank
  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;
  while (retries < maxRetries) {
    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        if (response.status === 429 || response.status >= 500) {
          throw new Error(`APIError: ${response.status}`);
        }
        const errorData = await response.json();
        throw new Error(
          `APIError: ${errorData.error?.message || response.statusText}`
        );
      }
      const data = await response.json();
      return data;
    } catch (error: any) {
      if (error.message.includes('APIError:') && retries < maxRetries - 1) {
        retries++;
        const delay = baseDelayMs * Math.pow(2, retries) + Math.random() * 1000;
        await new Promise((resolve) => setTimeout(resolve, delay));
      } else {
        throw error;
      }
    }
  }
  throw new Error('API call failed after maximum retries');
};

// --- Loading Spinner Component ---
const LoadingSpinner = () => (
  <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
    <div className="flex flex-col items-center">
      <ArrowPathIcon className="w-12 h-12 text-purple-600 animate-spin" />
      <p className="mt-4 text-lg text-gray-700 dark:text-gray-300">
        Loading Student Data...
      </p>
    </div>
  </div>
);

// --- Discover Component ---
const Discover = ({
  students, // Prop: Pass students from App
  isLoading, // Prop: Pass loading state from App
  navigateToMessages,
}: {
  students: Student[];
  isLoading: boolean;
  navigateToMessages: (userId: string) => void;
}) => {
  const { addNotification } = useNotifications();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBranch, setSelectedBranch] = useState('');
  const [selectedYear, setSelectedYear] = useState('');
  const [selectedHostel, setSelectedHostel] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [connectedUsers, setConnectedUsers] = useState<Set<string>>(new Set());
  const [selectedInterestTab, setSelectedInterestTab] = useState('All');
  type SummaryState = { summary?: string; error?: string };
  const [aiSummaries, setAiSummaries] = useState<Record<string, SummaryState>>(
    {}
  );
  const [loadingSummaryId, setLoadingSummaryId] = useState<string | null>(null);

  const branches = branchOptions;
  const years = [1, 2, 3, 4];
  const hostels = hostelOptions;

  const tabCategories = useMemo(() => {
    const keys = Object.keys(interestPools)
      .filter((k) => k !== 'other')
      .map((k) => k.toUpperCase());
    return ['All', ...keys];
  }, []);

  const filteredStudents = useMemo(() => {
    // Use the 'students' prop instead of the deleted 'mockStudents'
    return students
      .filter((student) => {
        const q = searchQuery.toLowerCase();
        const matchesSearch =
          !q ||
          student.name.toLowerCase().includes(q) ||
          student.bio.toLowerCase().includes(q) ||
          student.interests.some((i) => i.toLowerCase().includes(q));
        const matchesBranch =
          !selectedBranch || student.branch === selectedBranch;
        const matchesYear =
          !selectedYear || student.year.toString() === selectedYear;
        const matchesHostel =
          !selectedHostel || student.hostel === selectedHostel;
        const tabLower = selectedInterestTab.toLowerCase();
        const matchesInterestTab =
          tabLower === 'all' ||
          student.interests.some(
            (interest) =>
              interestPools[
                tabLower as keyof typeof interestPools
              ]?.interests.some(
                (catInterest) =>
                  catInterest.toLowerCase() === interest.toLowerCase()
              ) || interest.toLowerCase().includes(tabLower)
          );
        return (
          matchesSearch &&
          matchesBranch &&
          matchesYear &&
          matchesHostel &&
          matchesInterestTab
        );
      })
      .sort((a, b) => b.matchScore - a.matchScore);
  }, [
    students, // Depend on the prop
    searchQuery,
    selectedBranch,
    selectedYear,
    selectedHostel,
    selectedInterestTab,
  ]);

  const handleConnect = (userId: string, userName: string) => {
    setConnectedUsers((prev) => new Set(prev).add(userId));
    addNotification({
      type: 'success',
      title: 'Connection Sent',
      message: `Connection request sent to ${userName}`,
    });
  };

  // Call navigateToMessages passed from App
  const handleMessage = (userId: string, userName: string) => {
    navigateToMessages(userId); // Use the navigation function from props
    addNotification({
      type: 'info',
      title: 'Opening Chat',
      message: `Opening chat with ${userName}...`,
    });
  };

  const handleGetAiSummary = async (student: Student) => {
    setLoadingSummaryId(student.id);
    setAiSummaries((prev) => ({ ...prev, [student.id]: {} }));
    const systemPrompt =
      'You are a helpful assistant for a university student network. Based on the provided student profile, generate a concise, 2-sentence summary highlighting why someone might want to connect with this student for collaboration or friendship. Focus on their key skills and passions.';
    const userPrompt = `Generate a summary for this student:\n- Name: ${
      student.name
    }\n- Branch & Year: ${student.branch}, Year ${student.year}\n- Bio: ${
      student.bio
    }\n- Interests: ${student.interests.join(', ')}`;
    const payload = {
      contents: [{ parts: [{ text: userPrompt }] }],
      systemInstruction: { parts: [{ text: systemPrompt }] },
    };
    try {
      const data = await callGeminiApiWithBackoff(payload);
      const summary = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (summary) {
        setAiSummaries((prev) => ({
          ...prev,
          [student.id]: { summary: summary },
        }));
      } else {
        throw new Error('Invalid response structure from API');
      }
    } catch (error: any) {
      console.error('Failed to get AI summary:', error);
      setAiSummaries((prev) => ({
        ...prev,
        [student.id]: {
          error: 'Failed to generate summary. Please try again.',
        },
      }));
      addNotification({
        type: 'error',
        title: 'AI Summary Failed',
        message: error.message || 'Could not generate summary.',
      });
    } finally {
      setLoadingSummaryId(null);
    }
  };

  const formatLastActive = (lastActive: Date, isOnline: boolean) => {
    if (isOnline) return 'Online now';
    const diffInHours = Math.floor(
      (new Date().getTime() - lastActive.getTime()) / (1000 * 60 * 60)
    );
    if (diffInHours < 1) return 'Active recently';
    if (diffInHours < 24) return `Active ${diffInHours}h ago`;
    return `Active ${Math.floor(diffInHours / 24)}d ago`;
  };

  const clearFilters = () => {
    setSelectedBranch('');
    setSelectedYear('');
    setSelectedHostel('');
    setSearchQuery('');
    setSelectedInterestTab('All');
  };
  const anyFilterActive =
    selectedBranch ||
    selectedYear ||
    selectedHostel ||
    searchQuery ||
    selectedInterestTab !== 'All';

  const FilterPill = ({
    label,
    onClear,
  }: {
    label: string;
    onClear: () => void;
  }) => (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      className="flex items-center bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-sm font-medium px-3 py-1 rounded-full"
    >
      <span>{label}</span>
      <button
        onClick={onClear}
        className="ml-2 text-purple-500 hover:text-purple-700 dark:text-purple-400 dark:hover:text-purple-200"
      >
        <XCircleIcon className="w-4 h-4" />
      </button>
    </motion.div>
  );

  // NEW: Show loading spinner while students are being loaded
  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 font-sans">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-center justify-center mb-4">
            <SparklesIcon className="w-10 h-10 text-purple-600 mr-3" />
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
              Discover People
            </h1>
          </div>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Find students from the student body. Connect, collaborate, and grow.
          </p>
        </motion.div>

        {/* Filters Section */}
        <motion.div
          layout
          className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-8"
        >
          <div className="relative mb-4">
            <MagnifyingGlassIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, interests (e.g., 'React'), or bio..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
            />
          </div>
          <div className="flex items-center justify-between">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition text-sm font-medium"
            >
              <AdjustmentsHorizontalIcon className="w-5 h-5 mr-2" />
              {showFilters ? 'Hide Advanced Filters' : 'Show Advanced Filters'}
            </button>
            {anyFilterActive && (
              <button
                onClick={clearFilters}
                className="text-sm text-purple-600 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-300"
              >
                Clear all
              </button>
            )}
          </div>
          <AnimatePresence>
            {showFilters && (
              <motion.div
                className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6 pt-4 border-t border-gray-200 dark:border-gray-700"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Branch
                  </label>
                  <select
                    value={selectedBranch}
                    onChange={(e) => setSelectedBranch(e.target.value)}
                    className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                  >
                    <option value="">All Branches</option>
                    {branches.map((branch) => (
                      <option key={branch} value={branch}>
                        {branch}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Year
                  </label>
                  <select
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(e.target.value)}
                    className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                  >
                    <option value="">All Years</option>
                    {years.map((year) => (
                      <option key={year} value={year.toString()}>
                        {year}
                        {year === 1
                          ? 'st'
                          : year === 2
                          ? 'nd'
                          : year === 3
                          ? 'rd'
                          : 'th'}{' '}
                        Year
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Hostel
                  </label>
                  <select
                    value={selectedHostel}
                    onChange={(e) => setSelectedHostel(e.target.value)}
                    className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                  >
                    <option value="">All Hostels</option>
                    {hostels.map((hostel) => (
                      <option key={hostel} value={hostel}>
                        {hostel}
                      </option>
                    ))}
                  </select>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <AnimatePresence>
            {anyFilterActive && (
              <motion.div
                layout
                className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-gray-200 dark:border-gray-700"
              >
                {searchQuery && (
                  <FilterPill
                    label={`Search: "${searchQuery}"`}
                    onClear={() => setSearchQuery('')}
                  />
                )}
                {selectedInterestTab !== 'All' && (
                  <FilterPill
                    label={`Interest: ${selectedInterestTab}`}
                    onClear={() => setSelectedInterestTab('All')}
                  />
                )}
                {selectedBranch && (
                  <FilterPill
                    label={selectedBranch}
                    onClear={() => setSelectedBranch('')}
                  />
                )}
                {selectedYear && (
                  <FilterPill
                    label={`Year: ${selectedYear}`}
                    onClear={() => setSelectedYear('')}
                  />
                )}
                {selectedHostel && (
                  <FilterPill
                    label={selectedHostel}
                    onClear={() => setSelectedHostel('')}
                  />
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Interest Tabs */}
        <div className="mb-8">
          <div className="flex items-center space-x-2 overflow-x-auto pb-2">
            {tabCategories.map((tab) => {
              const isActive = selectedInterestTab === tab;
              return (
                <motion.button
                  layout
                  key={tab}
                  onClick={() => setSelectedInterestTab(tab)}
                  className={`relative px-4 py-2 rounded-full text-sm font-medium transition-colors duration-200 whitespace-nowrap ${
                    isActive
                      ? 'text-purple-700 dark:text-purple-300'
                      : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeInterestTab"
                      className="absolute inset-0 bg-purple-100 dark:bg-purple-900/30 rounded-full z-0"
                    ></motion.div>
                  )}
                  <span className="relative z-10">{tab}</span>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Results Info */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-gray-600 dark:text-gray-400">
            Found {filteredStudents.length} student
            {filteredStudents.length !== 1 ? 's' : ''}
          </p>
          <div className="flex items-center text-sm text-purple-600 dark:text-purple-400">
            <SparklesIcon className="w-4 h-4 mr-1" />
            Sorted by match score
          </div>
        </div>

        {/* Student Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {filteredStudents.map((student) => {
              const summaryState = aiSummaries[student.id];
              const isLoadingSummary = loadingSummaryId === student.id; // Renamed isLoading
              return (
                <motion.div
                  key={student.id}
                  layout
                  className="bg-white dark:bg-gray-800 rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 ease-in-out border border-gray-200 dark:border-gray-700 overflow-hidden flex flex-col"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3, ease: 'easeInOut' }}
                  whileHover={{ y: -5 }}
                >
                  <div className="relative flex-shrink-0">
                    <div className="h-20 bg-gradient-to-r from-purple-500 to-pink-500"></div>
                    <div className="absolute -bottom-8 left-6">
                      <div className="relative">
                        <img
                          src={student.avatar}
                          alt={student.name}
                          className="w-16 h-16 rounded-full border-4 border-white dark:border-gray-800 object-cover bg-gray-200"
                          onError={(e) => {
                            (
                              e.target as HTMLImageElement
                            ).src = `https://placehold.co/64x64/E0E7FF/4F46E5?text=${student.name[0]}`;
                          }}
                        />
                        {student.isOnline && (
                          <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 border-2 border-white dark:border-gray-800 rounded-full"></div>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="pt-10 p-6 flex flex-col flex-grow">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white text-lg">
                          {student.name}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {student.branch} • Year {student.year}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-500 mt-0.5">
                          {formatLastActive(
                            student.lastActive,
                            student.isOnline
                          )}
                        </p>
                      </div>
                      <div>
                        <div className="flex items-center bg-purple-100 dark:bg-purple-900/30 px-3 py-1 rounded-full">
                          <SparklesIcon className="w-4 h-4 text-purple-600 dark:text-purple-400 mr-1.5" />
                          <span className="text-sm font-bold text-purple-600 dark:text-purple-400">
                            {student.matchScore}%
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-sm text-gray-700 dark:text-gray-300 mb-4 flex-grow min-h-[6rem]">
                      <AnimatePresence mode="wait">
                        {isLoadingSummary ? ( // Use renamed variable
                          <motion.div
                            key="loading"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex items-center justify-center h-full"
                          >
                            <ArrowPathIcon className="w-5 h-5 text-purple-500 animate-spin" />
                            <span className="ml-2 text-gray-500">
                              Generating...
                            </span>
                          </motion.div>
                        ) : summaryState?.summary ? (
                          <motion.p
                            key="summary"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="italic text-gray-600 dark:text-gray-400"
                          >
                            "{summaryState.summary}"
                          </motion.p>
                        ) : summaryState?.error ? (
                          <motion.div
                            key="error"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex items-center text-red-500 h-full"
                          >
                            <ExclamationCircleIcon className="w-5 h-5 mr-2 flex-shrink-0" />
                            <span>{summaryState.error}</span>
                          </motion.div>
                        ) : (
                          <motion.p
                            key="bio"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="line-clamp-4"
                          >
                            {student.bio}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>
                    {!isLoadingSummary && // Use renamed variable
                      !summaryState?.summary &&
                      !summaryState?.error && (
                        <button
                          onClick={() => handleGetAiSummary(student)}
                          className="flex items-center justify-center w-full px-3 py-2 mb-4 text-xs font-medium text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/30 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900/50 transition"
                        >
                          <SparklesIcon className="w-4 h-4 mr-2" />
                          Get AI Summary
                        </button>
                      )}
                    <div className="mb-4 flex-shrink-0">
                      <div className="flex flex-wrap gap-1">
                        {student.interests.slice(0, 3).map((interest, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 text-xs rounded-full"
                          >
                            {interest}
                          </span>
                        ))}
                        {student.interests.length > 3 && (
                          <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 text-xs rounded-full">
                            +{student.interests.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                    {student.mutualConnections > 0 && (
                      <p className="text-xs text-gray-500 dark:text-gray-500 mb-4 flex-shrink-0">
                        {student.mutualConnections} mutual connection
                        {student.mutualConnections > 1 ? 's' : ''}
                      </p>
                    )}
                    <div className="flex items-center space-x-2 mt-auto flex-shrink-0">
                      {connectedUsers.has(student.id) ? (
                        <button
                          disabled
                          className="flex-1 flex items-center justify-center px-4 py-2 bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-lg text-sm font-medium cursor-not-allowed"
                        >
                          <HeartIconSolid className="w-4 h-4 mr-2" /> Connected
                        </button>
                      ) : (
                        <button
                          onClick={() =>
                            handleConnect(student.id, student.name)
                          }
                          className="flex-1 flex items-center justify-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition text-sm font-medium"
                        >
                          <UserPlusIcon className="w-4 h-4 mr-2" /> Connect
                        </button>
                      )}
                      <button
                        onClick={() => handleMessage(student.id, student.name)}
                        className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition"
                        aria-label={`Message ${student.name}`}
                      >
                        <ChatBubbleLeftIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Empty State */}
        {filteredStudents.length === 0 && (
          <motion.div
            className="text-center py-16"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <FunnelIcon className="w-16 h-16 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              No students found
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Try adjusting your search criteria or filters.
            </p>
            <button
              onClick={clearFilters}
              className="px-4 py-2 text-purple-600 dark:text-purple-400 border border-purple-600 dark:border-purple-400 rounded-lg hover:bg-purple-50 dark:hover:bg-purple-900/20 font-medium transition"
            >
              Clear all filters
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
};

// --- MessagesPage Component ---
const MessagesPage = ({
  userId,
  navigateBack,
  startCall, // Prop for starting a call
  users, // Prop: All user info
  messages, // Prop: Messages for the *current* user
  onSendMessage, // Prop: Function to send a message
}: {
  userId: string | null;
  navigateBack: () => void;
  startCall: (
    userId: string,
    userName: string,
    avatar: string,
    callType: 'audio' | 'video'
  ) => void;
  users: Record<string, User>;
  messages: Message[];
  onSendMessage: (userId: string, text: string) => void;
}) => {
  const { addNotification } = useNotifications();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    // This effect now only syncs the currentUser info
    const notify = addNotification;
    if (!userId || userId === 'defaultUser') {
      setCurrentUser(users['defaultUser']);
      return;
    }
    const userData = users[userId];
    if (userData) {
      setCurrentUser(userData);
    } else {
      setCurrentUser(users['defaultUser']);
      notify({
        type: 'warning',
        title: 'User Not Found',
        message: 'Could not load chat for this user.',
      });
    }
  }, [userId, users, addNotification]);

  useEffect(() => {
    // Scroll to bottom whenever the messages prop changes
    scrollToBottom();
  }, [messages]);

  const handleSendMessageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !newMessage.trim() ||
      !userId ||
      userId === 'defaultUser' ||
      !currentUser
    )
      return;
    // Call the onSendMessage prop passed from App
    onSendMessage(userId, newMessage);
    setNewMessage('');
  };

  const formatTimestamp = (date: Date) =>
    date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const handleStartCall = (type: 'audio' | 'video') => {
    if (!currentUser || !userId || currentUser.name === 'Select a Chat') return;
    startCall(userId, currentUser.name, currentUser.avatar, type);
  };

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900 font-sans">
      <div className="flex-1 flex flex-col max-w-4xl mx-auto bg-white dark:bg-gray-800 shadow-lg">
        {currentUser && (
          <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 flex items-center justify-between shadow-sm flex-shrink-0">
            <div className="flex items-center">
              <button
                onClick={navigateBack}
                className="mr-3 text-gray-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <ArrowLeftIcon className="w-6 h-6" />
              </button>
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-10 h-10 rounded-full mr-3 object-cover bg-gray-200"
                onError={(e) => {
                  (
                    e.target as HTMLImageElement
                  ).src = `https://placehold.co/40x40/E0E7FF/4F46E5?text=${currentUser.name[0]}`;
                }}
              />
              <div>
                <h2 className="font-semibold text-lg text-gray-900 dark:text-white">
                  {currentUser.name}
                </h2>
                <p
                  className={`text-xs ${
                    currentUser.isOnline
                      ? 'text-green-500'
                      : 'text-gray-500 dark:text-gray-400'
                  }`}
                >
                  {currentUser.isOnline ? 'Online' : 'Offline'}
                </p>
              </div>
            </div>
            {userId && userId !== 'defaultUser' && (
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => handleStartCall('audio')}
                  className="text-gray-500 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
                  aria-label={`Audio call ${currentUser.name}`}
                >
                  <PhoneIcon className="w-5 h-5" />
                </button>
                <button
                  onClick={() => handleStartCall('video')}
                  className="text-gray-500 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
                  aria-label={`Video call ${currentUser.name}`}
                >
                  <VideoCameraIcon className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        )}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 dark:bg-gray-900">
          <AnimatePresence initial={false}>
            {/* Use the 'messages' prop here */}
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.1 } }}
                className={`flex ${msg.self ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs lg:max-w-md px-4 py-2 rounded-xl shadow-md ${
                    msg.self
                      ? 'bg-purple-600 text-white'
                      : 'bg-white dark:bg-gray-700 text-gray-800 dark:text-white'
                  }`}
                >
                  <p className="text-sm break-words">{msg.text}</p>
                  <p
                    className={`text-xs mt-1 ${
                      msg.self
                        ? 'text-purple-200'
                        : 'text-gray-400 dark:text-gray-500'
                    } text-right`}
                  >
                    {formatTimestamp(msg.timestamp)}
                  </p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          <div ref={messagesEndRef} />
          {userId && userId !== 'defaultUser' && messages.length === 0 && (
            <div className="text-center text-gray-500 dark:text-gray-400 pt-10">
              No messages yet. Start the conversation!
            </div>
          )}
          {(!userId || userId === 'defaultUser') && (
            <div className="text-center text-gray-500 dark:text-gray-400 pt-10">
              Select a chat from the Discover page.
            </div>
          )}
        </div>
        {userId && userId !== 'defaultUser' && (
          <div className="bg-white dark:bg-gray-800 p-4 border-t border-gray-200 dark:border-gray-700 flex-shrink-0">
            <form
              onSubmit={handleSendMessageSubmit} // Use the new submit handler
              className="flex items-center space-x-3"
            >
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-full focus:ring-1 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700 dark:text-white text-sm"
              />
              <button
                type="submit"
                disabled={!newMessage.trim()}
                className="p-2 bg-purple-600 text-white rounded-full hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                <PaperAirplaneIcon className="w-5 h-5" />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

// --- NEW: CallInterface Component ---
const CallInterface = ({
  user,
  callType,
  endCall,
}: {
  user: User | null;
  callType: 'audio' | 'video' | null;
  endCall: () => void;
}) => {
  if (!user || !callType) return null;

  return (
    <motion.div
      key="call-interface"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 bg-black/90 z-50 flex flex-col items-center justify-center p-8 text-white font-sans"
    >
      <div className="text-center">
        <img
          src={user.avatar}
          alt={user.name}
          className="w-32 h-32 rounded-full mx-auto mb-6 border-4 border-gray-600 object-cover"
          onError={(e) => {
            (
              e.target as HTMLImageElement
            ).src = `https://placehold.co/128x128/777/FFF?text=${user.name[0]}`;
          }}
        />
        <h2 className="text-3xl font-bold mb-2">{user.name}</h2>
        <p className="text-lg text-gray-400 mb-12">
          {callType === 'audio' ? 'Audio Calling...' : 'Video Calling...'}
        </p>
      </div>

      {/* In a real call UI, this area might show video feed or audio visualizations */}
      {callType === 'video' && (
        <div className="w-full max-w-md h-48 bg-gray-800 rounded-lg flex items-center justify-center text-gray-500 mb-12">
          (Video Feed Placeholder)
        </div>
      )}

      <div className="flex items-center space-x-6">
        <button
          className="p-3 bg-gray-700 rounded-full hover:bg-gray-600 transition"
          aria-label="Toggle Microphone"
        >
          <MicrophoneIcon className="w-6 h-6" />
        </button>
        {callType === 'video' && (
          <button
            className="p-3 bg-gray-700 rounded-full hover:bg-gray-600 transition"
            aria-label="Toggle Video"
          >
            <VideoCameraSlashIcon className="w-6 h-6" />
          </button>
        )}
        <button
          onClick={endCall}
          className="p-4 bg-red-600 rounded-full hover:bg-red-700 transition transform hover:scale-110"
          aria-label="End Call"
        >
          <PhoneXMarkIcon className="w-7 h-7" />
        </button>
      </div>
    </motion.div>
  );
};
// --- END NEW ---

// --- Main App Component (Router Simulation) ---
const App = () => {
  const [currentView, setCurrentView] = useState<'discover' | 'messages'>(
    'discover'
  );
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  // --- NEW: State for Call UI ---
  const [isCalling, setIsCalling] = useState(false);
  const [callTargetUser, setCallTargetUser] = useState<User | null>(null);
  const [currentCallType, setCurrentCallType] = useState<
    'audio' | 'video' | null
  >(null);
  // --- END NEW ---

  // --- NEW: State for all app data, loaded from CSV ---
  const [isLoading, setIsLoading] = useState(true);
  const [allStudents, setAllStudents] = useState<Student[]>([]);
  const [usersData, setUsersData] = useState<Record<string, User>>({});
  const [messagesData, setMessagesData] = useState<Record<string, Message[]>>(
    {}
  );
  // --- END NEW ---

  // --- NEW: PapaParse loading state ---
  const [papaLoaded, setPapaLoaded] = useState(false);

  // --- NEW: Effect to load PapaParse script ---
  useEffect(() => {
    const script = document.createElement('script');
    script.src =
      'https://cdnjs.cloudflare.com/ajax/libs/PapaParse/5.4.1/papaparse.min.js';
    script.async = true;
    script.onload = () => {
      setPapaLoaded(true); // Set state when loaded
      console.log('PapaParse loaded successfully.');
    };
    script.onerror = () => {
      console.error('Failed to load PapaParse script.');
      setIsLoading(false); // Stop loading if script fails
      // Optionally add user notification here
    };
    document.body.appendChild(script);

    // Cleanup script on component unmount
    return () => {
      // Check if the script exists before trying to remove it
      const existingScript = document.querySelector(
        `script[src="${script.src}"]`
      );
      if (existingScript) {
        document.body.removeChild(existingScript);
      }
    };
  }, []);

  // --- NEW: Effect to load and parse CSV data on mount, depends on PapaParse loading ---
  useEffect(() => {
    // Only run if PapaParse is loaded
    if (!papaLoaded) return;

    // Declare Papa type for global scope
    declare const Papa: any;

    const loadData = () => {
      // Removed async as Papa.parse is synchronous with string input
      setIsLoading(true); // Ensure loading state is true
      try {
        console.log('Parsing embedded CSV data...');

        // Parse the embedded CSV string directly
        Papa.parse(csvDataString, {
          // Use the embedded string constant
          header: true,
          skipEmptyLines: true,
          complete: (results: { data: CsvRow[] }) => {
            // Added type for results
            console.log('CSV parsing complete.'); // Log parsing success
            const csvData = results.data as CsvRow[];

            // Enrich the minimal CSV data to the full Student profile
            const enrichedStudents = csvData
              .filter((row) => row.name && row['clg email']) // Filter out invalid rows
              .map(enrichStudentData);
            console.log(`Enriched ${enrichedStudents.length} students.`); // Log count

            setAllStudents(enrichedStudents);

            // --- Generate Users and Messages state from this new data ---
            const newUsers = enrichedStudents.reduce((acc, student) => {
              acc[student.id] = {
                name: student.name,
                avatar: student.avatar,
                isOnline: student.isOnline,
              };
              return acc;
            }, {} as Record<string, User>);
            // Add the default user for the chat selection screen
            newUsers['defaultUser'] = {
              name: 'Select a Chat',
              avatar: 'https://placehold.co/100x100/E0E7FF/4F46E5?text=?',
              isOnline: false,
            };
            setUsersData(newUsers);

            // Initialize empty message history for all users
            const newMessages = enrichedStudents.reduce((acc, student) => {
              acc[student.id] = []; // Start with no messages
              return acc;
            }, {} as Record<string, Message[]>);
            newMessages['defaultUser'] = [];
            setMessagesData(newMessages);

            setIsLoading(false); // Data is ready
            console.log('Student data loaded and processed.'); // Final log
          },
          error: (error: Error) => {
            console.error('Failed to parse CSV:', error);
            setIsLoading(false);
            // Handle parse error (e.g., show an error message)
          },
        });
      } catch (error) {
        console.error('Failed to process CSV data string:', error);
        setIsLoading(false);
        // Handle processing error
      }
    };

    loadData();
  }, [papaLoaded]); // Rerun this effect when papaLoaded changes

  const navigateToMessages = (userId: string) => {
    setSelectedUserId(userId);
    setCurrentView('messages');
  };

  const navigateBackToDiscover = () => {
    setSelectedUserId(null);
    setCurrentView('messages'); // Show default message screen
    // A small delay helps the transition feel smoother
    setTimeout(() => {
      setCurrentView('discover');
    }, 50); // Match animation time
  };

  // --- NEW: Functions to manage call state ---
  const startCall = (
    userId: string,
    userName: string,
    avatar: string,
    callType: 'audio' | 'video'
  ) => {
    setCallTargetUser({ name: userName, avatar: avatar, isOnline: true }); // Assuming online for call
    setCurrentCallType(callType);
    setIsCalling(true);
  };

  const endCall = () => {
    setIsCalling(false);
    setCallTargetUser(null);
    setCurrentCallType(null);
  };
  // --- END NEW ---

  // --- NEW: Function to handle sending messages (lifted from MessagesPage) ---
  const handleSendMessage = (userId: string, text: string) => {
    if (!userId || userId === 'defaultUser') return;
    const currentUser = usersData[userId];
    if (!currentUser) return;

    const messageToSend: Message = {
      id: `m${Date.now()}`,
      sender: 'You',
      text: text,
      timestamp: new Date(),
      self: true,
    };

    // Update the state in App component
    setMessagesData((prev) => ({
      ...prev,
      [userId]: [...(prev[userId] || []), messageToSend],
    }));

    // Simulate reply
    setTimeout(() => {
      const reply: Message = {
        id: `r${Date.now()}`,
        sender: currentUser.name,
        text: `Got it! (Simulated reply to: "${text}")`,
        timestamp: new Date(),
        self: false,
      };
      setMessagesData((prev) => ({
        ...prev,
        [userId]: [...(prev[userId] || []), reply],
      }));
    }, 1500);
  };
  // --- END NEW ---

  // --- AppWrapper now includes NotificationProvider ---
  return (
    <NotificationProvider>
      <div className="relative">
        <AnimatePresence mode="wait">
          {currentView === 'discover' ? (
            <motion.div
              key="discover"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {/* Pass loaded students and loading state */}
              <Discover
                students={allStudents}
                isLoading={isLoading}
                navigateToMessages={navigateToMessages}
              />
            </motion.div>
          ) : (
            <motion.div
              key="messages"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {/* Pass all data states and handler functions */}
              <MessagesPage
                userId={selectedUserId}
                navigateBack={navigateBackToDiscover}
                startCall={startCall}
                users={usersData}
                messages={messagesData[selectedUserId || 'defaultUser'] || []}
                onSendMessage={handleSendMessage}
              />
            </motion.div>
          )}
        </AnimatePresence>
        {/* --- NEW: Conditionally render CallInterface on top --- */}
        <AnimatePresence>
          {isCalling && (
            <CallInterface
              user={callTargetUser}
              callType={currentCallType}
              endCall={endCall}
            />
          )}
        </AnimatePresence>
        {/* --- END NEW --- */}
      </div>
    </NotificationProvider>
  );
};

export default App;
