import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ClockIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  CalendarDaysIcon,
  XMarkIcon,
  ExclamationTriangleIcon,
  SparklesIcon, // Added for AI features
  CheckCircleIcon, // <-- ADDING FOR GOALS
  BuildingOffice2Icon, // <-- For Occupancy Chart
} from '@heroicons/react/24/outline';

const apiKey = 'AIzaSyAAY4zBwEchEe7N8pCVfOxjixwWrQq075U';

interface TimeSlot {
  id: string;
  branch: string; // <-- NEW: Added branch identifier
  day: string;
  startTime: string;
  endTime: string;
  subject: string;
  room: string;
  instructor: string;
  type: 'lecture' | 'lab' | 'tutorial';
  color: string;
}

// --- Data Arrays ---
const branches = [
  'AI',
  'Data Science',
  'CS Core',
  'CS Gaming',
  'IoT',
  'ECE Core',
]; // <-- NEW: Branches list
const days = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];
const timeSlots = [
  '9:00',
  '10:00',
  '11:00',
  '12:00',
  '1:00',
  '2:00',
  '3:00',
  '4:00',
  '5:00',
];
const timeSlotsForGrid = [
  '9:00',
  '10:00',
  '11:00',
  '12:00',
  '1:00',
  '2:00',
  '3:00',
  '4:00',
  '5:00',
  '6:00',
]; // Extended for end times
const classTypes: TimeSlot['type'][] = ['lecture', 'lab', 'tutorial'];
const colorOptions = [
  'bg-blue-500',
  'bg-green-500',
  'bg-purple-500',
  'bg-orange-500',
  'bg-pink-500',
  'bg-cyan-500',
  'bg-indigo-500',
  'bg-teal-500',
  'bg-red-500',
  'bg-yellow-500',
];

// --- UPDATED: More Populated Sample Schedule Data ---
const initialSchedule: TimeSlot[] = [
  // --- AI Branch ---
  {
    id: 'ai-1',
    branch: 'AI',
    day: 'Monday',
    startTime: '9:00',
    endTime: '11:00',
    subject: 'Intro to AI',
    room: 'A-101',
    instructor: 'Dr. Turing',
    type: 'lecture',
    color: 'bg-blue-500',
  },
  {
    id: 'ai-2',
    branch: 'AI',
    day: 'Monday',
    startTime: '2:00',
    endTime: '4:00',
    subject: 'Python for AI Lab',
    room: 'Lab-A',
    instructor: 'Mr. Babbage',
    type: 'lab',
    color: 'bg-blue-700',
  },
  {
    id: 'ai-tue',
    branch: 'AI',
    day: 'Tuesday',
    startTime: '10:00',
    endTime: '12:00',
    subject: 'Linear Algebra',
    room: 'A-102',
    instructor: 'Prof. Hamilton',
    type: 'lecture',
    color: 'bg-blue-500',
  },
  {
    id: 'ai-3',
    branch: 'AI',
    day: 'Wednesday',
    startTime: '10:00',
    endTime: '12:00',
    subject: 'Machine Learning Basics',
    room: 'A-101',
    instructor: 'Dr. Turing',
    type: 'lecture',
    color: 'bg-blue-500',
  },
  {
    id: 'ai-thu',
    branch: 'AI',
    day: 'Thursday',
    startTime: '1:00',
    endTime: '3:00',
    subject: 'NLP Fundamentals',
    room: 'A-103',
    instructor: 'Dr. Chomsky',
    type: 'lecture',
    color: 'bg-blue-500',
  },
  {
    id: 'ai-thu-lab',
    branch: 'AI',
    day: 'Thursday',
    startTime: '3:00',
    endTime: '5:00',
    subject: 'ML Frameworks Lab',
    room: 'Lab-A',
    instructor: 'Mr. Babbage',
    type: 'lab',
    color: 'bg-blue-700',
  },
  {
    id: 'ai-4',
    branch: 'AI',
    day: 'Friday',
    startTime: '1:00',
    endTime: '3:00',
    subject: 'AI Ethics',
    room: 'A-102',
    instructor: 'Prof. Lovelace',
    type: 'tutorial',
    color: 'bg-blue-300',
  },

  // --- Data Science Branch ---
  {
    id: 'ds-mon',
    branch: 'Data Science',
    day: 'Monday',
    startTime: '11:00',
    endTime: '1:00',
    subject: 'Calculus for DS',
    room: 'B-202',
    instructor: 'Prof. Newton',
    type: 'lecture',
    color: 'bg-green-500',
  },
  {
    id: 'ds-1',
    branch: 'Data Science',
    day: 'Tuesday',
    startTime: '10:00',
    endTime: '12:00',
    subject: 'Statistics Fundamentals',
    room: 'B-201',
    instructor: 'Dr. Fisher',
    type: 'lecture',
    color: 'bg-green-500',
  },
  {
    id: 'ds-2',
    branch: 'Data Science',
    day: 'Tuesday',
    startTime: '3:00',
    endTime: '5:00',
    subject: 'R Programming Lab',
    room: 'Lab-B',
    instructor: 'Ms. Gosset',
    type: 'lab',
    color: 'bg-green-700',
  },
  {
    id: 'ds-wed',
    branch: 'Data Science',
    day: 'Wednesday',
    startTime: '9:00',
    endTime: '11:00',
    subject: 'Database Systems',
    room: 'B-201',
    instructor: 'Dr. Codd',
    type: 'lecture',
    color: 'bg-green-500',
  },
  {
    id: 'ds-3',
    branch: 'Data Science',
    day: 'Thursday',
    startTime: '9:00',
    endTime: '11:00',
    subject: 'Data Visualization',
    room: 'B-202',
    instructor: 'Dr. Nightingale',
    type: 'lecture',
    color: 'bg-green-500',
  },
  {
    id: 'ds-4',
    branch: 'Data Science',
    day: 'Thursday',
    startTime: '1:00',
    endTime: '2:00',
    subject: 'Data Cleaning Tutorial',
    room: 'B-201',
    instructor: 'Ms. Gosset',
    type: 'tutorial',
    color: 'bg-green-300',
  },
  {
    id: 'ds-fri',
    branch: 'Data Science',
    day: 'Friday',
    startTime: '10:00',
    endTime: '1:00',
    subject: 'SQL Lab',
    room: 'Lab-B',
    instructor: 'Dr. Codd',
    type: 'lab',
    color: 'bg-green-700',
  },

  // --- CS Core Branch ---
  {
    id: 'cs-1',
    branch: 'CS Core',
    day: 'Monday',
    startTime: '9:00',
    endTime: '10:00',
    subject: 'Data Structures',
    room: 'C-301',
    instructor: 'Dr. Sharma',
    type: 'lecture',
    color: 'bg-purple-500',
  },
  {
    id: 'cs-2',
    branch: 'CS Core',
    day: 'Monday',
    startTime: '10:00',
    endTime: '11:00',
    subject: 'Computer Networks',
    room: 'C-302',
    instructor: 'Prof. Kumar',
    type: 'lecture',
    color: 'bg-purple-700',
  },
  {
    id: 'cs-mon-lab',
    branch: 'CS Core',
    day: 'Monday',
    startTime: '2:00',
    endTime: '5:00',
    subject: 'Networking Lab',
    room: 'Lab-C',
    instructor: 'Prof. Kumar',
    type: 'lab',
    color: 'bg-purple-300',
  },
  {
    id: 'cs-3',
    branch: 'CS Core',
    day: 'Tuesday',
    startTime: '9:00',
    endTime: '10:00',
    subject: 'Operating Systems',
    room: 'C-303',
    instructor: 'Dr. Singh',
    type: 'lecture',
    color: 'bg-purple-500',
  },
  {
    id: 'cs-tue',
    branch: 'CS Core',
    day: 'Tuesday',
    startTime: '11:00',
    endTime: '12:00',
    subject: 'Discrete Maths',
    room: 'C-301',
    instructor: 'Prof. Euclid',
    type: 'lecture',
    color: 'bg-purple-700',
  },
  {
    id: 'cs-4',
    branch: 'CS Core',
    day: 'Wednesday',
    startTime: '11:00',
    endTime: '1:00',
    subject: 'Algorithms Lab',
    room: 'Lab-C',
    instructor: 'Dr. Sharma',
    type: 'lab',
    color: 'bg-purple-300',
  },
  {
    id: 'cs-thu',
    branch: 'CS Core',
    day: 'Thursday',
    startTime: '10:00',
    endTime: '12:00',
    subject: 'Theory of Computation',
    room: 'C-302',
    instructor: 'Dr. Gödel',
    type: 'lecture',
    color: 'bg-purple-500',
  },
  {
    id: 'cs-fri',
    branch: 'CS Core',
    day: 'Friday',
    startTime: '9:00',
    endTime: '11:00',
    subject: 'Compiler Design',
    room: 'C-303',
    instructor: 'Dr. Aho',
    type: 'lecture',
    color: 'bg-purple-700',
  },

  // --- CS Gaming Branch ---
  {
    id: 'game-1',
    branch: 'CS Gaming',
    day: 'Monday',
    startTime: '11:00',
    endTime: '1:00',
    subject: 'Game Design Principles',
    room: 'G-401',
    instructor: 'Prof. Wright',
    type: 'lecture',
    color: 'bg-orange-500',
  },
  {
    id: 'game-tue',
    branch: 'CS Gaming',
    day: 'Tuesday',
    startTime: '1:00',
    endTime: '3:00',
    subject: 'Intro to 3D Modeling',
    room: 'G-402',
    instructor: 'Ms. Pixar',
    type: 'lecture',
    color: 'bg-orange-500',
  },
  {
    id: 'game-2',
    branch: 'CS Gaming',
    day: 'Wednesday',
    startTime: '1:00',
    endTime: '4:00',
    subject: 'Unity Engine Lab',
    room: 'Lab-G',
    instructor: 'Mr. Carmack',
    type: 'lab',
    color: 'bg-orange-700',
  },
  {
    id: 'game-thu',
    branch: 'CS Gaming',
    day: 'Thursday',
    startTime: '11:00',
    endTime: '1:00',
    subject: 'Game Physics',
    room: 'G-401',
    instructor: 'Dr. Newton',
    type: 'lecture',
    color: 'bg-orange-500',
  },
  {
    id: 'game-thu-lab',
    branch: 'CS Gaming',
    day: 'Thursday',
    startTime: '2:00',
    endTime: '5:00',
    subject: 'Modeling Lab',
    room: 'Lab-G',
    instructor: 'Ms. Pixar',
    type: 'lab',
    color: 'bg-orange-700',
  },
  {
    id: 'game-3',
    branch: 'CS Gaming',
    day: 'Friday',
    startTime: '9:00',
    endTime: '11:00',
    subject: 'Graphics Programming',
    room: 'G-402',
    instructor: 'Dr. Miyamoto',
    type: 'lecture',
    color: 'bg-orange-500',
  },

  // --- IoT Branch ---
  {
    id: 'iot-mon',
    branch: 'IoT',
    day: 'Monday',
    startTime: '10:00',
    endTime: '12:00',
    subject: 'Circuit Theory',
    room: 'IOT-501',
    instructor: 'Prof. Kirchhoff',
    type: 'lecture',
    color: 'bg-pink-500',
  },
  {
    id: 'iot-1',
    branch: 'IoT',
    day: 'Tuesday',
    startTime: '1:00',
    endTime: '3:00',
    subject: 'Embedded Systems',
    room: 'IOT-501',
    instructor: 'Dr. Bell',
    type: 'lecture',
    color: 'bg-pink-500',
  },
  {
    id: 'iot-wed',
    branch: 'IoT',
    day: 'Wednesday',
    startTime: '2:00',
    endTime: '4:00',
    subject: 'Wireless Communication',
    room: 'IOT-502',
    instructor: 'Dr. Marconi',
    type: 'lecture',
    color: 'bg-pink-500',
  },
  {
    id: 'iot-wed-lab',
    branch: 'IoT',
    day: 'Wednesday',
    startTime: '4:00',
    endTime: '6:00',
    subject: 'Microcontroller Lab',
    room: 'Lab-IOT',
    instructor: 'Ms. Lamarr',
    type: 'lab',
    color: 'bg-pink-700',
  }, // Ends at 6:00
  {
    id: 'iot-2',
    branch: 'IoT',
    day: 'Thursday',
    startTime: '10:00',
    endTime: '1:00',
    subject: 'Sensor Networks Lab',
    room: 'Lab-IOT',
    instructor: 'Ms. Lamarr',
    type: 'lab',
    color: 'bg-pink-700',
  },
  {
    id: 'iot-3',
    branch: 'IoT',
    day: 'Friday',
    startTime: '2:00',
    endTime: '4:00',
    subject: 'IoT Security',
    room: 'IOT-502',
    instructor: 'Dr. Bell',
    type: 'tutorial',
    color: 'bg-pink-300',
  },

  // --- ECE Core Branch ---
  {
    id: 'ece-1',
    branch: 'ECE Core',
    day: 'Monday',
    startTime: '1:00',
    endTime: '3:00',
    subject: 'Digital Circuits',
    room: 'E-601',
    instructor: 'Prof. Ohm',
    type: 'lecture',
    color: 'bg-cyan-500',
  },
  {
    id: 'ece-tue',
    branch: 'ECE Core',
    day: 'Tuesday',
    startTime: '11:00',
    endTime: '1:00',
    subject: 'Electromagnetic Fields',
    room: 'E-602',
    instructor: 'Dr. Maxwell',
    type: 'lecture',
    color: 'bg-cyan-500',
  },
  {
    id: 'ece-tue-lab',
    branch: 'ECE Core',
    day: 'Tuesday',
    startTime: '3:00',
    endTime: '5:00',
    subject: 'Digital Logic Lab',
    room: 'Lab-E',
    instructor: 'Prof. Ohm',
    type: 'lab',
    color: 'bg-cyan-700',
  },
  {
    id: 'ece-2',
    branch: 'ECE Core',
    day: 'Wednesday',
    startTime: '9:00',
    endTime: '12:00',
    subject: 'Analog Electronics Lab',
    room: 'Lab-E',
    instructor: 'Dr. Faraday',
    type: 'lab',
    color: 'bg-cyan-700',
  },
  {
    id: 'ece-3',
    branch: 'ECE Core',
    day: 'Thursday',
    startTime: '2:00',
    endTime: '4:00',
    subject: 'Signals & Systems',
    room: 'E-602',
    instructor: 'Prof. Fourier',
    type: 'lecture',
    color: 'bg-cyan-500',
  },
  {
    id: 'ece-fri',
    branch: 'ECE Core',
    day: 'Friday',
    startTime: '11:00',
    endTime: '1:00',
    subject: 'Communication Systems',
    room: 'E-601',
    instructor: 'Dr. Shannon',
    type: 'lecture',
    color: 'bg-cyan-500',
  },

  // More Overlaps for Occupancy Chart
  {
    id: 'overlap-2',
    branch: 'AI',
    day: 'Wednesday',
    startTime: '10:00',
    endTime: '11:00',
    subject: 'Overlap ML',
    room: 'A-101',
    instructor: 'Tester 2',
    type: 'lecture',
    color: 'bg-red-700',
  },
  {
    id: 'overlap-3',
    branch: 'Data Science',
    day: 'Thursday',
    startTime: '9:00',
    endTime: '10:00',
    subject: 'Overlap Viz',
    room: 'B-202',
    instructor: 'Tester 3',
    type: 'lecture',
    color: 'bg-red-500',
  },
];

// --- Helper function to parse time (handles PM) --- Moved outside components
const parseTime = (time: string): number => {
  let [hour] = time.split(':').map(Number);
  // Assumes 1-8 are PM, 9-12 are AM/Noon
  if (hour < 9) {
    // Treat times 1:00 through 8:00 as PM
    hour += 12;
  }
  return hour;
};

// --- Gemini API Helper ---
const callGeminiApi = async (payload: object, model: string, retries = 3) => {
  // The apiUrl will have key= which is fine, Canvas intercepts fetch
  // *** Ensure the correct API endpoint structure ***
  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
  let attempt = 0;
  while (attempt < retries) {
    try {
      console.log(
        `Calling Gemini API (Attempt ${attempt + 1}):`,
        JSON.stringify(payload)
      ); // Log payload
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        // Log more detailed error from API if possible
        const errorBody = await response.text();
        console.error(
          `API Error ${response.status}: ${response.statusText}`,
          errorBody
        );
        // Throw specific error for 400
        if (response.status === 400) {
          throw new Error(
            `API Error 400: Bad Request. Check payload structure/content. Details: ${errorBody}`
          );
        }
        throw new Error(`API Error ${response.status}: ${response.statusText}`);
      }
      const result = await response.json();
      console.log('Gemini API Response:', JSON.stringify(result)); // Log successful response
      return result;
    } catch (error: any) {
      // Catch specific error type
      console.error(
        `Gemini API call failed (Attempt ${attempt + 1}/${retries}):`,
        error
      ); // Log error with attempt count
      attempt++;
      if (attempt >= retries) {
        // Log final failure
        console.error(
          `Gemini API call failed permanently after ${retries} attempts.`
        );
        throw error; // Re-throw the error after logging
      }
      const delay = Math.pow(2, attempt) * 1000 + Math.random() * 1000;
      console.log(`Retrying in ${Math.round(delay / 1000)}s...`); // Log retry delay
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
  // Should not be reached if retries > 0, but satisfies TypeScript
  throw new Error('Gemini API call failed after multiple retries.');
};

// --- Add/Edit Modal Component ---
interface AddEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (slotData: Omit<TimeSlot, 'id'>, id?: string) => void;
  initialData: TimeSlot | null;
  selectedDay: string;
  selectedBranch: string; // <-- Pass selected branch
}

type FormData = Omit<TimeSlot, 'id'>;

const AddEditModal: React.FC<AddEditModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData,
  selectedDay,
  selectedBranch, // <-- Use selected branch
}) => {
  const [formData, setFormData] = useState<FormData>(() =>
    initialData
      ? initialData
      : {
          branch: selectedBranch, // <-- Set initial branch
          day: selectedDay,
          startTime: '9:00',
          endTime: '10:00',
          subject: '',
          room: '',
          instructor: '',
          type: 'lecture',
          color: colorOptions[0],
        }
  );

  // --- AI Feature State ---
  const [smartPrompt, setSmartPrompt] = useState('');
  const [isParsing, setIsParsing] = useState(false);
  const [parseError, setParseError] = useState('');
  // ---

  useEffect(() => {
    // Populate form when initialData (for editing) or isOpen changes
    if (isOpen) {
      if (initialData) {
        setFormData(initialData);
      } else {
        // Reset for "Add" mode
        setFormData({
          branch: selectedBranch, // <-- Reset with current branch
          day: selectedDay,
          startTime: '9:00',
          endTime: '10:00',
          subject: '',
          room: '',
          instructor: '',
          type: 'lecture',
          color: colorOptions[0],
        });
      }
      // Reset AI fields
      setSmartPrompt('');
      setParseError('');
      setIsParsing(false);
    }
  }, [initialData, isOpen, selectedDay, selectedBranch]); // <-- Add selectedBranch dependency

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData, initialData?.id);
  };

  // --- AI Parse Handler ---
  const handleAiParse = async () => {
    if (!smartPrompt) return;

    setIsParsing(true);
    setParseError('');

    const systemPrompt = `You are an expert schedule parser. Extract the following information from the user's text.
    The current selected day is ${selectedDay}. Use this as the default if no day is mentioned.
    The current selected branch is ${selectedBranch}. Use this as the default branch.
    All times are in 12-hour format (e.g., 2 PM is '2:00', 9 AM is '9:00').
    Only use the provided days: ${days.join(', ')}.
    Only use the provided class types: ${classTypes.join(', ')}.
    Only use the provided branches: ${branches.join(', ')}.
    If a field is not mentioned, leave it empty.`;

    const schema = {
      type: 'OBJECT',
      properties: {
        branch: { type: 'STRING', enum: branches }, // <-- Add branch to schema
        day: { type: 'STRING', enum: days },
        startTime: {
          type: 'STRING',
          description: "Time in H:MM format, e.g., '9:00', '2:00'",
        },
        endTime: {
          type: 'STRING',
          description: "Time in H:MM format, e.g., '10:00', '5:00'",
        },
        subject: { type: 'STRING' },
        room: { type: 'STRING' },
        instructor: { type: 'STRING' },
        type: { type: 'STRING', enum: classTypes },
      },
      // Add required fields if necessary for schema validation by API
      // required: ['subject', 'startTime', 'endTime', 'day', 'branch']
    };

    const payload = {
      contents: [
        { parts: [{ text: `Parse this schedule entry: "${smartPrompt}"` }] },
      ],
      systemInstruction: { parts: [{ text: systemPrompt }] },
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: schema,
      },
    };

    try {
      // *** Use the correct model name ***
      const result = await callGeminiApi(
        payload,
        'gemini-2.5-flash-preview-09-2025'
      );
      const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
      const finishReason = result?.candidates?.[0]?.finishReason;
      if (
        finishReason &&
        finishReason !== 'STOP' &&
        finishReason !== 'MAX_TOKENS'
      ) {
        console.warn(
          'AI parse finished unexpectedly:',
          finishReason,
          result?.candidates?.[0]?.safetyRatings
        );
        if (finishReason === 'SAFETY') {
          throw new Error('Content blocked due to safety settings.');
        } else if (finishReason === 'RECITATION') {
          throw new Error('Response blocked due to recitation violation.');
        } else {
          throw new Error(`Generation stopped: ${finishReason}`);
        }
      }

      if (!text) {
        console.error('Unexpected AI response structure for parse:', result);
        throw new Error('AI response format incorrect or empty.');
      } else {
        const parsedJson = JSON.parse(text);
        setFormData((prev) => ({
          ...prev,
          branch: parsedJson.branch || prev.branch,
          day: parsedJson.day || prev.day,
          startTime: parsedJson.startTime || prev.startTime,
          endTime: parsedJson.endTime || prev.endTime,
          subject: parsedJson.subject || prev.subject,
          room: parsedJson.room || prev.room,
          instructor: parsedJson.instructor || prev.instructor,
          type: parsedJson.type || prev.type,
        }));
      }
    } catch (error: any) {
      console.error('AI Parse Error:', error);
      setParseError(
        `Could not parse: ${
          error.message || 'Unknown error'
        }. Check console logs and payload.`
      );
    } finally {
      setIsParsing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={{ duration: 0.2 }}
        className="relative w-full max-w-lg rounded-xl bg-white p-6 shadow-xl dark:bg-gray-800"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white"
        >
          <XMarkIcon className="h-6 w-6" />
        </button>
        <h2 className="mb-6 text-xl font-bold text-gray-900 dark:text-white">
          {initialData ? 'Edit Class' : 'Add New Class'}
        </h2>

        {/* --- AI Parse Section --- */}
        <div className="space-y-2 mb-4">
          <label
            htmlFor="smartPrompt"
            className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
          >
            Smart Parse
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              name="smartPrompt"
              id="smartPrompt"
              value={smartPrompt}
              onChange={(e) => setSmartPrompt(e.target.value)}
              placeholder="e.g., DSA lecture 9-10 in Room 301"
              className="w-full rounded-lg border-gray-300 bg-gray-50 p-2.5 text-gray-900 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400"
            />
            <button
              type="button"
              onClick={handleAiParse}
              disabled={isParsing}
              className="flex-shrink-0 flex items-center justify-center rounded-lg bg-indigo-100 px-3 py-2 text-indigo-700 transition hover:bg-indigo-200 disabled:opacity-50 dark:bg-indigo-900/50 dark:text-indigo-300 dark:hover:bg-indigo-900"
            >
              {isParsing ? (
                <div className="w-5 h-5 border-2 border-t-transparent border-indigo-500 rounded-full animate-spin" />
              ) : (
                <SparklesIcon className="w-5 h-5" />
              )}
            </button>
          </div>
          {parseError && <p className="text-xs text-red-500">{parseError}</p>}
        </div>

        <div className="flex items-center gap-2 mb-4">
          <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
          <span className="text-xs text-gray-500">OR</span>
          <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
        </div>
        {/* --- End AI Parse Section --- */}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* --- ADD Branch Selector to Form --- */}
          <div>
            <label
              htmlFor="branch"
              className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Branch
            </label>
            <select
              name="branch"
              id="branch"
              value={formData.branch}
              onChange={handleChange}
              required
              className="w-full rounded-lg border-gray-300 bg-gray-50 p-2.5 text-gray-900 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            >
              {branches.map((branch) => (
                <option key={branch} value={branch}>
                  {branch}
                </option>
              ))}
            </select>
          </div>
          {/* --- --- */}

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
                required
                className="w-full rounded-lg border-gray-300 bg-gray-50 p-2.5 text-gray-900 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400"
              />
            </div>
            <div>
              <label
                htmlFor="instructor"
                className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Instructor
              </label>
              <input
                type="text"
                name="instructor"
                id="instructor"
                value={formData.instructor}
                onChange={handleChange}
                className="w-full rounded-lg border-gray-300 bg-gray-50 p-2.5 text-gray-900 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="room"
                className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Room / Lab
              </label>
              <input
                type="text"
                name="room"
                id="room"
                value={formData.room}
                onChange={handleChange}
                className="w-full rounded-lg border-gray-300 bg-gray-50 p-2.5 text-gray-900 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400"
              />
            </div>
            <div>
              <label
                htmlFor="day"
                className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Day
              </label>
              <select
                name="day"
                id="day"
                value={formData.day}
                onChange={handleChange}
                className="w-full rounded-lg border-gray-300 bg-gray-50 p-2.5 text-gray-900 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              >
                {days.map((day) => (
                  <option key={day} value={day}>
                    {day}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="startTime"
                className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Start Time
              </label>
              <select
                name="startTime"
                id="startTime"
                value={formData.startTime}
                onChange={handleChange}
                className="w-full rounded-lg border-gray-300 bg-gray-50 p-2.5 text-gray-900 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              >
                {timeSlots.map((time) => (
                  <option key={time} value={time}>
                    {time}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="endTime"
                className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                End Time
              </label>
              <select
                name="endTime"
                id="endTime"
                value={formData.endTime}
                onChange={handleChange}
                className="w-full rounded-lg border-gray-300 bg-gray-50 p-2.5 text-gray-900 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              >
                {/* Filter out times before or at start time */}
                {timeSlotsForGrid // Use extended list for end times
                  .map((time) => ({
                    time,
                    sort:
                      parseInt(time.split(':')[0]) +
                      (parseInt(time.split(':')[0]) < 9 ? 12 : 0),
                  }))
                  .filter(
                    (t) =>
                      t.sort >
                      parseInt(formData.startTime.split(':')[0]) +
                        (parseInt(formData.startTime.split(':')[0]) < 9
                          ? 12
                          : 0)
                  )
                  .map((t) => (
                    <option key={t.time} value={t.time}>
                      {t.time}
                    </option>
                  ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="type"
                className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Class Type
              </label>
              <select
                name="type"
                id="type"
                value={formData.type}
                onChange={handleChange}
                className="w-full rounded-lg border-gray-300 bg-gray-50 p-2.5 text-gray-900 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              >
                {classTypes.map((type) => (
                  <option key={type} value={type} className="capitalize">
                    {type}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="color"
                className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Color
              </label>
              <select
                name="color"
                id="color"
                value={formData.color}
                onChange={handleChange}
                className="w-full rounded-lg border-gray-300 bg-gray-50 p-2.5 text-gray-900 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              >
                {colorOptions.map((color) => (
                  <option key={color} value={color}>
                    {color.split('-')[1]} {/* Show color name */}
                  </option>
                ))}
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
              className="flex items-center rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2 text-sm font-medium text-white shadow-md transition hover:from-indigo-700 hover:to-purple-700"
            >
              <PlusIcon className="mr-1 h-5 w-5" />
              Save Class
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

// --- Delete Confirmation Modal ---
// ... (DeleteConfirmModal component remains unchanged) ...
interface DeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  slot: TimeSlot | null;
}

const DeleteConfirmModal: React.FC<DeleteModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  slot,
}) => {
  if (!isOpen || !slot) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={{ duration: 0.2 }}
        className="relative w-full max-w-sm rounded-xl bg-white p-6 shadow-xl dark:bg-gray-800"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start">
          <div className="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30 sm:mx-0 sm:h-10 sm:w-10">
            <ExclamationTriangleIcon
              className="h-6 w-6 text-red-600 dark:text-red-400"
              aria-hidden="true"
            />
          </div>
          <div className="ml-4 mt-0 text-left">
            <h3
              className="text-lg font-medium leading-6 text-gray-900 dark:text-white"
              id="modal-title"
            >
              Delete Class
            </h3>
            <div className="mt-2">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Are you sure you want to delete the class "
                <strong>{slot.subject}</strong>"? This action cannot be undone.
              </p>
            </div>
          </div>
        </div>
        <div className="mt-5 flex flex-row-reverse gap-3">
          <button
            type="button"
            className="flex-1 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-red-700 sm:flex-initial"
            onClick={onConfirm}
          >
            Delete
          </button>
          <button
            type="button"
            className="flex-1 rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-200 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500 sm:flex-initial"
            onClick={onClose}
          >
            Cancel
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

// --- AI Study Tips Modal ---
// ... (StudyTipsModal component remains unchanged) ...
interface StudyTipsModalProps {
  isOpen: boolean;
  onClose: () => void;
  content: string;
  isLoading: boolean;
}

const StudyTipsModal: React.FC<StudyTipsModalProps> = ({
  isOpen,
  onClose,
  content,
  isLoading,
}) => {
  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={{ duration: 0.2 }}
        className="relative w-full max-w-lg rounded-xl bg-white p-6 shadow-xl dark:bg-gray-800"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white"
        >
          <XMarkIcon className="h-6 w-6" />
        </button>
        <div className="flex items-center mb-4">
          <SparklesIcon className="h-6 w-6 text-indigo-500 mr-2" />
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            AI Study Tips
          </h2>
        </div>
        <div className="max-h-[60vh] overflow-y-auto pr-2">
          {isLoading ? (
            <div className="flex justify-center items-center h-32">
              <div className="w-8 h-8 border-4 border-t-transparent border-indigo-500 rounded-full animate-spin" />
            </div>
          ) : // Display error messages directly if content indicates an error
          content.startsWith('Could not load') ? (
            <p className="text-sm text-red-600 dark:text-red-400">{content}</p>
          ) : (
            <div
              className="prose prose-sm dark:prose-invert max-w-none"
              dangerouslySetInnerHTML={{
                __html: content
                  .replace(/\n/g, '<br />')
                  .replace(/[*|-]\s/g, '&bull; '), // Handle '*' or '-' bullets
              }}
            />
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

// --- AI Weekly Goals Component ---
interface AiWeeklyGoalsProps {
  schedule: TimeSlot[];
  onGenerate: () => void;
  goals: string;
  isLoading: boolean;
}

const AiWeeklyGoals: React.FC<AiWeeklyGoalsProps> = ({
  schedule,
  onGenerate,
  goals,
  isLoading,
}) => {
  const [generated, setGenerated] = useState(false);

  useEffect(() => {
    // Reset generated state if goals become empty (e.g., error or new generation)
    if (!goals) {
      setGenerated(false);
    } else if (goals && !isLoading) {
      setGenerated(true); // Mark as generated once loading finishes and goals exist
    }
  }, [goals, isLoading]);

  const handleGenerate = () => {
    onGenerate();
    // Don't setGenerated(true) here, wait for loading to finish
  };

  // Simple parser for bullet points
  const formatGoals = (text: string) => {
    // Handle potential error messages
    if (text.startsWith('Could not load')) {
      return []; // Return empty array for error messages
    }
    return text
      .split('\n')
      .filter((line) => line.trim().length > 0)
      .map((line) => line.replace(/^[*-]?\s*/, '')) // Remove bullets
      .filter((line) => line.trim().length > 0); // Filter empty lines again
  };

  const goalList = formatGoals(goals);
  const isError = goals.startsWith('Could not load');

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: 0.5 }} // New delay
      className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800"
    >
      <div className="flex items-center mb-4">
        <SparklesIcon className="h-6 w-6 text-purple-500 mr-2" />
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          AI Weekly Goals
        </h2>
      </div>

      {/* Show button if not currently loading AND (either never generated OR there was an error) */}
      {!isLoading && (!generated || isError) && (
        <div className="text-center">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            Get AI-powered suggestions for the week based on your schedule.
          </p>
          <button
            onClick={handleGenerate}
            className="flex w-full items-center justify-center rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2 text-sm font-medium text-white shadow-md transition hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50"
            disabled={isLoading}
          >
            <SparklesIcon className="w-5 h-5 mr-2" />
            {isError ? 'Retry Generating Goals' : 'Generate Goals'}
          </button>
          {isError && <p className="mt-2 text-xs text-red-500">{goals}</p>}
        </div>
      )}

      {isLoading && (
        <div className="flex justify-center items-center h-24">
          <div className="w-8 h-8 border-4 border-t-transparent border-indigo-500 rounded-full animate-spin" />
        </div>
      )}

      {/* Show goals if not loading, goals exist, and it's not an error message */}
      {!isLoading && goals && !isError && (
        <div className="space-y-3">
          {goalList.length > 0 ? (
            goalList.map((goal, index) => (
              <div key={index} className="flex items-start gap-3">
                <CheckCircleIcon className="h-5 w-5 flex-shrink-0 text-green-500" />
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  {goal}
                </p>
              </div>
              // Display a message if AI returned empty but valid response
            ))
          ) : (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              AI analysis complete, but no specific goals generated for this
              schedule.
            </p>
          )}
          {/* Add a button to regenerate */}
          <button
            onClick={handleGenerate}
            className="mt-4 flex w-full items-center justify-center rounded-lg border border-indigo-300 px-4 py-2 text-sm font-medium text-indigo-700 transition hover:bg-indigo-50 dark:border-indigo-700 dark:text-indigo-300 dark:hover:bg-indigo-900/50"
            disabled={isLoading}
          >
            <SparklesIcon className="w-5 h-5 mr-2" />
            Regenerate Goals
          </button>
        </div>
      )}
    </motion.div>
  );
};

// --- Occupancy Chart Component ---
interface OccupancyChartProps {
  schedule: TimeSlot[]; // Full schedule for all branches
  selectedDay: string;
}

const OccupancyChart: React.FC<OccupancyChartProps> = ({
  schedule,
  selectedDay,
}) => {
  // 1. Get all unique rooms from the entire schedule
  const allRooms = Array.from(
    new Set(schedule.map((slot) => slot.room))
  ).sort();
  if (allRooms.length === 0) {
    return (
      <p className="text-center text-sm text-gray-500 dark:text-gray-400">
        No room data available.
      </p>
    );
  }

  // 2. Filter lectures for the selected day
  const lecturesToday = schedule.filter(
    (slot) => slot.day === selectedDay && slot.type === 'lecture'
  );

  // 3. Create occupancy data structure: rooms -> time -> occupied (boolean/count)
  const occupancyData: { [room: string]: { [time: string]: number } } = {};
  allRooms.forEach((room) => {
    occupancyData[room] = {};
    timeSlotsForGrid.slice(0, -1).forEach((time) => {
      // Initialize all slots to 0
      occupancyData[room][time] = 0;
    });
  });

  // Helper to get time slots between start and end - USES GLOBAL parseTime
  const getTimeSlotsBetween = (
    startTime: string,
    endTime: string
  ): string[] => {
    const slots: string[] = [];
    const startHour = parseTime(startTime);
    const endHour = parseTime(endTime);
    for (let hour = startHour; hour < endHour; hour++) {
      let displayHour = hour > 12 ? hour - 12 : hour;
      // Handle 12 AM/PM correctly for display
      if (hour === 12) displayHour = 12; // Noon should be 12
      if (hour === 0) displayHour = 12; // Midnight (unlikely but safe)
      const displayTime = `${displayHour}:00`;
      if (timeSlots.includes(displayTime)) {
        // Ensure it's a valid slot in our list
        slots.push(displayTime);
      }
    }
    return slots;
  };

  // Populate occupancy data
  lecturesToday.forEach((lecture) => {
    const slots = getTimeSlotsBetween(lecture.startTime, lecture.endTime);
    if (occupancyData[lecture.room]) {
      // Check if room exists
      slots.forEach((time) => {
        if (occupancyData[lecture.room][time] !== undefined) {
          occupancyData[lecture.room][time]++; // Increment count
        }
      });
    }
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }} // Adjusted delay
      className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800 overflow-x-auto"
    >
      <div className="flex items-center mb-4">
        <BuildingOffice2Icon className="h-6 w-6 text-green-500 mr-2" />
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          Room Occupancy ({selectedDay} Lectures)
        </h2>
      </div>
      <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700 border border-gray-200 dark:border-gray-700">
        <thead className="bg-gray-50 dark:bg-gray-700/50">
          <tr>
            <th className="sticky left-0 bg-gray-50 dark:bg-gray-700/50 px-3 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider z-10">
              Room
            </th>
            {timeSlots.map((time) => (
              <th
                key={time}
                className="px-3 py-2 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap"
              >
                {time}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
          {allRooms.map((room) => (
            <tr key={room}>
              <td className="sticky left-0 bg-white dark:bg-gray-800 px-3 py-2 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white z-10">
                {room}
              </td>
              {timeSlots.map((time) => {
                const occupancyCount = occupancyData[room]?.[time] ?? 0;
                let bgColor = 'bg-white dark:bg-gray-800';
                if (occupancyCount === 1) {
                  bgColor = 'bg-green-200 dark:bg-green-800/50';
                } else if (occupancyCount > 1) {
                  bgColor = 'bg-red-300 dark:bg-red-700/60'; // Indicate conflict/overlap
                }
                return (
                  <td
                    key={`${room}-${time}`}
                    className={`px-3 py-2 text-center text-xs ${bgColor} transition-colors duration-200`}
                  >
                    {occupancyCount > 1 ? (
                      <span
                        title={`${occupancyCount} classes scheduled`}
                        className="font-bold text-red-700 dark:text-red-300"
                      >
                        {occupancyCount}
                      </span>
                    ) : occupancyCount === 1 ? (
                      <span
                        title="Occupied"
                        className="text-green-700 dark:text-green-300"
                      >
                        &bull;
                      </span>
                    ) : (
                      <span className="text-gray-300 dark:text-gray-600">
                        -
                      </span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex justify-end gap-4 mt-3 text-xs text-gray-500 dark:text-gray-400">
        <span>Key:</span>
        <span className="flex items-center">
          <span className="w-2 h-2 rounded-full bg-green-200 dark:bg-green-800/50 mr-1"></span>{' '}
          Occupied
        </span>
        <span className="flex items-center">
          <span className="w-2 h-2 rounded-full bg-red-300 dark:bg-red-700/60 mr-1"></span>{' '}
          Multiple Classes
        </span>
      </div>
    </motion.div>
  );
};

// --- Main Timetable Component ---
const Timetable = () => {
  const [selectedBranch, setSelectedBranch] = useState(branches[0]);
  const [selectedDay, setSelectedDay] = useState('Monday');
  const [showAddModal, setShowAddModal] = useState(false);

  // --- State for dynamic data ---
  const [schedule, setSchedule] = useState<TimeSlot[]>(initialSchedule);
  const [editingSlot, setEditingSlot] = useState<TimeSlot | null>(null);
  const [deletingSlot, setDeletingSlot] = useState<TimeSlot | null>(null);

  // --- State for AI Study Tips ---
  const [showStudyTipsModal, setShowStudyTipsModal] = useState(false);
  const [studyTipsContent, setStudyTipsContent] = useState('');
  const [isLoadingStudyTips, setIsLoadingStudyTips] = useState(false);

  // --- State for AI Weekly Goals ---
  const [weeklyGoals, setWeeklyGoals] = useState('');
  const [isLoadingWeeklyGoals, setIsLoadingWeeklyGoals] = useState(false);
  // ---

  // --- Filter schedule based on selected branch AND day ---
  const branchSchedule = schedule.filter(
    (slot) => slot.branch === selectedBranch
  );
  const todaySchedule = branchSchedule.filter(
    (slot) => slot.day === selectedDay
  );
  // ---

  const getSlotPosition = (startTime: string, endTime: string) => {
    const start = parseTime(startTime); // Uses global parseTime
    const end = parseTime(endTime); // Uses global parseTime

    const endHourForCalc = end <= start ? end + 12 : end;

    if (isNaN(start) || isNaN(end) || start < 9 || start >= 18) {
      return { top: 0, height: 0 };
    }

    const top = (start - 9) * 80;
    let height = (endHourForCalc - start) * 80;
    height = Math.min(height, (18 - start) * 80);
    height = Math.max(0, height);

    return { top, height };
  };

  // --- CRUD Handlers ---
  const handleOpenAddModal = () => {
    setEditingSlot(null);
    setShowAddModal(true);
  };

  const handleOpenEditModal = (slot: TimeSlot) => {
    setEditingSlot(slot);
    setShowAddModal(true);
  };

  const handleOpenDeleteModal = (slot: TimeSlot) => {
    setDeletingSlot(slot);
  };

  const handleSaveSlot = (slotData: Omit<TimeSlot, 'id'>, id?: string) => {
    if (id) {
      // Edit mode
      setSchedule((prev) =>
        prev.map((s) => (s.id === id ? { ...slotData, id } : s))
      );
    } else {
      // Add mode
      setSchedule((prev) => [
        ...prev,
        { ...slotData, id: crypto.randomUUID() },
      ]);
    }
    setShowAddModal(false);
    setEditingSlot(null);
  };

  const handleDeleteConfirm = () => {
    if (deletingSlot) {
      setSchedule((prev) => prev.filter((s) => s.id !== deletingSlot.id));
    }
    setDeletingSlot(null);
  };

  // --- AI Study Tips Handler ---
  const handleGetStudyTips = async () => {
    setShowStudyTipsModal(true);
    setIsLoadingStudyTips(true);
    setStudyTipsContent(''); // Clear previous content

    const classList = todaySchedule
      .map(
        (s) => `${s.subject} (${s.type}) from ${s.startTime} to ${s.endTime}`
      )
      .join(', ');

    if (!classList) {
      setStudyTipsContent('No classes scheduled for today to generate tips.');
      setIsLoadingStudyTips(false);
      return;
    }

    const prompt = `I'm a college student in the ${selectedBranch} branch. My schedule for ${selectedDay} is: ${classList}.
    Please give me 3-4 concise, actionable study tips based specifically on these classes and branch context.
    Focus on preparation, key concepts, or review strategies relevant to these subjects.
    Format as a simple bulleted list (e.g., - Tip 1...).`;

    const payload = {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {}, // Keep empty for default settings
    };

    try {
      // *** Use the correct model name ***
      const result = await callGeminiApi(
        payload,
        'gemini-2.5-flash-preview-09-2025'
      );
      const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
      const finishReason = result?.candidates?.[0]?.finishReason;

      if (
        finishReason &&
        finishReason !== 'STOP' &&
        finishReason !== 'MAX_TOKENS'
      ) {
        console.warn(
          'AI Study Tips generation finished unexpectedly:',
          finishReason,
          result?.candidates?.[0]?.safetyRatings
        );
        if (finishReason === 'SAFETY') {
          throw new Error('Content generation blocked due to safety settings.');
        } else if (finishReason === 'RECITATION') {
          throw new Error('Response blocked due to recitation violation.');
        } else {
          throw new Error(`Generation stopped unexpectedly: ${finishReason}`);
        }
      }

      if (text) {
        setStudyTipsContent(text);
      } else {
        console.error('AI Study Tips response missing text content:', result);
        throw new Error('AI did not return any text content.');
      }
    } catch (error: any) {
      console.error('Study Tips Error:', error);
      setStudyTipsContent(
        `Could not load study tips. Error: ${
          error.message || 'Unknown error occurred.'
        }. Check console logs.`
      );
    } finally {
      setIsLoadingStudyTips(false);
    }
  };

  // --- AI Weekly Goals Handler ---
  const handleGenerateWeeklyGoals = async () => {
    setIsLoadingWeeklyGoals(true);
    setWeeklyGoals(''); // Clear previous goals

    const weeklyScheduleForPrompt = schedule
      .map(
        (s) =>
          `${s.day}: ${s.subject} (${s.branch}, ${s.type}) ${s.startTime}-${s.endTime}`
      )
      .join('; ');

    if (!weeklyScheduleForPrompt) {
      setWeeklyGoals('No schedule data available to generate goals.');
      setIsLoadingWeeklyGoals(false);
      return;
    }

    const prompt = `I am a college student. Here is my full class schedule for the week across various branches: ${weeklyScheduleForPrompt}.
    Based on this schedule, please generate 2-3 high-level, actionable academic goals for me to focus on this week. Consider potential busy days, key subjects across branches, or overarching themes.
    Format as a simple bulleted list.`;

    const payload = {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {}, // Keep empty for default settings
    };

    try {
      // *** Use the correct model name ***
      const result = await callGeminiApi(
        payload,
        'gemini-2.5-flash-preview-09-2025'
      );
      const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
      const finishReason = result?.candidates?.[0]?.finishReason;

      if (
        finishReason &&
        finishReason !== 'STOP' &&
        finishReason !== 'MAX_TOKENS'
      ) {
        console.warn(
          'AI Weekly Goals generation finished unexpectedly:',
          finishReason,
          result?.candidates?.[0]?.safetyRatings
        );
        if (finishReason === 'SAFETY') {
          throw new Error('Content generation blocked due to safety settings.');
        } else if (finishReason === 'RECITATION') {
          throw new Error('Response blocked due to recitation violation.');
        } else {
          throw new Error(`Generation stopped unexpectedly: ${finishReason}`);
        }
      }

      if (text) {
        setWeeklyGoals(text);
      } else {
        console.error(
          'AI response missing text content for weekly goals:',
          result
        );
        throw new Error('AI did not return any text content for weekly goals.');
      }
    } catch (error: any) {
      console.error('Weekly Goals Error:', error);
      setWeeklyGoals(
        `Could not load weekly goals. Error: ${
          error.message || 'Unknown error occurred.'
        }. Check console logs.`
      );
    } finally {
      setIsLoadingWeeklyGoals(false);
    }
  };
  // ---

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 dark:bg-gray-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* --- Header --- */}
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Branch Timetable
              </h1>
              <p className="mt-2 text-gray-600 dark:text-gray-400">
                Manage class schedules for different branches
              </p>
            </div>
            <button
              onClick={handleOpenAddModal}
              className="flex items-center rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2 text-white shadow-md transition hover:from-indigo-700 hover:to-purple-700"
            >
              <PlusIcon className="mr-2 h-5 w-5" />
              Add Class
            </button>
          </div>

          {/* --- Branch Selection Tabs --- */}
          <div className="mb-6 overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
            <div className="flex flex-wrap border-b border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800">
              {branches.map((branch) => (
                <button
                  key={branch}
                  onClick={() => setSelectedBranch(branch)}
                  className={`flex-auto px-4 py-2.5 text-center text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-50 ${
                    selectedBranch === branch
                      ? 'bg-indigo-600 text-white shadow-inner'
                      : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
                  }`}
                >
                  {branch}
                </button>
              ))}
            </div>
          </div>
          {/* --- End Branch Selection Tabs --- */}

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
            {/* --- Main Timetable Grid --- */}
            <div className="lg:col-span-3">
              <motion.div
                // Animate presence for branch/day changes if needed, using key
                key={`${selectedBranch}-${selectedDay}-timetable`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800"
              >
                {/* Day Selection Tabs */}
                <div className="flex overflow-x-auto border-b border-gray-200 dark:border-gray-700">
                  {days.map((day) => (
                    <button
                      key={day}
                      onClick={() => setSelectedDay(day)}
                      className={`flex-1 whitespace-nowrap px-4 py-3 text-sm font-medium transition ${
                        selectedDay === day
                          ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300' // Changed active day style
                          : 'text-gray-600 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-700'
                      }`}
                    >
                      {day}
                    </button>
                  ))}
                </div>

                {/* Timetable Slots */}
                <div className="p-6">
                  <div className="relative">
                    {/* Time labels and grid lines */}
                    <div className="space-y-1">
                      {timeSlots.map((time, index) => (
                        <div
                          key={index}
                          className="flex h-20 items-center border-b border-gray-200 dark:border-gray-700"
                        >
                          <div className="w-16 flex-shrink-0 text-sm font-medium text-gray-600 dark:text-gray-400">
                            {time}
                          </div>
                          <div className="relative h-full flex-1">
                            {time === '12:00' && (
                              <div className="absolute inset-0 flex items-center justify-center bg-yellow-50 dark:bg-yellow-900/10">
                                <span className="text-xs font-medium text-yellow-600 dark:text-yellow-400">
                                  Lunch Break
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                      {/* Add an extra line for the 5:00 PM end mark */}
                      <div className="flex h-0 items-center">
                        <div className="w-16 flex-shrink-0 text-sm font-medium text-gray-600 dark:text-gray-400">
                          6:00
                        </div>
                      </div>
                    </div>

                    {/* Scheduled Class Blocks */}
                    <AnimatePresence>
                      {' '}
                      {/* Wrap slots for exit animation */}
                      <div className="absolute top-0 left-16 right-0 h-full">
                        {todaySchedule.map((slot) => {
                          // Filtered by branch and day
                          const { top, height } = getSlotPosition(
                            slot.startTime,
                            slot.endTime
                          );
                          // Only render if height is positive and > small threshold
                          if (height <= 4) return null;

                          return (
                            <motion.div
                              key={slot.id} // Key is important for AnimatePresence
                              layout // Animate position changes smoothly
                              initial={{ opacity: 0, scale: 0.9 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.9 }} // Exit animation
                              transition={{ duration: 0.2 }}
                              className={`group absolute left-2 right-2 ${slot.color} rounded-lg p-3 text-white shadow-md transition hover:shadow-lg`}
                              style={{
                                top: `${top}px`,
                                height: `${height - 4}px`, // Small gap
                                minHeight: '20px', // Ensure visibility
                              }}
                            >
                              <div className="flex items-start justify-between">
                                <div className="min-w-0 flex-1 overflow-hidden">
                                  <h3
                                    className="mb-1 truncate text-sm font-semibold"
                                    title={slot.subject}
                                  >
                                    {slot.subject}
                                  </h3>
                                  {/* Conditionally render details based on height */}
                                  {height > 60 && (
                                    <>
                                      <p
                                        className="truncate text-xs opacity-90"
                                        title={slot.room}
                                      >
                                        {slot.room}
                                      </p>
                                      <p
                                        className="truncate text-xs opacity-90"
                                        title={slot.instructor}
                                      >
                                        {slot.instructor}
                                      </p>
                                    </>
                                  )}
                                  {height > 30 && (
                                    <p className="mt-1 text-xs opacity-90">
                                      {slot.startTime} - {slot.endTime}
                                    </p>
                                  )}
                                </div>
                                <div className="flex flex-shrink-0 gap-1 opacity-0 transition group-hover:opacity-100">
                                  <button
                                    onClick={() => handleOpenEditModal(slot)}
                                    className="rounded p-1 hover:bg-white/20"
                                    title="Edit Class"
                                  >
                                    <PencilIcon className="h-4 w-4" />
                                  </button>
                                  <button
                                    onClick={() => handleOpenDeleteModal(slot)}
                                    className="rounded p-1 hover:bg-white/20"
                                    title="Delete Class"
                                  >
                                    <TrashIcon className="h-4 w-4" />
                                  </button>
                                </div>
                              </div>
                              {height > 30 && (
                                <span className="absolute top-1 right-1 rounded-full bg-white/20 px-2 py-0.5 text-xs capitalize">
                                  {slot.type}
                                </span>
                              )}
                            </motion.div>
                          );
                        })}
                      </div>
                    </AnimatePresence>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* --- Right Sidebar --- */}
            <div className="space-y-6">
              {/* Today's Classes Card */}
              <motion.div
                key={`${selectedBranch}-${selectedDay}-today`} // Key for animation
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800"
              >
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {selectedDay}'s Classes ({selectedBranch}){' '}
                    {/* Show Branch */}
                  </h2>
                  {todaySchedule.length > 0 && (
                    <button
                      onClick={handleGetStudyTips}
                      disabled={isLoadingStudyTips} // Disable while loading
                      className="flex items-center text-xs font-medium text-indigo-600 hover:text-indigo-800 disabled:opacity-50 disabled:cursor-not-allowed dark:text-indigo-400 dark:hover:text-indigo-300"
                      title="Get AI Study Tips for today"
                    >
                      <SparklesIcon className="w-4 h-4 mr-1" />
                      {isLoadingStudyTips ? 'Loading...' : 'Study Tips'}
                    </button>
                  )}
                </div>
                <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                  {' '}
                  {/* Added scroll */}
                  {todaySchedule.length > 0 ? (
                    todaySchedule
                      .sort(
                        (a, b) =>
                          parseTime(a.startTime) - parseTime(b.startTime)
                      ) // Sort by time
                      .map((slot) => (
                        <div
                          key={slot.id}
                          className="rounded-lg bg-gray-50 p-3 transition hover:bg-gray-100 dark:bg-gray-700/50 dark:hover:bg-gray-700"
                        >
                          <div className="mb-2 flex items-center">
                            <div
                              className={`mr-2 h-2 w-2 flex-shrink-0 rounded-full ${slot.color}`}
                            />
                            <p
                              className="truncate text-sm font-medium text-gray-900 dark:text-white"
                              title={slot.subject}
                            >
                              {slot.subject}
                            </p>
                          </div>
                          <p className="flex items-center text-xs text-gray-600 dark:text-gray-400">
                            <ClockIcon className="mr-1 h-3 w-3 flex-shrink-0" />
                            {slot.startTime} - {slot.endTime}
                          </p>
                          <p
                            className="mt-1 truncate text-xs text-gray-500 dark:text-gray-400"
                            title={slot.room}
                          >
                            {slot.room}
                          </p>
                        </div>
                      ))
                  ) : (
                    <p className="py-4 text-center text-sm text-gray-500 dark:text-gray-400">
                      No classes scheduled for {selectedBranch} on {selectedDay}
                      .
                    </p>
                  )}
                </div>
              </motion.div>

              {/* Class Types Card */}
              <motion.div
                key={`${selectedBranch}-types`} // Key for animation
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800"
              >
                <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                  Class Types ({selectedBranch}) {/* Show Branch */}
                </h2>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="mr-2 h-3 w-3 rounded-full bg-blue-500" />
                      <span className="text-sm text-gray-700 dark:text-gray-300">
                        Lectures
                      </span>
                    </div>
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {
                        branchSchedule.filter((s) => s.type === 'lecture')
                          .length
                      }{' '}
                      {/* Filter by branch */}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="mr-2 h-3 w-3 rounded-full bg-purple-500" />
                      <span className="text-sm text-gray-700 dark:text-gray-300">
                        Labs
                      </span>
                    </div>
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {branchSchedule.filter((s) => s.type === 'lab').length}{' '}
                      {/* Filter by branch */}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="mr-2 h-3 w-3 rounded-full bg-teal-500" />
                      <span className="text-sm text-gray-700 dark:text-gray-300">
                        Tutorials
                      </span>
                    </div>
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {
                        branchSchedule.filter((s) => s.type === 'tutorial')
                          .length
                      }{' '}
                      {/* Filter by branch */}
                    </span>
                  </div>
                </div>
              </motion.div>

              {/* Stay Organized Card */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
                className="rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 p-6 text-white shadow-sm"
              >
                <CalendarDaysIcon className="mb-4 h-10 w-10" />
                <h3 className="mb-2 text-lg font-semibold">Stay Organized</h3>
                <p className="text-sm text-indigo-100">
                  Keep track of all your classes, labs, and tutorials in one
                  place. Never miss a class again!
                </p>
              </motion.div>

              {/* AI Weekly Goals Card */}
              {/* Uses full schedule, so no key needed for branch changes */}
              <AiWeeklyGoals
                schedule={schedule}
                onGenerate={handleGenerateWeeklyGoals}
                goals={weeklyGoals}
                isLoading={isLoadingWeeklyGoals}
              />
            </div>
          </div>

          {/* --- Occupancy Chart Section --- */}
          <div className="mt-8">
            <OccupancyChart schedule={schedule} selectedDay={selectedDay} />
          </div>
          {/* --- End Occupancy Chart Section --- */}
        </motion.div>
      </div>

      {/* --- Render Modals --- */}
      <AnimatePresence>
        {showAddModal && (
          <AddEditModal
            isOpen={showAddModal}
            onClose={() => setShowAddModal(false)}
            onSave={handleSaveSlot}
            initialData={editingSlot}
            selectedDay={selectedDay}
            selectedBranch={selectedBranch} // <-- Pass branch
          />
        )}

        {deletingSlot && (
          <DeleteConfirmModal
            isOpen={!!deletingSlot}
            onClose={() => setDeletingSlot(null)}
            onConfirm={handleDeleteConfirm}
            slot={deletingSlot}
          />
        )}

        {showStudyTipsModal && (
          <StudyTipsModal
            isOpen={showStudyTipsModal}
            onClose={() => setShowStudyTipsModal(false)}
            content={studyTipsContent}
            isLoading={isLoadingStudyTips}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default Timetable;
