import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TruckIcon,
  MapPinIcon,
  ClockIcon,
  UserGroupIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  XMarkIcon, // Added for modal
  SparklesIcon, // Added for AI
  BanknotesIcon, // Added for Fare Chart
} from '@heroicons/react/24/outline';
import { CheckCircleIcon } from '@heroicons/react/24/solid';

// --- Gemini API Key ---
// Leave as an empty string, Canvas will handle it.
const apiKey = 'AIzaSyAAY4zBwEchEe7N8pCVfOxjixwWrQq075U';

interface TransportRequest {
  id: string;
  type: 'offer' | 'request';
  from: string;
  to: string;
  date: string;
  time: string;
  seats?: number;
  requestor: {
    name: string;
    avatar: string;
    email: string; // Added for contact button
  };
  status: 'open' | 'confirmed' | 'completed';
}

// Mock data for the "current user" posting a new request
const currentUser = {
  name: 'Me (Student)',
  avatar: 'https://placehold.co/48x48/EBF4FF/76A9FA?text=Me',
  email: 'student@iiitn.ac.in',
};

// Initial data (now used for useState)
const initialTransportRequests: TransportRequest[] = [
  {
    id: '1',
    type: 'offer',
    from: 'IIIT Nagpur',
    to: 'Nagpur Airport',
    date: '2025-10-25',
    time: '14:00',
    seats: 3,
    requestor: {
      name: 'Rahul Kumar',
      avatar:
        'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg',
      email: 'rahul.kumar@example.com',
    },
    status: 'open',
  },
  {
    id: '2',
    type: 'request',
    from: 'Nagpur Railway Station',
    to: 'IIIT Nagpur',
    date: '2025-10-24',
    time: '18:30',
    requestor: {
      name: 'Priya Sharma',
      avatar:
        'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg',
      email: 'priya.sharma@example.com',
    },
    status: 'open',
  },
  {
    id: '3',
    type: 'offer',
    from: 'IIIT Nagpur',
    to: 'City Mall',
    date: '2025-10-23',
    time: '17:00',
    seats: 2,
    requestor: {
      name: 'Amit Patel',
      avatar:
        'https://images.pexels.com/photos/1516680/pexels-photo-1516680.jpeg',
      email: 'amit.patel@example.com',
    },
    status: 'confirmed',
  },
];

// --- Gemini API Helper ---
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
        JSON.stringify(payload)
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
        if (response.status === 400) {
          throw new Error(`API Error 400: Bad Request. Details: ${errorBody}`);
        }
        if (response.status === 403) {
          throw new Error(
            `API Error 403: Permission Denied. Check API key/model access. Details: ${errorBody}`
          );
        }
        if (response.status === 404) {
          throw new Error(
            `API Error 404: Not Found. Check model name '${model}'. Details: ${errorBody}`
          );
        }
        throw new Error(`API Error ${response.status}: ${response.statusText}`);
      }
      const result = await response.json();
      console.log('Gemini API Response:', JSON.stringify(result));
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

// --- Add Request Modal Component ---
interface AddRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (
    newRequest: Omit<TransportRequest, 'id' | 'requestor' | 'status'>
  ) => void;
}

const AddRequestModal: React.FC<AddRequestModalProps> = ({
  isOpen,
  onClose,
  onAdd,
}) => {
  const [formData, setFormData] = useState({
    type: 'request' as 'offer' | 'request',
    from: 'IIIT Nagpur',
    to: '',
    date: new Date().toISOString().split('T')[0],
    time: '12:00',
    seats: 1,
  });

  // --- AI Feature State ---
  const [smartPrompt, setSmartPrompt] = useState('');
  const [isParsing, setIsParsing] = useState(false);
  const [parseError, setParseError] = useState('');
  // ---

  useEffect(() => {
    // Reset form when opened
    if (isOpen) {
      setFormData({
        type: 'request',
        from: 'IIIT Nagpur',
        to: '',
        date: new Date().toISOString().split('T')[0],
        time: '12:00',
        seats: 1,
      });
      setSmartPrompt('');
      setIsParsing(false);
      setParseError('');
    }
  }, [isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.to) {
      setParseError("Please fill in the 'To' destination."); // Basic validation
      return;
    }
    const newRequest = {
      ...formData,
      seats: formData.type === 'offer' ? formData.seats : undefined, // Only include seats if it's an offer
    };
    onAdd(newRequest);
    onClose();
  };

  // --- AI Parse Handler ---
  const handleAiParse = async () => {
    if (!smartPrompt) return;

    setIsParsing(true);
    setParseError('');

    // Get today's date for relative parsing (e.g., "tomorrow")
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];

    const systemPrompt = `You are an expert transportation request parser. Extract the following information from the user's text.
    Today's date is ${todayStr}. "Tomorrow" means ${tomorrowStr}.
    Default 'from' location is 'IIIT Nagpur' if not specified.
    Default 'type' is 'request' if not specified.
    If the user mentions "offering" or "driving", the type is 'offer'.
    If the user mentions "need", "looking for", or "want", the type is 'request'.
    Guess the time format (e.g., "2 PM" is "14:00", "8am" is "08:00").
    If seats are mentioned, it implies type is 'offer'. Default seats to 1 if type is 'offer' but no number is given.`;

    const schema = {
      type: 'OBJECT',
      properties: {
        type: { type: 'STRING', enum: ['offer', 'request'] },
        from: { type: 'STRING' },
        to: { type: 'STRING' },
        date: { type: 'STRING', description: 'Date in YYYY-MM-DD format' },
        time: { type: 'STRING', description: 'Time in 24-hour HH:MM format' },
        seats: { type: 'NUMBER' },
      },
    };

    const payload = {
      contents: [{ parts: [{ text: `Parse this request: "${smartPrompt}"` }] }],
      systemInstruction: { parts: [{ text: systemPrompt }] },
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: schema,
      },
    };

    try {
      const result = await callGeminiApi(payload);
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
        } else if (finishReason === 'OTHER') {
          throw new Error('Generation stopped for other reasons.');
        } else {
          throw new Error(`Generation stopped: ${finishReason}`);
        }
      }

      if (!text) {
        console.error('Unexpected AI response structure for parse:', result);
        throw new Error('AI response format incorrect or empty.');
      }

      const parsedJson = JSON.parse(text);

      // Merge AI results with existing form data
      setFormData((prev) => ({
        ...prev,
        type: parsedJson.type || prev.type,
        from: parsedJson.from || prev.from,
        to: parsedJson.to || prev.to,
        date: parsedJson.date || prev.date,
        time: parsedJson.time || prev.time,
        seats:
          parsedJson.seats || (parsedJson.type === 'offer' ? 1 : prev.seats), // Default seats to 1 if AI detects 'offer' but no number
      }));
    } catch (error: any) {
      console.error('AI Parse Error:', error);
      setParseError(
        `Could not parse: ${
          error.message || 'Unknown error'
        }. Please fill manually.`
      );
    } finally {
      setIsParsing(false);
    }
  };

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
          Create New Request
        </h2>

        {/* --- AI Parse Section --- */}
        <div className="space-y-2 mb-4">
          <label
            htmlFor="smartPrompt"
            className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
          >
            Smart Parse (AI)
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              name="smartPrompt"
              id="smartPrompt"
              value={smartPrompt}
              onChange={(e) => setSmartPrompt(e.target.value)}
              placeholder="e.g., Offering 3 seats to airport tomorrow at 2 PM"
              className="w-full rounded-lg border-gray-300 bg-gray-50 p-2.5 text-gray-900 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400"
            />
            <button
              type="button"
              onClick={handleAiParse}
              disabled={isParsing}
              className="flex-shrink-0 flex items-center justify-center rounded-lg bg-blue-100 px-3 py-2 text-blue-700 transition hover:bg-blue-200 disabled:opacity-50 dark:bg-blue-900/50 dark:text-blue-300 dark:hover:bg-blue-900"
            >
              {isParsing ? (
                <div className="w-5 h-5 border-2 border-t-transparent border-blue-500 rounded-full animate-spin" />
              ) : (
                <SparklesIcon className="w-5 h-5" />
              )}
            </button>
          </div>
          {parseError && (
            <p className="text-xs text-red-500 mt-1">{parseError}</p>
          )}
        </div>

        <div className="flex items-center gap-2 my-4">
          <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
          <span className="text-xs text-gray-500">OR FILL MANUALLY</span>
          <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
        </div>
        {/* --- End AI Parse Section --- */}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Type
            </label>
            <select
              value={formData.type}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  type: e.target.value as 'offer' | 'request',
                })
              }
              className="w-full rounded-lg border-gray-300 bg-gray-50 p-2.5 text-gray-900 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            >
              <option value="request">I am looking for a ride</option>
              <option value="offer">I am offering a ride</option>
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="from"
                className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                From
              </label>
              <input
                type="text"
                id="from"
                value={formData.from}
                onChange={(e) =>
                  setFormData({ ...formData, from: e.target.value })
                }
                required
                className="w-full rounded-lg border-gray-300 bg-gray-50 p-2.5 text-gray-900 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              />
            </div>
            <div>
              <label
                htmlFor="to"
                className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                To
              </label>
              <input
                type="text"
                id="to"
                value={formData.to}
                onChange={(e) =>
                  setFormData({ ...formData, to: e.target.value })
                }
                required
                placeholder="e.g., Nagpur Airport"
                className="w-full rounded-lg border-gray-300 bg-gray-50 p-2.5 text-gray-900 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="date"
                className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Date
              </label>
              <input
                type="date"
                id="date"
                value={formData.date}
                onChange={(e) =>
                  setFormData({ ...formData, date: e.target.value })
                }
                required
                className="w-full rounded-lg border-gray-300 bg-gray-50 p-2.5 text-gray-900 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              />
            </div>
            <div>
              <label
                htmlFor="time"
                className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Time
              </label>
              <input
                type="time"
                id="time"
                value={formData.time}
                onChange={(e) =>
                  setFormData({ ...formData, time: e.target.value })
                }
                required
                className="w-full rounded-lg border-gray-300 bg-gray-50 p-2.5 text-gray-900 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              />
            </div>
          </div>

          {formData.type === 'offer' && (
            <div>
              <label
                htmlFor="seats"
                className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Seats Available
              </label>
              <input
                type="number"
                id="seats"
                value={formData.seats}
                min="1"
                max="10"
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    seats: parseInt(e.target.value, 10) || 1,
                  })
                }
                required
                className="w-full rounded-lg border-gray-300 bg-gray-50 p-2.5 text-gray-900 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              />
            </div>
          )}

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
              className="flex items-center rounded-lg bg-gradient-to-r from-blue-600 to-cyan-600 px-4 py-2 text-sm font-medium text-white shadow-md transition hover:from-blue-700 hover:to-cyan-700"
            >
              <PlusIcon className="mr-1 h-5 w-5" /> Post Request
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

// --- AI Summary Card Component ---
interface AiSummaryProps {
  requests: TransportRequest[];
}

const AiSummaryCard: React.FC<AiSummaryProps> = ({ requests }) => {
  const [summary, setSummary] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerateSummary = async () => {
    setIsLoading(true);
    setSummary('');
    setError('');

    const openRequests = requests.filter((r) => r.status === 'open');
    if (openRequests.length === 0) {
      setSummary('There are no open ride requests or offers at the moment.');
      setIsLoading(false);
      return;
    }

    const requestList = openRequests
      .map(
        (r) =>
          `${r.type === 'offer' ? 'OFFER' : 'REQUEST'}: ${r.from} to ${
            r.to
          } on ${r.date} at ${r.time}${r.seats ? ` (${r.seats} seats)` : ''}`
      )
      .join('\n');

    // *** MODIFIED PROMPT & PAYLOAD ***
    const prompt = `Analyze this list of open transportation requests:\n${requestList}\n\n
    Respond with ONLY a 1-2 sentence summary.
    Focus on the most common routes (e.g., "to Airport") and types (e.g., "offers").
    Example: "Most activity is for the Airport, with 2 offers open. There is also 1 request from the Railway Station."`;

    const payload = {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        // maxOutputTokens: 150, // <-- Removed this limit
      },
    };
    // *** END MODIFICATION ***

    try {
      const result = await callGeminiApi(payload);
      const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;

      const finishReason = result?.candidates?.[0]?.finishReason;
      if (
        finishReason &&
        finishReason !== 'STOP' &&
        finishReason !== 'MAX_TOKENS'
      ) {
        console.warn(
          'AI Summary generation finished unexpectedly:',
          finishReason,
          result?.candidates?.[0]?.safetyRatings
        );
        if (finishReason === 'SAFETY') {
          throw new Error('Content generation blocked due to safety settings.');
        } else if (finishReason === 'RECITATION') {
          throw new Error('Response blocked due to recitation violation.');
        } else if (finishReason === 'OTHER') {
          throw new Error('Generation stopped for other reasons.');
        } else {
          throw new Error(`Generation stopped: ${finishReason}`);
        }
      }

      if (text) {
        setSummary(text);
      } else if (finishReason === 'MAX_TOKENS') {
        // This should be less likely now, but good to keep
        setSummary('Summary is too long and was cut short. Try again later.');
        setError('Summary was too long. Please try regenerating.'); // Also set error
      } else {
        console.error('AI Summary response missing text content:', result);
        throw new Error('No summary returned from AI.');
      }
    } catch (error: any) {
      console.error('AI Summary Error:', error);
      setError(`Could not load summary: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
      className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800"
    >
      <div className="flex items-center mb-4">
        <SparklesIcon className="w-6 h-6 text-blue-500 mr-2" />
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          AI Ride Summary
        </h2>
      </div>
      <div className="space-y-3">
        {isLoading ? (
          <div className="flex justify-center items-center h-20">
            <div className="w-6 h-6 border-2 border-t-transparent border-blue-500 rounded-full animate-spin" />
          </div>
        ) : error ? (
          <p className="text-sm text-red-500">{error}</p>
        ) : summary ? (
          <p className="text-sm text-gray-600 dark:text-gray-300">{summary}</p>
        ) : (
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Get a quick summary of all open ride requests and offers.
          </p>
        )}

        <button
          onClick={handleGenerateSummary}
          disabled={isLoading}
          className="w-full flex items-center justify-center px-4 py-2 bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-900 transition disabled:opacity-50"
        >
          <SparklesIcon className="w-5 h-5 mr-2" />
          {isLoading
            ? 'Generating...'
            : summary && !error
            ? 'Regenerate Summary'
            : 'Generate Summary'}
        </button>
      </div>
    </motion.div>
  );
};

// --- NEW: AI Fare Chart Component ---
interface Fare {
  route: string;
  fare: string;
}

const AiFareChartCard: React.FC = () => {
  const [fares, setFares] = useState<Fare[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerateFares = async () => {
    setIsLoading(true);
    setFares([]);
    setError('');

    const systemPrompt = `You are a local transport expert for Nagpur, India.
    Provide a list of estimated fares for common transport (like auto-rickshaw or budget taxi) from "IIIT Nagpur" to the following destinations:
    1. Nagpur Airport
    2. Nagpur Railway Station
    3. Sitaburdi
    4. City Mall (Trillium Mall)
    
    The current year is 2025. Fares should be in Indian Rupees (Rs.).
    Provide a reasonable range or approximation (e.g., "Approx. Rs. 300-400").`;

    const schema = {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          route: {
            type: 'STRING',
            description: 'The route, e.g., IIIT Nagpur to Nagpur Airport',
          },
          fare: {
            type: 'STRING',
            description: 'The estimated fare, e.g., Approx. Rs. 300-400',
          },
        },
        required: ['route', 'fare'],
      },
    };

    const payload = {
      contents: [
        {
          parts: [
            {
              text: 'Generate the fare list based on your system instructions.',
            },
          ],
        },
      ],
      systemInstruction: { parts: [{ text: systemPrompt }] },
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: schema,
      },
    };

    try {
      const result = await callGeminiApi(payload);
      const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;

      const finishReason = result?.candidates?.[0]?.finishReason;
      if (
        finishReason &&
        finishReason !== 'STOP' &&
        finishReason !== 'MAX_TOKENS'
      ) {
        console.warn(
          'AI Fare Chart generation finished unexpectedly:',
          finishReason,
          result?.candidates?.[0]?.safetyRatings
        );
        if (finishReason === 'SAFETY')
          throw new Error('Content blocked due to safety settings.');
        else if (finishReason === 'RECITATION')
          throw new Error('Response blocked due to recitation violation.');
        else throw new Error(`Generation stopped: ${finishReason}`);
      }

      if (text) {
        const parsedJson: Fare[] = JSON.parse(text);
        setFares(parsedJson);
      } else {
        console.error('AI Fare Chart response missing text content:', result);
        throw new Error('No fare chart returned from AI.');
      }
    } catch (error: any) {
      console.error('AI Fare Chart Error:', error);
      setError(`Could not load fares: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800"
    >
      <div className="flex items-center mb-4">
        <BanknotesIcon className="w-6 h-6 text-green-500 mr-2" />
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          AI Fare Estimator
        </h2>
      </div>
      <div className="space-y-3">
        {isLoading ? (
          <div className="flex justify-center items-center h-28">
            <div className="w-6 h-6 border-2 border-t-transparent border-green-500 rounded-full animate-spin" />
          </div>
        ) : error ? (
          <p className="text-sm text-red-500">{error}</p>
        ) : fares.length > 0 ? (
          <ul className="space-y-2">
            {fares.map((item, index) => (
              <li
                key={index}
                className="flex justify-between items-center rounded-lg bg-gray-50 dark:bg-gray-700/50 p-3"
              >
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {item.route}
                </span>
                <span className="text-sm font-semibold text-gray-900 dark:text-white">
                  {item.fare}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Get AI-generated fare estimates for common routes from campus.
          </p>
        )}

        <button
          onClick={handleGenerateFares}
          disabled={isLoading}
          className="w-full flex items-center justify-center px-4 py-2 bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300 rounded-lg hover:bg-green-200 dark:hover:bg-green-900 transition disabled:opacity-50"
        >
          <SparklesIcon className="w-5 h-5 mr-2" />
          {isLoading
            ? 'Generating...'
            : fares.length > 0
            ? 'Regenerate Fares'
            : 'Get Estimated Fares'}
        </button>
      </div>
    </motion.div>
  );
};

// --- Main Transportation Component ---
const Transportation = () => {
  const [activeTab, setActiveTab] = useState<'all' | 'rides' | 'carpools'>(
    'all'
  );
  const [showAddModal, setShowAddModal] = useState(false);
  const [transportRequests, setTransportRequests] = useState<
    TransportRequest[]
  >(initialTransportRequests);

  const filteredRequests = useMemo(() => {
    return transportRequests
      .filter((req) => {
        if (activeTab === 'rides') return req.type === 'offer';
        if (activeTab === 'carpools') return req.type === 'request';
        return true;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transportRequests, activeTab]);

  const handleAddRequest = (
    newRequestData: Omit<TransportRequest, 'id' | 'requestor' | 'status'>
  ) => {
    const newRequest: TransportRequest = {
      ...newRequestData,
      id: crypto.randomUUID(),
      requestor: currentUser,
      status: 'open',
    };
    setTransportRequests((prev) => [newRequest, ...prev]);
  };

  const handleRequestConfirm = (id: string) => {
    setTransportRequests((prevRequests) =>
      prevRequests.map((req) =>
        req.id === id ? { ...req, status: 'confirmed' } : req
      )
    );
  };

  return (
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
                Transportation
              </h1>
              <p className="mt-2 text-gray-600 dark:text-gray-400">
                Share rides and find carpool partners
              </p>
            </div>
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center rounded-lg bg-gradient-to-r from-blue-600 to-cyan-600 px-4 py-2 text-white shadow-md transition hover:from-blue-700 hover:to-cyan-700"
            >
              <PlusIcon className="mr-2 h-5 w-5" />
              Add Request
            </button>
          </div>

          <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <div className="mb-6 rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                <div className="mb-4 flex items-center gap-4">
                  <div className="relative flex-1">
                    <MagnifyingGlassIcon className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search routes..."
                      className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-4 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    />
                  </div>
                </div>

                <div className="flex gap-2 border-b border-gray-200 dark:border-gray-700">
                  <button
                    onClick={() => setActiveTab('all')}
                    className={`px-4 py-2 font-medium transition ${
                      activeTab === 'all'
                        ? 'border-b-2 border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
                        : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white'
                    }`}
                  >
                    All
                  </button>
                  <button
                    onClick={() => setActiveTab('rides')}
                    className={`px-4 py-2 font-medium transition ${
                      activeTab === 'rides'
                        ? 'border-b-2 border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
                        : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white'
                    }`}
                  >
                    Ride Offers
                  </button>
                  <button
                    onClick={() => setActiveTab('carpools')}
                    className={`px-4 py-2 font-medium transition ${
                      activeTab === 'carpools'
                        ? 'border-b-2 border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
                        : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white'
                    }`}
                  >
                    Carpool Requests
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {filteredRequests.length === 0 && (
                  <div className="text-center p-10 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                    <UserGroupIcon className="w-12 h-12 mx-auto text-gray-400" />
                    <h3 className="mt-2 text-lg font-semibold text-gray-900 dark:text-white">
                      No requests found
                    </h3>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                      There are no active requests in this category.
                    </p>
                  </div>
                )}
                {filteredRequests.map((request, index) => (
                  <motion.div
                    key={request.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                    className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition hover:shadow-md dark:border-gray-700 dark:bg-gray-800"
                  >
                    <div className="mb-4 flex items-start justify-between">
                      <div className="flex items-center">
                        <img
                          src={request.requestor.avatar}
                          // Fallback image
                          onError={(e) =>
                            (e.currentTarget.src =
                              'https://placehold.co/48x48/EBF4FF/76A9FA?text=User')
                          }
                          alt={request.requestor.name}
                          className="h-12 w-12 rounded-full object-cover"
                        />
                        <div className="ml-3">
                          <h3 className="font-semibold text-gray-900 dark:text-white">
                            {request.requestor.name}
                          </h3>
                          <span
                            className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                              request.type === 'offer'
                                ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                                : 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
                            }`}
                          >
                            {request.type === 'offer'
                              ? 'Offering Ride'
                              : 'Looking for Ride'}
                          </span>
                        </div>
                      </div>
                      {request.status === 'confirmed' && (
                        <CheckCircleIcon
                          className="h-6 w-6 text-green-500"
                          title="Confirmed"
                        />
                      )}
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center text-gray-700 dark:text-gray-300">
                        <MapPinIcon className="mr-2 h-5 w-5 text-blue-500" />
                        <span className="font-medium">{request.from}</span>
                        <span className="mx-2">→</span>
                        <span className="font-medium">{request.to}</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-600 dark:text-gray-400">
                        <div className="flex items-center">
                          <ClockIcon className="mr-1 h-4 w-4" />
                          {new Date(request.date).toLocaleDateString()} at{' '}
                          {request.time}
                        </div>
                        {request.seats && (
                          <div className="flex items-center">
                            <UserGroupIcon className="mr-1 h-4 w-4" />
                            {request.seats} seats available
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 flex gap-2">
                      <button
                        onClick={() => handleRequestConfirm(request.id)}
                        disabled={request.status !== 'open'}
                        className="flex-1 rounded-lg bg-blue-600 px-4 py-2 text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400 dark:disabled:bg-gray-600"
                      >
                        {request.status === 'open'
                          ? request.type === 'offer'
                            ? 'Request Ride'
                            : 'Offer Ride'
                          : 'Confirmed'}
                      </button>
                      <a
                        href={`mailto:${request.requestor.email}`}
                        className="rounded-lg border border-gray-300 px-4 py-2 text-gray-700 transition hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                      >
                        Contact
                      </a>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="space-y-6">
              {/* --- AI Summary --- */}
              <AiSummaryCard requests={transportRequests} />

              {/* --- NEW: AI Fare Chart --- */}
              <AiFareChartCard />

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="rounded-xl bg-gradient-to-br from-blue-600 to-cyan-600 p-6 text-white shadow-sm"
              >
                <TruckIcon className="mb-4 h-10 w-10" />
                <h3 className="mb-2 text-lg font-semibold">
                  Save Money & Environment
                </h3>
                <p className="text-sm text-blue-100">
                  Share rides with fellow students and reduce your carbon
                  footprint while saving on transportation costs.
                </p>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* --- Render Modal --- */}
      <AnimatePresence>
        {showAddModal && (
          <AddRequestModal
            isOpen={showAddModal}
            onClose={() => setShowAddModal(false)}
            onAdd={handleAddRequest}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default Transportation;
