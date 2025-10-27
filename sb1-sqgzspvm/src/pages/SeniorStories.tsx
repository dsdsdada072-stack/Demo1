import React, {
  useState,
  useEffect,
  useMemo,
  useRef,
  createContext,
  useContext,
} from 'react';
import { motion, AnimatePresence } from 'framer-motion';
// Note: Removed useNavigate as it's not used in this component's core logic
// import { useParams, useNavigate } from 'react-router-dom';
import {
  PaperAirplaneIcon, // For Mentorship Modal Send
  BookOpenIcon,
  StarIcon,
  UserIcon,
  CalendarIcon,
  TagIcon,
  HeartIcon,
  BookmarkIcon,
  ChatBubbleLeftIcon,
  EnvelopeIcon,
  BriefcaseIcon,
  AcademicCapIcon,
  RocketLaunchIcon,
  LightBulbIcon,
  SparklesIcon, // For AI features
  XMarkIcon, // For Modals
  ArrowPathIcon, // For loading
  DocumentTextIcon, // For Summary
  CheckCircleIcon as CheckCircleSolid, // For Notifications
  ExclamationTriangleIcon as ExclamationTriangleSolid, // For Notifications
  InformationCircleIcon as InformationCircleSolid, // For Notifications
} from '@heroicons/react/24/outline';
import {
  HeartIcon as HeartSolid,
  BookmarkIcon as BookmarkSolid,
} from '@heroicons/react/24/solid';

// --- Gemini API Key ---
// Leave as an empty string, Canvas will handle it.
const apiKey = 'AIzaSyAAY4zBwEchEe7N8pCVfOxjixwWrQq075U';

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

// --- AI Mentorship Modal ---
interface MentorshipModalProps {
  isOpen: boolean;
  onClose: () => void;
  author: { name: string; email: string };
  addNotification: (notification: Omit<Notification, 'id'>) => void;
}

const MentorshipModal: React.FC<MentorshipModalProps> = ({
  isOpen,
  onClose,
  author,
  addNotification,
}) => {
  const [message, setMessage] = useState(
    `Dear ${author.name},\n\nI am a current student at IIIT Nagpur and I was very inspired by your story on the alumni portal. I am particularly interested in [Your Interest, e.g., AI/ML, your career path].\n\nI was hoping you might be open to a brief chat or answering a few questions. Any advice you could offer would be greatly appreciated.\n\nThank you for your time,\n[Your Name]`
  );
  const [isImproving, setIsImproving] = useState(false);
  const [error, setError] = useState('');

  const handleImproveWithAI = async () => {
    setIsImproving(true);
    setError('');

    const systemPrompt =
      'You are a professional career coach. Rewrite this mentorship request to be more concise, polite, professional, and clear, while keeping the core message. Respond with only the improved text.';
    const payload = {
      contents: [{ parts: [{ text: `Original message: "${message}"` }] }],
      systemInstruction: { parts: [{ text: systemPrompt }] },
    };

    try {
      const result = await callGeminiApi(payload);
      const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) {
        setMessage(text);
      } else {
        throw new Error('No suggestion returned from AI.');
      }
    } catch (e: any) {
      console.error('AI Improve Error:', e);
      setError(`Failed to improve text: ${e.message}`);
    } finally {
      setIsImproving(false);
    }
  };

  const handleSendRequest = () => {
    console.log('Simulating sending email:', {
      to: author.email,
      body: message,
    });
    addNotification({
      type: 'success',
      title: 'Mentorship Request Sent',
      message: `Your mentorship request has been sent to ${author.name}.`,
    });
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-40" // z-40 to be below notifications
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-lg w-full"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.2 }}
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Request Mentorship from {author.name}
                </h2>
                <button
                  onClick={onClose}
                  className="p-1 rounded-full text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <XMarkIcon className="w-5 h-5" />
                </button>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                This will send a (simulated) email to{' '}
                <span className="font-medium text-purple-600 dark:text-purple-400">
                  {author.email}
                </span>
                .
              </p>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={10}
                className="w-full rounded-lg border-gray-300 bg-gray-50 p-3 text-sm text-gray-900 shadow-sm focus:border-purple-500 focus:ring-purple-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200"
                placeholder="Write your mentorship request..."
              />
              {error && <p className="text-xs text-red-500 mt-1">{error}</p>}

              <div className="mt-4 flex flex-col sm:flex-row justify-between gap-3">
                <button
                  onClick={handleImproveWithAI}
                  disabled={isImproving}
                  className="flex items-center justify-center px-4 py-2 bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300 rounded-lg hover:bg-purple-200 dark:hover:bg-purple-900 transition font-medium text-sm disabled:opacity-50"
                >
                  {isImproving ? (
                    <ArrowPathIcon className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <SparklesIcon className="w-4 h-4 mr-2" />
                  )}
                  {isImproving ? 'Improving...' : 'Improve with AI ✨'}
                </button>
                <button
                  onClick={handleSendRequest}
                  className="flex items-center justify-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition font-medium text-sm shadow-sm"
                >
                  <PaperAirplaneIcon className="w-4 h-4 mr-2" />
                  Send Request
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// --- NEW: Comment Modal Component ---
interface Comment {
  id: string;
  author: {
    name: string;
    avatar: string;
  };
  text: string;
  timestamp: Date;
}
interface CommentModalProps {
  isOpen: boolean;
  onClose: () => void;
  storyTitle: string;
  comments: Comment[];
  onAddComment: (commentText: string) => void;
}

const CommentModal: React.FC<CommentModalProps> = ({
  isOpen,
  onClose,
  storyTitle,
  comments,
  onAddComment,
}) => {
  const [newComment, setNewComment] = useState('');
  const commentsEndRef = useRef<null | HTMLDivElement>(null);

  const handleSubmitComment = () => {
    if (newComment.trim()) {
      onAddComment(newComment.trim());
      setNewComment('');
    }
  };

  useEffect(() => {
    // Scroll to bottom when new comments are added
    commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [comments]);

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffInDays = Math.floor(
      (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (diffInDays === 0) return 'Today';
    if (diffInDays === 1) return 'Yesterday';
    if (diffInDays < 7) return `${diffInDays} days ago`;
    if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} weeks ago`;
    return `${Math.floor(diffInDays / 30)} months ago`;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-40"
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-lg w-full h-[70vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.2 }}
          >
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white truncate pr-4">
                  Comments on "{storyTitle}"
                </h2>
                <button
                  onClick={onClose}
                  className="p-1 rounded-full text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <XMarkIcon className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {comments.length === 0 ? (
                <p className="text-sm text-gray-500 dark:text-gray-400 text-center pt-8">
                  No comments yet. Be the first to comment!
                </p>
              ) : (
                comments.map((comment) => (
                  <motion.div
                    key={comment.id}
                    className="flex items-start space-x-3"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <img
                      src={comment.author.avatar}
                      onError={(e) =>
                        (e.currentTarget.src =
                          'https://placehold.co/40x40/EBF4FF/76A9FA?text=User')
                      }
                      alt={comment.author.name}
                      className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                    />
                    <div className="flex-1 bg-gray-100 dark:bg-gray-700 rounded-xl p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-gray-900 dark:text-white">
                          {comment.author.name}
                        </span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {formatTimeAgo(comment.timestamp)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">
                        {comment.text}
                      </p>
                    </div>
                  </motion.div>
                ))
              )}
              <div ref={commentsEndRef} />
            </div>

            <div className="p-4 border-t border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <input
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSubmitComment()}
                  placeholder="Write a comment..."
                  className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-700 border border-transparent focus:border-purple-500 dark:focus:border-purple-500 rounded-lg focus:ring-1 focus:ring-purple-500 focus:outline-none dark:text-white text-sm"
                />
                <button
                  onClick={handleSubmitComment}
                  disabled={!newComment.trim()}
                  className="p-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition disabled:opacity-50"
                >
                  <PaperAirplaneIcon className="w-5 h-5" />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// --- Story Card Component (with AI Summary) ---
interface StoryCardProps {
  story: (typeof mockStories)[0];
  commentCount: number; // Use dynamic count
  onLike: (id: string) => void;
  onBookmark: (id: string) => void;
  onRequestMentorship: (author: { name: string; email: string }) => void;
  onCommentClick: (id: string) => void; // New handler
}

const StoryCard: React.FC<StoryCardProps> = ({
  story,
  commentCount,
  onLike,
  onBookmark,
  onRequestMentorship,
  onCommentClick,
}) => {
  const [summary, setSummary] = useState<string | null>(null);
  const [isLoadingSummary, setIsLoadingSummary] = useState(false);
  const [summaryError, setSummaryError] = useState('');
  const [isExpanded, setIsExpanded] = useState(false); // <-- NEW: State for expanding story

  const handleGetSummary = async () => {
    if (summary) {
      // Toggle off if already shown
      setSummary(null);
      return;
    }

    setIsLoadingSummary(true);
    setSummaryError('');

    const systemPrompt =
      'You are a helpful assistant. Summarize the following story in exactly 3 concise bullet points.';
    const payload = {
      contents: [{ parts: [{ text: `Story: """${story.content}"""` }] }],
      systemInstruction: { parts: [{ text: systemPrompt }] },
    };

    try {
      const result = await callGeminiApi(payload);
      const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) {
        setSummary(
          text.replace(/[*|-]\s/g, '&bull; ').replace(/\n/g, '<br />')
        );
      } else {
        throw new Error('No summary returned from AI.');
      }
    } catch (e: any) {
      console.error('AI Summary Error:', e);
      setSummaryError(`Failed to get summary: ${e.message}`);
    } finally {
      setIsLoadingSummary(false);
    }
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffInDays = Math.floor(
      (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (diffInDays === 0) return 'Today';
    if (diffInDays === 1) return 'Yesterday';
    if (diffInDays < 7) return `${diffInDays} days ago`;
    if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} weeks ago`;
    return `${Math.floor(diffInDays / 30)} months ago`;
  };

  return (
    <motion.article
      className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Story Header */}
      <div className="p-6 pb-0">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-4">
            <img
              src={story.author.avatar}
              onError={(e) =>
                (e.currentTarget.src =
                  'https://placehold.co/56x56/EBF4FF/76A9FA?text=User')
              }
              alt={story.author.name}
              className="w-14 h-14 rounded-full object-cover"
            />
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">
                {story.author.name}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {story.author.branch} • Class of {story.author.year}
              </p>
              <p className="text-sm text-purple-600 dark:text-purple-400 font-medium">
                {story.author.currentPosition}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <span
              className={`px-3 py-1 text-xs font-medium rounded-full ${
                story.domain === 'AI/ML'
                  ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300'
                  : story.domain === 'Competitive Programming'
                  ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                  : story.domain === 'Entrepreneurship'
                  ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300'
                  : story.domain === 'Higher Education'
                  ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
                  : 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
              }`}
            >
              {story.domain}
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-500">
              {story.readTime} min read
            </span>
          </div>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
          {story.title}
        </h1>

        <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-500 mb-4">
          <span>{formatTimeAgo(story.createdAt)}</span>
          <span>•</span>
          <span className="flex items-center">
            <TagIcon className="w-4 h-4 mr-1" />
            {story.category}
          </span>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-2 mb-6">
          {story.tags.map((tag, tagIndex) => (
            <span
              key={tagIndex}
              className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 text-xs rounded-md"
            >
              #{tag}
            </span>
          ))}
        </div>
      </div>

      {/* --- AI Summary Section --- */}
      <AnimatePresence>
        {summary && (
          <motion.div
            className="px-6 pb-4 border-b border-gray-200 dark:border-gray-700"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <h4 className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-2">
              AI Summary:
            </h4>
            <div
              className="prose prose-sm dark:prose-invert prose-ul:list-disc prose-ul:pl-5 space-y-1"
              dangerouslySetInnerHTML={{ __html: summary }}
            />
          </motion.div>
        )}
      </AnimatePresence>
      {summaryError && (
        <p className="px-6 pb-4 text-sm text-red-500">{summaryError}</p>
      )}
      {/* --- End AI Summary --- */}

      {/* Story Content (Preview / Full) */}
      <div className="px-6 pt-6 pb-6">
        {/* --- MODIFIED: Content wrapper --- */}
        <motion.div
          className={`prose prose-sm max-w-none text-gray-700 dark:text-gray-300 relative ${
            isExpanded ? '' : 'h-40 overflow-hidden'
          }`}
          animate={{ height: isExpanded ? 'auto' : '10rem' }} // 10rem = h-40
          transition={{ duration: 0.3, ease: 'easeInOut' }}
        >
          {story.content.split('\n').map((paragraph, pIndex) => {
            if (paragraph.startsWith('**') && paragraph.endsWith('**')) {
              return (
                <h3
                  key={pIndex}
                  className="text-lg font-semibold text-gray-900 dark:text-white mt-6 mb-3"
                >
                  {paragraph.slice(2, -2)}
                </h3>
              );
            }
            if (paragraph.startsWith('- ')) {
              return (
                <li key={pIndex} className="ml-4 mb-1">
                  {paragraph.slice(2)}
                </li>
              );
            }
            if (paragraph.trim()) {
              return (
                <p key={pIndex} className="mb-4 leading-relaxed">
                  {paragraph}
                </p>
              );
            }
            return <br key={pIndex} />;
          })}
          {/* Fade-out overlay, only when not expanded */}
          <AnimatePresence>
            {!isExpanded && (
              <motion.div
                className="absolute bottom-0 left-0 w-full h-16 bg-gradient-to-t from-white dark:from-gray-800 to-transparent"
                initial={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              />
            )}
          </AnimatePresence>
        </motion.div>
        {/* --- UPDATED: Read More Button --- */}
        <button
          onClick={() => setIsExpanded((prev) => !prev)}
          className="text-sm font-medium text-purple-600 dark:text-purple-400 hover:underline mt-2"
        >
          {isExpanded ? 'Show less' : 'Read full story...'}
        </button>
      </div>

      {/* Story Actions */}
      <div className="border-t border-gray-200 dark:border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-6">
            <button
              onClick={() => onLike(story.id)}
              className="flex items-center space-x-2 text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition"
            >
              {story.isLiked ? (
                <HeartSolid className="w-5 h-5 text-red-600" />
              ) : (
                <HeartIcon className="w-5 h-5" />
              )}
              <span className="text-sm font-medium">{story.likes}</span>
            </button>

            {/* --- UPDATED: Comment Button --- */}
            <button
              onClick={() => onCommentClick(story.id)}
              className="flex items-center space-x-2 text-gray-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 transition"
            >
              <ChatBubbleLeftIcon className="w-5 h-5" />
              <span className="text-sm">{commentCount}</span>
            </button>

            <button
              onClick={() => onBookmark(story.id)}
              className="flex items-center space-x-2 text-gray-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 transition"
            >
              {story.isBookmarked ? (
                <BookmarkSolid className="w-5 h-5 text-purple-600" />
              ) : (
                <BookmarkIcon className="w-5 h-5" />
              )}
            </button>

            {/* AI Summary Button */}
            <button
              onClick={handleGetSummary}
              disabled={isLoadingSummary}
              className="flex items-center space-x-1 text-gray-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 transition disabled:opacity-50"
            >
              {isLoadingSummary ? (
                <ArrowPathIcon className="w-5 h-5 animate-spin" />
              ) : (
                <SparklesIcon className="w-5 h-5" />
              )}
              <span className="text-sm font-medium">
                {isLoadingSummary
                  ? 'Summarizing...'
                  : summary
                  ? 'Hide Summary'
                  : 'Summarize (AI)'}
              </span>
            </button>
          </div>

          <div className="flex items-center space-x-3">
            <a
              href={`https://linkedin.com/in/${story.author.linkedin}`}
              target="_blank"
              rel="noopener noreferrer" // <-- Made active
              className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium"
            >
              LinkedIn
            </a>
            <button
              onClick={() => onRequestMentorship(story.author)} // <-- Made active
              className="flex items-center px-4 py-2 bg-purple-600 text-white text-sm rounded-lg hover:bg-purple-700 transition font-medium"
            >
              <EnvelopeIcon className="w-4 h-4 mr-1" />
              Request Mentorship
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
};

// --- Main Component ---
const SeniorStories = () => {
  const { addNotification } = useNotifications(); // Use the internal hook

  // --- MOVED DATA INSIDE COMPONENT ---
  const mockStories = [
    {
      id: '1',
      title:
        'From Zero to SDE-2 at Google: My Journey in Competitive Programming',
      content: `When I joined IIIT Nagpur in 2019, I barely knew what competitive programming was. Today, I'm working as a Software Development Engineer at Google. Here's how I made it happen.

**Starting Out (1st Year)**
I remember being intimidated by coding contests, but I started with simple problems on CodeChef and Codeforces. The key was consistency - I solved at least one problem every day.

**Building the Foundation (2nd Year)**
I joined our Coding Club and participated in every contest. Even when I ranked last, I learned something new. I focused on:
- Data Structures and Algorithms
- Time complexity analysis
- Different problem-solving paradigms

**The Breakthrough (3rd Year)**
This year changed everything. I reached Specialist on Codeforces and even made it to ICPC Regionals. The practice sessions with my team were intense but incredibly rewarding.

**Landing the Job (4th Year)**
The competitive programming background helped me crack coding interviews easily. Google's interview process was challenging, but all those late-night contest sessions paid off.

**Advice for Juniors:**
1. Start early, be consistent
2. Don't be afraid of failing contests
3. Focus on learning, not just ratings
4. Build a strong peer group
5. Practice mock interviews regularly

Remember, everyone's journey is different. Find what works for you and stick with it!`,
      author: {
        name: 'Rahul Sharma',
        year: 2023,
        branch: 'Computer Science',
        currentPosition: 'SDE-2 at Google',
        avatar:
          'https://images.pexels.com/photos/1212984/pexels-photo-1212984.jpeg',
        linkedin: 'rahul-sharma-dev',
        email: 'rahul.alumni@iiitn.ac.in',
      },
      domain: 'Competitive Programming',
      tags: ['Google', 'Competitive Programming', 'SDE', 'ICPC', 'Codeforces'],
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      likes: 67,
      commentCount: 2,
      isLiked: false,
      isBookmarked: false, // Changed comments to commentCount
      readTime: 8,
      category: 'Placement Journey',
    },
    {
      id: '2',
      title: 'Building AI Products at Microsoft: My Machine Learning Journey',
      content: `...`, // Content omitted for brevity
      author: {
        name: 'Priya Patel',
        year: 2022,
        branch: 'Computer Science',
        currentPosition: 'SDE at Microsoft',
        avatar:
          'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg',
        linkedin: 'priya-patel-ai',
        email: 'priya.alumni@iiitn.ac.in',
      },
      domain: 'AI/ML',
      tags: ['Microsoft', 'Machine Learning', 'AI', 'Azure', 'Research'],
      createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
      likes: 89,
      commentCount: 1,
      isLiked: true,
      isBookmarked: true, // Changed comments to commentCount
      readTime: 12,
      category: 'Career Journey',
    },
    {
      id: '3',
      title: 'From Idea to IPO: How I Built a FinTech Startup',
      content: `...`, // Content omitted for brevity
      author: {
        name: 'Aditya Verma',
        year: 2021,
        branch: 'Computer Science',
        currentPosition: 'CEO & Founder at FinanceFlow',
        avatar:
          'https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg',
        linkedin: 'aditya-verma-ceo',
        email: 'aditya.entrepreneur@financeflow.com',
      },
      domain: 'Entrepreneurship',
      tags: ['Startup', 'FinTech', 'IPO', 'Entrepreneurship', 'Funding'],
      createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
      likes: 156,
      commentCount: 0,
      isLiked: false,
      isBookmarked: false, // Changed comments to commentCount
      readTime: 15,
      category: 'Entrepreneurship',
    },
    {
      id: '4',
      title:
        'MS at Stanford: Research, Applications, and Life in Silicon Valley',
      content: `...`, // Content omitted for brevity
      author: {
        name: 'Sneha Singh',
        year: 2020,
        branch: 'Computer Science',
        currentPosition: 'MS Student at Stanford University',
        avatar:
          'https://images.pexels.com/photos/1239288/pexels-photo-1239288.jpeg',
        linkedin: 'sneha-singh-stanford',
        email: 'sneha.stanford@alumni.stanford.edu',
      },
      domain: 'Higher Education',
      tags: ['Stanford', 'MS', 'Research', 'GRE', 'Higher Studies'],
      createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
      likes: 98,
      commentCount: 2,
      isLiked: false,
      isBookmarked: true, // Changed comments to commentCount
      readTime: 18,
      category: 'Higher Studies',
    },
    // --- ADDING 10 NEW STORIES ---
    {
      id: '5',
      title: 'My Internship at a YC Startup (and how I got it)',
      content: `**The Hustle (2nd Year)**
I knew I wanted to work at a startup. I built 10 small web apps in 10 weeks. My portfolio was just a simple Next.js site, but it showed I could build and ship.
**The Application**
I cold-emailed 50 YC founders. 48 ignored me. 2 replied. 1 gave me an interview.
**The Interview**
It wasn't about complex algorithms. It was about *building*. "How would you build a notification system for this app?" I built a tiny prototype over the weekend. They hired me.
**My Advice:** Build. Things. Now.`,
      author: {
        name: 'Karan Gupta',
        year: 2024,
        branch: 'Computer Science',
        currentPosition: 'SDE Intern at YC S22 Startup',
        avatar:
          'https://images.pexels.com/photos/91227/pexels-photo-91227.jpeg',
        linkedin: 'karan-gupta-dev',
        email: 'karan.gupta@iiitn.ac.in',
      },
      domain: 'Web Development',
      tags: ['Internship', 'Startup', 'YC', 'Next.js', 'Portfolio'],
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      likes: 45,
      commentCount: 0,
      isLiked: false,
      isBookmarked: false,
      readTime: 5,
      category: 'Internship',
    },
    {
      id: '6',
      title: 'Kaggle Competitions: The Secret to my ML Internship',
      content: `**My Kaggle Journey**
I started Kaggle in my 3rd year. My first few competitions? I was in the bottom 50%. But I learned.
**Key Lessons:**
- Feature Engineering is 80% of the work.
- Read the discussion forums. Top Kagglers share their ideas.
- Don't just copy-paste notebooks. Understand *why* they work.
**The Result**
I achieved a Kaggle Expert rank. In my Microsoft interview, I spent 20 minutes discussing my approach to a Kaggle problem. They were more impressed by that than my grades.
**Advice:** Start a competition. Fail. Learn. Repeat.`,
      author: {
        name: 'Meera Sharma',
        year: 2023,
        branch: 'Electronics',
        currentPosition: 'Data Scientist Intern at Adobe',
        avatar:
          'https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg',
        linkedin: 'meera-sharma-ml',
        email: 'meera.sharma@iiitn.ac.in',
      },
      domain: 'AI/ML',
      tags: ['Kaggle', 'AI/ML', 'Internship', 'Data Science', 'Adobe'],
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      likes: 72,
      commentCount: 0,
      isLiked: true,
      isBookmarked: false,
      readTime: 6,
      category: 'Career Journey',
    },
    {
      id: '7',
      title: 'Building a Mars Rover for Robocon: My ECE Journey',
      content: `**The Challenge**
Robocon is not just a competition; it's a marathon. Our 3rd year, we decided to build an autonomous rover.
**The Tech:**
- **Hardware:** Raspberry Pi, Arduino, motor drivers, custom-built chassis.
- **Software:** Python with OpenCV for image recognition, ROS for navigation.
**The Failure**
First run? The rover spun in a circle. We spent 72 hours debugging a single faulty sensor.
**The Win:**
We didn't win Robocon, but we won "Best Autonomous Design." That project taught me more than any textbook. It showed me the power of systems integration.
**Advice:** Get your hands dirty. Break things. Fix them. That's real engineering.`,
      author: {
        name: 'Arjun Singh',
        year: 2022,
        branch: 'Electronics',
        currentPosition: 'Robotics Engineer at GreyOrange',
        avatar:
          'https://images.pexels.com/photos/1681010/pexels-photo-1681010.jpeg',
        linkedin: 'arjun-singh-robotics',
        email: 'arjun.singh@iiitn.ac.in',
      },
      domain: 'Electronics',
      tags: ['Robotics', 'Robocon', 'ECE', 'OpenCV', 'Raspberry Pi'],
      createdAt: new Date(Date.now() - 11 * 24 * 60 * 60 * 1000),
      likes: 58,
      commentCount: 0,
      isLiked: false,
      isBookmarked: true,
      readTime: 7,
      category: 'Project',
    },
    {
      id: '8',
      title: 'My Ph.D. Journey at CMU: Why I Chose Research',
      content: `**The Turning Point**
My B.Tech project on distributed systems got me hooked. I realized I didn't just want to *use* technology; I wanted to *invent* it.
**Why Ph.D.?**
A Ph.D. is not just a longer MS. It's training to become an independent researcher. It's tough, often lonely, but intellectually fulfilling.
**The Application:**
- Strong research-focused SOP.
- LORs from 3 professors I had done projects with.
- My B.Tech project was my biggest talking point.
**Life at CMU:**
It's all about research. Your "job" is to read, think, experiment, and write. It's the most challenging and rewarding thing I've ever done.
**Advice:** Only do a Ph.D. if you *love* research. If you just want a better job, an MS is a better path.`,
      author: {
        name: 'Dr. Anika Gupta',
        year: 2018,
        branch: 'Computer Science',
        currentPosition: 'Ph.D. Candidate at CMU',
        avatar:
          'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg',
        linkedin: 'anika-gupta-cmu',
        email: 'anika.gupta@cmu.edu',
      },
      domain: 'Higher Education',
      tags: ['PhD', 'CMU', 'Research', 'Higher Studies', 'Distributed Systems'],
      createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      likes: 112,
      commentCount: 0,
      isLiked: true,
      isBookmarked: true,
      readTime: 10,
      category: 'Higher Studies',
    },
    {
      id: '9',
      title: 'How I Cracked the Codeforces Expert Barrier',
      content: `**The Plateau**
I was stuck at 'Specialist' (1400-1599) for almost a year. I could solve A, B, and C, but D was always out of reach.
**The Shift in Strategy:**
1.  **Stop random problems:** I started focusing on topics. One week on dynamic programming, one week on graphs.
2.  **Upsolving:** After every contest, I *had* to solve one problem above my level. This was non-negotiable.
3.  **Virtual Contests:** I did virtual contests 3 times a week to simulate real pressure.
**The Result:**
My rating graph wasn't a straight line, but it started trending up. I finally hit Expert (1600+) during my 3rd year.
**Key Takeaway:** Don't just practice; practice *smart*. Identify your weaknesses and attack them.`,
      author: {
        name: 'Manoj Joshi',
        year: 2023,
        branch: 'Computer Science',
        currentPosition: 'SDE at Atlassian',
        avatar:
          'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg',
        linkedin: 'manoj-joshi-cp',
        email: 'manoj.joshi@iiitn.ac.in',
      },
      domain: 'Competitive Programming',
      tags: ['Codeforces', 'Expert', 'CP', 'Algorithms', 'Practice'],
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      likes: 34,
      commentCount: 0,
      isLiked: false,
      isBookmarked: false,
      readTime: 6,
      category: 'Placement Journey',
    },
    {
      id: '10',
      title: 'Full-Stack vs. Specialization: My Experience as a Web Developer',
      content: `**The Dilemma**
Should I be a full-stack generalist or a front-end/back-end specialist? I tried both.
**My Journey:**
- **2nd Year:** Learned React. Loved it. Called myself a "Frontend Developer."
- **3rd Year Internship:** Worked at a startup. They needed a backend fix. I had to learn Node.js and Express *on the job*.
- **4th Year:** I realized my value was in connecting both ends. I became a full-stack (MERN) developer.
**My View:**
- Start with a specialty (e.g., React). Get good at it.
- Then, learn the other end. You don't need to be an expert, but you *must* understand how it works.
- True "full-stack" means you can build, deploy, and maintain a whole product. That's what companies value.
**Advice:** Don't be afraid of the "other side" of the stack. True value lies in understanding the complete picture.`,
      author: {
        name: 'Nisha Desai',
        year: 2022,
        branch: 'Computer Science',
        currentPosition: 'Software Engineer at Swiggy',
        avatar:
          'https://images.pexels.com/photos/1181519/pexels-photo-1181519.jpeg',
        linkedin: 'nisha-desai-web',
        email: 'nisha.desai@iiitn.ac.in',
      },
      domain: 'Web Development',
      tags: ['Full-Stack', 'React', 'Node.js', 'Web Development', 'Career'],
      createdAt: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000),
      likes: 81,
      commentCount: 0,
      isLiked: true,
      isBookmarked: false,
      readTime: 7,
      category: 'Career Journey',
    },
    {
      id: '11',
      title: 'Failed My First Startup: Best Lessons Learned',
      content: `**The Idea (3rd Year)**
A platform to connect local tutors with students. We built it in 2 months.
**The Mistake**
We built what *we* thought was cool. We never asked a single student or tutor what they *actually* needed.
**The Crash**
We launched. We had 10 users. 8 were our friends. After 6 months, we shut it down.
**What I Learned:**
1.  **Talk to Users:** Your idea is worthless until a user validates it.
2.  **MVP means *Minimum*:** We added too many features. We should have launched with just a simple contact form.
3.  **Team is Everything:** My co-founder and I had different visions. It caused constant friction.
**The Silver Lining:**
I learned more from that 6-month failure than in 2 years of classes. My failure story was the main topic of my Amazon interview. They loved it.
**Advice:** Don't be afraid to fail. Fail fast, learn faster.`,
      author: {
        name: 'Vijay Kumar',
        year: 2021,
        branch: 'Electronics',
        currentPosition: 'Product Manager at Amazon',
        avatar:
          'https://images.pexels.com/photos/810775/pexels-photo-810775.jpeg',
        linkedin: 'vijay-kumar-pm',
        email: 'vijay.kumar@iiitn.ac.in',
      },
      domain: 'Entrepreneurship',
      tags: ['Startup', 'Failure', 'MVP', 'Product Management', 'Amazon'],
      createdAt: new Date(Date.now() - 40 * 24 * 60 * 60 * 1000),
      likes: 130,
      commentCount: 0,
      isLiked: false,
      isBookmarked: true,
      readTime: 6,
      category: 'Entrepreneurship',
    },
    {
      id: '12',
      title: 'Semiconductors: My Internship at Intel',
      content: `**Why ECE Core?**
Everyone was running towards CSE, but I loved hardware. The physics of how chips work fascinated me.
**The Internship:**
I applied for the Intel India Research Internship. The process was technical:
- **Round 1:** Test on Digital Logic, Analog Electronics, and Verilog.
- **Round 2:** Technical Interview on my B.Tech projects (I built a simple 4-bit processor on an FPGA).
- **Round 3:** HR interview.
**The Work:**
I worked on the pre-silicon validation team for their next-gen Xeon processors. It was mind-blowing. I was writing SystemVerilog testbenches to find bugs in a chip that didn't even exist yet.
**Advice for ECE Students:**
- Master your fundamentals (DLD, Analog, VLSI).
- Get hands-on with FPGAs.
- Learn Verilog or VHDL.
- Don't neglect scripting (Python/Perl are huge in VLSI).`,
      author: {
        name: 'Sunita Nair',
        year: 2022,
        branch: 'Electronics',
        currentPosition: 'Design Engineer at Intel',
        avatar:
          'https://images.pexels.com/photos/1065084/pexels-photo-1065084.jpeg',
        linkedin: 'sunita-nair-vlsi',
        email: 'sunita.nair@iiitn.ac.in',
      },
      domain: 'Electronics',
      tags: ['Intel', 'VLSI', 'ECE', 'Internship', 'Verilog', 'FPGA'],
      createdAt: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000),
      likes: 77,
      commentCount: 0,
      isLiked: false,
      isBookmarked: false,
      readTime: 9,
      category: 'Internship',
    },
    {
      id: '13',
      title: 'Beyond the Hype: A Realistic Guide to Deep Learning Projects',
      content: `**The Hype is Real... But Misleading**
Everyone wants to build the next ChatGPT. But most of your job in AI/ML is *not* building models.
**What ML is *Really* About:**
1.  **Data:** 90% of my time is data cleaning, data collection, and data annotation. Your model is only as good as your data.
2.  **Problem Formulation:** "Can we use AI?" is the wrong question. "What is the *best* way to solve this problem?" is the right one. Sometimes, the answer is just a simple \`if\` statement.
3.  **Deployment & Monitoring:** Building a model is step 1. Getting it to run in production, monitoring for data drift, and re-training it is the *real* job.
**Advice for Projects:**
- **Don't** just re-use the MNIST or Titanic datasets.
- **Do:** Find a unique dataset (e.g., from a government website, or scrape your own).
- **Do:** Build a simple web app (using Flask/Streamlit) to *serve* your model.
- **Do:** Explain *why* you chose your model, not just the accuracy score.`,
      author: {
        name: 'Alisha Khan',
        year: 2023,
        branch: 'Computer Science',
        currentPosition: 'ML Engineer at a Startup',
        avatar:
          'https://images.pexels.com/photos/1130626/pexels-photo-1130626.jpeg',
        linkedin: 'alisha-khan-ml',
        email: 'alisha.khan@iiitn.ac.in',
      },
      domain: 'AI/ML',
      tags: [
        'Deep Learning',
        'Projects',
        'Data Science',
        'Deployment',
        'MLOps',
      ],
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      likes: 62,
      commentCount: 0,
      isLiked: true,
      isBookmarked: true,
      readTime: 7,
      category: 'Career Journey',
    },
    {
      id: '14',
      title: 'MBA after B.Tech? Why I Chose IIM-A',
      content: `**Tech or Management?**
I was a decent coder, but I was more interested in the "why" than the "how." Why are we building this? Who is it for? What's the business model?
**Preparing for CAT:**
- **4th Year:** I started my CAT prep alongside my final year project.
- **Consistency:** 2 hours every single day.
- **Mock Tests:** I took over 40 mock tests. Analyzing them was more important than taking them.
**The IIM-A Interview:**
They didn't ask me to code. They asked about my B.Tech project's *business impact*. They asked about my opinions on the FinTech industry (referencing my internship).
**Why an MBA?**
A B.Tech teaches you how to build a product. An MBA teaches you how to build a *business*.
**Advice:**
An MBA isn't an "escape" from tech. It's a pivot. Be very clear about *why* you want to do it.`,
      author: {
        name: 'Ravi Verma',
        year: 2019,
        branch: 'Electronics',
        currentPosition: 'Student at IIM Ahmedabad',
        avatar:
          'https://images.pexels.com/photos/837358/pexels-photo-837358.jpeg',
        linkedin: 'ravi-verma-iima',
        email: 'ravi.verma@iima.ac.in',
      },
      domain: 'Higher Education',
      tags: ['MBA', 'CAT', 'IIM', 'Higher Studies', 'Management'],
      createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
      likes: 105,
      commentCount: 0,
      isLiked: false,
      isBookmarked: false,
      readTime: 8,
      category: 'Higher Studies',
    },
  ];

  const domains = [
    {
      id: 'all',
      name: 'All Domains',
      icon: BookOpenIcon,
      color: 'text-gray-600',
    },
    {
      id: 'Competitive Programming',
      name: 'Competitive Programming',
      icon: RocketLaunchIcon,
      color: 'text-blue-600',
    },
    {
      id: 'AI/ML',
      name: 'AI/ML',
      icon: LightBulbIcon,
      color: 'text-purple-600',
    },
    {
      id: 'Web Development',
      name: 'Web Development',
      icon: BriefcaseIcon,
      color: 'text-green-600',
    },
    {
      id: 'Entrepreneurship',
      name: 'Entrepreneurship',
      icon: RocketLaunchIcon,
      color: 'text-orange-600',
    },
    {
      id: 'Higher Education',
      name: 'Higher Studies',
      icon: AcademicCapIcon,
      color: 'text-red-600',
    },
  ];

  // --- NEW: Mock Comments Data ---
  const mockComments: { [storyId: string]: Comment[] } = {
    '1': [
      {
        id: 'c1-1',
        author: {
          name: 'Priya Patel',
          avatar:
            'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg',
        },
        text: 'This is so inspiring, Rahul! Congrats!',
        timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      },
      {
        id: 'c1-2',
        author: {
          name: 'Aditya Verma',
          avatar:
            'https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg',
        },
        text: 'Consistency is truly the key. Well said.',
        timestamp: new Date(Date.now() - 1 * 22 * 60 * 60 * 1000),
      },
    ],
    '2': [
      {
        id: 'c2-1',
        author: {
          name: 'Rahul Sharma',
          avatar:
            'https://images.pexels.com/photos/1212984/pexels-photo-1212984.jpeg',
        },
        text: 'Awesome journey, Priya! That chatbot project sounds cool.',
        timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      },
    ],
    '3': [],
    '4': [
      {
        id: 'c4-1',
        author: {
          name: 'Priya Patel',
          avatar:
            'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg',
        },
        text: 'Congratulations, Sneha! Stanford is amazing.',
        timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      },
      {
        id: 'c4-2',
        author: {
          name: 'Rahul Sharma',
          avatar:
            'https://images.pexels.com/photos/1212984/pexels-photo-1212984.jpeg',
        },
        text: 'Your research profile looks solid. Well deserved!',
        timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      },
    ],
    '5': [],
    '6': [],
    '7': [],
    '8': [],
    '9': [],
    '10': [],
    '11': [],
    '12': [],
    '13': [],
    '14': [],
  };
  // --- END MOVED DATA ---

  const [selectedDomain, setSelectedDomain] = useState('all');
  const [stories, setStories] = useState(mockStories);
  const [sortBy, setSortBy] = useState<'recent' | 'popular' | 'bookmarked'>(
    'recent'
  );

  // --- State for Modals ---
  const [isMentorshipModalOpen, setIsMentorshipModalOpen] = useState(false);
  const [currentAuthor, setCurrentAuthor] = useState<{
    name: string;
    email: string;
  } | null>(null);
  const [isCommentModalOpen, setIsCommentModalOpen] = useState(false);
  const [selectedStoryForComments, setSelectedStoryForComments] = useState<
    (typeof mockStories)[0] | null
  >(null);

  // --- State for Comments ---
  const [comments, setComments] = useState(mockComments);

  const filteredStories = stories
    .filter(
      (story) => selectedDomain === 'all' || story.domain === selectedDomain
    )
    .sort((a, b) => {
      switch (sortBy) {
        case 'popular':
          return b.likes - a.likes;
        case 'bookmarked':
          return (b.isBookmarked ? 1 : 0) - (a.isBookmarked ? 1 : 0);
        case 'recent':
        default:
          return b.createdAt.getTime() - a.createdAt.getTime();
      }
    });

  const handleLike = (storyId: string) => {
    setStories((prev) =>
      prev.map((story) =>
        story.id === storyId
          ? {
              ...story,
              isLiked: !story.isLiked,
              likes: story.isLiked ? story.likes - 1 : story.likes + 1,
            }
          : story
      )
    );
  };

  const handleBookmark = (storyId: string) => {
    const story = stories.find((s) => s.id === storyId);
    if (!story) return;

    setStories((prev) =>
      prev.map((s) =>
        s.id === storyId ? { ...s, isBookmarked: !s.isBookmarked } : s
      )
    );

    addNotification({
      type: 'success',
      title: story.isBookmarked ? 'Bookmark Removed' : 'Story Bookmarked',
      message: story.isBookmarked
        ? 'Story removed from bookmarks'
        : 'Story saved to your bookmarks',
    });
  };

  const handleOpenMentorshipModal = (author: {
    name: string;
    email: string;
  }) => {
    setCurrentAuthor(author);
    setIsMentorshipModalOpen(true);
  };

  // --- NEW: Comment Handlers ---
  const handleOpenComments = (storyId: string) => {
    const story = stories.find((s) => s.id === storyId);
    if (story) {
      setSelectedStoryForComments(story);
      setIsCommentModalOpen(true);
    }
  };

  const handleAddComment = (commentText: string) => {
    if (!selectedStoryForComments) return;

    const storyId = selectedStoryForComments.id;
    const newComment: Comment = {
      id: crypto.randomUUID(),
      author: {
        name: 'Current User',
        avatar: 'https://placehold.co/40x40/9333EA/FFFFFF?text=ME',
      }, // Mock current user
      text: commentText,
      timestamp: new Date(),
    };

    // Update comments state
    setComments((prev) => ({
      ...prev,
      [storyId]: [...(prev[storyId] || []), newComment],
    }));

    // Update story comment count in stories state
    setStories((prevStories) =>
      prevStories.map((story) =>
        story.id === storyId
          ? { ...story, commentCount: (story.commentCount || 0) + 1 } // Use commentCount
          : story
      )
    );
  };
  // --- End Comment Handlers ---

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
            <BookOpenIcon className="w-8 h-8 text-purple-600 mr-3" />
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Senior Stories
            </h1>
          </div>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Learn from the experiences of your seniors. Get insights about
            placement preparation, higher studies, entrepreneurship, and
            domain-specific career advice from IIIT Nagpur alumni.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <motion.div
            className="space-y-6 lg:sticky lg:top-8 lg:self-start"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            {/* Domain Filter */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
                Domains
              </h3>
              <div className="space-y-2">
                {domains.map((domain) => (
                  <button
                    key={domain.id}
                    onClick={() => setSelectedDomain(domain.id)}
                    className={`w-full flex items-center text-left px-3 py-2 rounded-lg transition ${
                      selectedDomain === domain.id
                        ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    <domain.icon
                      className={`w-5 h-5 mr-3 ${
                        selectedDomain === domain.id
                          ? 'text-purple-600 dark:text-purple-400'
                          : domain.color
                      }`}
                    />
                    <span className="text-sm">{domain.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Sort Options */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
                Sort By
              </h3>
              <div className="space-y-2">
                <button
                  onClick={() => setSortBy('recent')}
                  className={`w-full text-left px-3 py-2 rounded-lg transition ${
                    sortBy === 'recent'
                      ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  <CalendarIcon className="w-4 h-4 inline mr-2" />
                  Most Recent
                </button>
                <button
                  onClick={() => setSortBy('popular')}
                  className={`w-full text-left px-3 py-2 rounded-lg transition ${
                    sortBy === 'popular'
                      ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  <StarIcon className="w-4 h-4 inline mr-2" />
                  Most Popular
                </button>
                <button
                  onClick={() => setSortBy('bookmarked')}
                  className={`w-full text-left px-3 py-2 rounded-lg transition ${
                    sortBy === 'bookmarked'
                      ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  <BookmarkIcon className="w-4 h-4 inline mr-2" />
                  Bookmarked
                </button>
              </div>
            </div>

            {/* Stats */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
                Statistics
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    Total Stories
                  </span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {stories.length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    Bookmarked
                  </span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {stories.filter((s) => s.isBookmarked).length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    Total Likes
                  </span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {stories.reduce((sum, s) => sum + s.likes, 0)}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Stories */}
          <div className="lg:col-span-3 space-y-8">
            {filteredStories.length === 0 ? (
              <motion.div
                className="text-center py-12"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                <BookOpenIcon className="w-16 h-16 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  No stories found
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Try selecting a different domain or sort option
                </p>
              </motion.div>
            ) : (
              filteredStories.map((story) => (
                <StoryCard
                  key={story.id}
                  story={story}
                  commentCount={comments[story.id]?.length || 0} // Pass dynamic comment count
                  onLike={handleLike}
                  onBookmark={handleBookmark}
                  onRequestMentorship={handleOpenMentorshipModal}
                  onCommentClick={handleOpenComments} // Pass comment click handler
                />
              ))
            )}
          </div>
        </div>
      </div>

      {/* Render Modals */}
      <AnimatePresence>
        {isMentorshipModalOpen && currentAuthor && (
          <MentorshipModal
            isOpen={isMentorshipModalOpen}
            onClose={() => setIsMentorshipModalOpen(false)}
            author={currentAuthor}
            addNotification={addNotification} // Pass the internal function
          />
        )}

        {isCommentModalOpen && selectedStoryForComments && (
          <CommentModal
            isOpen={isCommentModalOpen}
            onClose={() => setIsCommentModalOpen(false)}
            storyTitle={selectedStoryForComments.title}
            comments={comments[selectedStoryForComments.id] || []}
            onAddComment={handleAddComment}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

// --- Main App Wrapper ---
// This is the component you should export and use in your app.
// It wraps SeniorStories in the NotificationProvider.
const AppWrapper = () => {
  return (
    <NotificationProvider>
      <SeniorStories />
    </NotificationProvider>
  );
};

export default AppWrapper;
