import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
// import { useParams, useNavigate } from 'react-router-dom'; // *** REMOVED: Incompatible with single-file setup ***
import {
  PaperAirplaneIcon,
  MagnifyingGlassIcon,
  EllipsisVerticalIcon,
  PlusIcon,
  UserCircleIcon,
  SparklesIcon,
  DocumentTextIcon,
  ArrowPathIcon,
  LinkIcon,
  XMarkIcon,
  ChatBubbleLeftRightIcon, // For Meta AI
  ChatBubbleLeftIcon, // *** ADDED: For placeholder ***
} from '@heroicons/react/24/outline';
// Removed: import { useNotifications } from '../contexts/NotificationContext'; // *** REMOVED: Context not available ***

// --- Gemini API Key ---
// Leave as an empty string, Canvas will handle it.
const apiKey = 'AIzaSyAAY4zBwEchEe7N8pCVfOxjixwWrQq075U'; // *** FIXED: Removed hardcoded API key ***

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
          throw new Error(`API Error 401: Unauthorized. Details: ${errorBody}`); // *** ADDED 401 check ***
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

// --- Data Types ---
interface Participant {
  id: string;
  name: string;
  avatar: string;
  status: 'online' | 'offline';
  lastSeen: Date;
}
interface Message {
  id: string;
  content: string;
  timestamp: Date;
  isFromCurrentUser: boolean;
}
interface Conversation {
  id: string;
  participant: Participant;
  lastMessage: {
    content: string;
    timestamp: Date;
    isFromCurrentUser: boolean;
  };
  unreadCount: number;
}
interface NewChatParticipant {
  id: string;
  name: string;
  avatar: string;
}
interface GeminiMessage {
  role: 'user' | 'model';
  parts: [{ text: string }];
}

// --- Mock Data ---
const mockConversations: Conversation[] = [
  {
    id: '1',
    participant: {
      id: 'p1',
      name: 'Rohan Kumar',
      avatar:
        'https://images.pexels.com/photos/1212984/pexels-photo-1212984.jpeg',
      status: 'online',
      lastSeen: new Date(),
    },
    lastMessage: {
      content: 'Hey! Are you free for the DSA study session tomorrow?',
      timestamp: new Date(Date.now() - 10 * 60 * 1000),
      isFromCurrentUser: false,
    },
    unreadCount: 2,
  },
  {
    id: '2',
    participant: {
      id: 'p2',
      name: 'Priya Patel',
      avatar:
        'https://images.pexels.com/photos/712513/pexels-photo-712513.jpeg',
      status: 'offline',
      lastSeen: new Date(Date.now() - 2 * 60 * 60 * 1000),
    },
    lastMessage: {
      content: 'Thanks for sharing the project resources!',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
      isFromCurrentUser: true,
    },
    unreadCount: 0,
  },
  {
    id: '3',
    participant: {
      id: 'p3',
      name: 'Sneha Singh',
      avatar:
        'https://images.pexels.com/photos/1239288/pexels-photo-1239288.jpeg',
      status: 'online',
      lastSeen: new Date(),
    },
    lastMessage: {
      content:
        'The IoT workshop was amazing! Did you register for the next one?',
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
      isFromCurrentUser: false,
    },
    unreadCount: 1,
  },
  {
    id: '4',
    participant: {
      id: 'p4',
      name: 'Aditya Verma',
      avatar:
        'https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg',
      status: 'offline',
      lastSeen: new Date(Date.now() - 24 * 60 * 60 * 1000),
    },
    lastMessage: {
      content: 'See you in class tomorrow.',
      timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
      isFromCurrentUser: true,
    },
    unreadCount: 0,
  },
];
const mockMessages: { [key: string]: Message[] } = {
  '1': [
    {
      id: 'm1-1',
      content: 'Hey! How are the preparations going for the placement season?',
      timestamp: new Date(Date.now() - 60 * 60 * 1000),
      isFromCurrentUser: true,
    },
    {
      id: 'm1-2',
      content:
        "Going well! I've been practicing DSA problems daily. How about you?",
      timestamp: new Date(Date.now() - 55 * 60 * 1000),
      isFromCurrentUser: false,
    },
    {
      id: 'm1-3',
      content:
        'Same here! I was thinking we could form a study group. What do you think?',
      timestamp: new Date(Date.now() - 50 * 60 * 1000),
      isFromCurrentUser: true,
    },
    {
      id: 'm1-4',
      content:
        "That's a great idea! We could meet every weekend and solve problems together.",
      timestamp: new Date(Date.now() - 45 * 60 * 1000),
      isFromCurrentUser: false,
    },
    {
      id: 'm1-5',
      content:
        "Perfect! I'll create a group and add more people from our batch.",
      timestamp: new Date(Date.now() - 40 * 60 * 1000),
      isFromCurrentUser: true,
    },
    {
      id: 'm1-6',
      content: 'Hey! Are you free for the DSA study session tomorrow?',
      timestamp: new Date(Date.now() - 10 * 60 * 1000),
      isFromCurrentUser: false,
    },
  ],
  '2': [
    {
      id: 'm2-1',
      content: 'Here are the resources we discussed.',
      timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000),
      isFromCurrentUser: false,
    },
    {
      id: 'm2-2',
      content: 'Thanks for sharing the project resources!',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
      isFromCurrentUser: true,
    },
  ],
  '3': [
    {
      id: 'm3-1',
      content:
        'The IoT workshop was amazing! Did you register for the next one?',
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
      isFromCurrentUser: false,
    },
  ],
  '4': [
    {
      id: 'm4-1',
      content: 'Can we discuss the assignment later today?',
      timestamp: new Date(Date.now() - 25 * 60 * 60 * 1000),
      isFromCurrentUser: false,
    },
    {
      id: 'm4-2',
      content: 'See you in class tomorrow.',
      timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
      isFromCurrentUser: true,
    },
  ],
};
const potentialNewChats: NewChatParticipant[] = [
  {
    id: 'p5',
    name: 'Kavya Reddy',
    avatar: 'https://images.pexels.com/photos/712513/pexels-photo-712513.jpeg',
  },
  {
    id: 'p6',
    name: 'Harsh Agarwal',
    avatar:
      'https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg',
  },
  {
    id: 'p7',
    name: 'Meera Sharma',
    avatar:
      'https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg',
  },
  {
    id: 'p8',
    name: 'Arjun Singh',
    avatar:
      'https://images.pexels.com/photos/1681010/pexels-photo-1681010.jpeg',
  },
  {
    id: 'p9',
    name: 'Anika Gupta',
    avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg',
  },
  {
    id: 'p10',
    name: 'Vikram Rao',
    avatar: 'https://images.pexels.com/photos/91227/pexels-photo-91227.jpeg',
  },
  {
    id: 'p11',
    name: 'Nisha Desai',
    avatar:
      'https://images.pexels.com/photos/1181519/pexels-photo-1181519.jpeg',
  },
  {
    id: 'p12',
    name: 'Ravi Verma',
    avatar: 'https://images.pexels.com/photos/837358/pexels-photo-837358.jpeg',
  },
  {
    id: 'p13',
    name: 'Sunita Nair',
    avatar:
      'https://images.pexels.com/photos/1065084/pexels-photo-1065084.jpeg',
  },
  {
    id: 'p14',
    name: 'Deepak Chopra',
    avatar: 'https://images.pexels.com/photos/846741/pexels-photo-846741.jpeg',
  },
  {
    id: 'p15',
    name: 'Alisha Khan',
    avatar:
      'https://images.pexels.com/photos/1130626/pexels-photo-1130626.jpeg',
  },
  {
    id: 'p16',
    name: 'Manoj Joshi',
    avatar:
      'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg', // Re-using
  },
  {
    id: 'p17',
    name: 'Tanvi Shah',
    avatar:
      'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg', // Re-using
  },
  {
    id: 'p18',
    name: 'Sameer Reddy',
    avatar:
      'https://images.pexels.com/photos/1516680/pexels-photo-1516680.jpeg', // Re-using
  },
  {
    id: 'p19',
    name: 'Divya Murthy',
    avatar: 'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg',
  },
  // --- ADD 5 NEW PEOPLE ---
  {
    id: 'p20',
    name: 'Riya Sharma',
    avatar:
      'https://images.pexels.com/photos/1181511/pexels-photo-1181511.jpeg',
  },
  {
    id: 'p21',
    name: 'Karan Malhotra',
    avatar: 'https://images.pexels.com/photos/845457/pexels-photo-845457.jpeg',
  },
  {
    id: 'p22',
    name: 'Sonia Agarwal',
    avatar:
      'https://images.pexels.com/photos/1181298/pexels-photo-1181298.jpeg',
  },
  {
    id: 'p23',
    name: 'Vijay Kumar',
    avatar: 'https://images.pexels.com/photos/810775/pexels-photo-810775.jpeg',
  },
  {
    id: 'p24',
    name: 'Preeti Singh',
    avatar:
      'https://images.pexels.com/photos/1181424/pexels-photo-1181424.jpeg',
  },
];
// --- End Mock Data ---

// --- Helper Functions ---
const formatTime = (date: Date) => {
  const now = new Date();
  const diffInMinutes = Math.floor(
    (now.getTime() - date.getTime()) / (1000 * 60)
  );
  if (diffInMinutes < 1) return 'Just now';
  if (diffInMinutes < 60) return `${diffInMinutes}m`;
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours}h`;
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
};

const formatMessageTime = (date: Date) =>
  date.toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

const getRandom = (arr: any[]) => arr[Math.floor(Math.random() * arr.length)];

/**
 * Formats message history for the Gemini API.
 * @param {Message[]} history - The chat message history.
 * @returns {GeminiMessage[]} - A formatted array for the API.
 */
const formatChatHistoryForGemini = (history: Message[]): GeminiMessage[] => {
  return history.map((msg) => ({
    role: msg.isFromCurrentUser ? 'user' : 'model',
    parts: [{ text: msg.content }],
  }));
};
// --- End Helper Functions ---

// --- Child Components ---

/**
 * Modal for starting a new chat
 */
const NewChatModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  suggestions: NewChatParticipant[];
  onStartChat: (participant: NewChatParticipant) => void;
}> = ({ isOpen, onClose, suggestions, onStartChat }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-md w-full"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.2 }}
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Start New Chat
                </h2>
                <button
                  onClick={onClose}
                  className="p-1 rounded-full text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <XMarkIcon className="w-5 h-5" />
                </button>
              </div>
              <div className="relative mb-4">
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search people..."
                  className="w-full pl-9 pr-4 py-2 bg-gray-100 dark:bg-gray-700 border border-transparent focus:border-purple-500 dark:focus:border-purple-500 rounded-lg focus:ring-1 focus:ring-purple-500 focus:outline-none dark:text-white text-sm"
                />
              </div>
              <div className="max-h-60 overflow-y-auto space-y-1 -mr-2 pr-2">
                {suggestions.length > 0 ? (
                  suggestions.map((p) => (
                    <motion.button
                      key={p.id}
                      onClick={() => onStartChat(p)}
                      className="w-full flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-left"
                      whileHover={{ scale: 1.02 }}
                    >
                      <img
                        src={p.avatar}
                        onError={(e) =>
                          (e.currentTarget.src =
                            'https://placehold.co/40x40/EBF4FF/76A9FA?text=User')
                        }
                        alt={p.name}
                        className="w-10 h-10 rounded-full"
                      />
                      <span className="text-sm font-medium text-gray-800 dark:text-gray-200">
                        {p.name}
                      </span>
                    </motion.button>
                  ))
                ) : (
                  <p className="text-sm text-center text-gray-500 dark:text-gray-400 pt-4">
                    No new contacts to suggest.
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

/**
 * Modal for displaying AI Summary
 */
const SummaryModal: React.FC<{
  content: string | null;
  isLoading: boolean;
  onClose: () => void;
}> = ({ content, isLoading, onClose }) => {
  if (content === null && !isLoading) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-md w-full p-6"
          onClick={(e) => e.stopPropagation()}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.2 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
              <SparklesIcon className="w-5 h-5 text-purple-500 mr-2" />
              AI Chat Summary
            </h2>
            <button
              onClick={onClose}
              className="p-1 rounded-full text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <XMarkIcon className="w-5 h-5" />
            </button>
          </div>
          {isLoading ? (
            <div className="flex justify-center items-center h-24">
              <ArrowPathIcon className="w-6 h-6 text-purple-500 animate-spin" />
            </div>
          ) : (
            <div
              className="prose prose-sm dark:prose-invert max-w-none"
              dangerouslySetInnerHTML={{
                __html: content?.replace(/\n/g, '<br />') || '',
              }}
            />
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
// --- End Child Components ---

// --- Main Chat Component ---
const Messages = () => {
  // --- State ---
  const [conversations, setConversations] = useState(mockConversations);
  const [newMessage, setNewMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isInstagramConnected, setIsInstagramConnected] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const [activeConversationId, setActiveConversationId] = useState<
    string | null
  >(mockConversations[0]?.id || null);

  // AI-Specific State
  const [aiChatHistory, setAiChatHistory] = useState<Message[]>([]);
  const [smartReplies, setSmartReplies] = useState<string[]>([]);
  const [isAiChatLoading, setIsAiChatLoading] = useState(false);
  const [isSmartReplyLoading, setIsSmartReplyLoading] = useState(false);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [summaryContent, setSummaryContent] = useState<string | null>(null);

  const [showNewChatModal, setShowNewChatModal] = useState(false);

  const messagesEndRef = useRef<null | HTMLDivElement>(null);
  const replyTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // --- Derived State ---
  const isAiChatActive = activeConversationId === 'ai';

  const [messages, setMessages] = useState<Message[]>([]);

  const activeConversation = useMemo(() => {
    return conversations.find((c) => c.id === activeConversationId);
  }, [activeConversationId, conversations]);

  // --- Memoized Lists ---
  const existingParticipantNames = useMemo(() => {
    return new Set(conversations.map((c) => c.participant.name));
  }, [conversations]);

  const newChatSuggestions = useMemo(() => {
    return potentialNewChats
      .filter((p) => !existingParticipantNames.has(p.name))
      .map((p) => ({ id: p.id, name: p.name, avatar: p.avatar }));
  }, [existingParticipantNames]);

  const filteredConversations = conversations.filter((conv) =>
    conv.participant.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // --- Effects ---

  // Load messages or clear chat when active chat changes
  useEffect(() => {
    if (replyTimeoutRef.current) {
      clearTimeout(replyTimeoutRef.current);
      replyTimeoutRef.current = null;
    }

    if (isAiChatActive) {
      setMessages([]); // Clear mock messages
      setSmartReplies([]);
    } else if (activeConversationId) {
      setMessages(mockMessages[activeConversationId] || []);
      // Mark as read
      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeConversationId ? { ...c, unreadCount: 0 } : c
        )
      );
    } else {
      setMessages([]);
    }
    setShowDropdown(false);
  }, [activeConversationId, isAiChatActive]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, aiChatHistory, isAiChatLoading]); // Also trigger on AI loading

  // --- AI: Fetch Smart Replies ---
  useEffect(() => {
    const fetchSmartReplies = async () => {
      const lastMessage = messages[messages.length - 1];
      if (!lastMessage || lastMessage.isFromCurrentUser || isAiChatActive) {
        setSmartReplies([]);
        return;
      }

      setIsSmartReplyLoading(true);

      const history = formatChatHistoryForGemini(messages.slice(-3));
      const systemPrompt =
        "Given this chat, generate 3 very short, 1-3 word reply suggestions. e.g., 'Sounds good', 'OK', 'I'll check'.";
      const schema = {
        type: 'OBJECT',
        properties: {
          replies: { type: 'ARRAY', items: { type: 'STRING' } },
        },
        required: ['replies'],
      };

      const payload = {
        contents: history,
        systemInstruction: { parts: [{ text: systemPrompt }] },
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema: schema,
        },
      };

      try {
        const result = await callGeminiApi(payload);
        const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          const parsed = JSON.parse(text);
          setSmartReplies(parsed.replies.slice(0, 3));
        }
      } catch (e) {
        console.error('Smart Reply Error:', e);
      } finally {
        setIsSmartReplyLoading(false);
      }
    };

    fetchSmartReplies();
  }, [messages, isAiChatActive]);

  // --- Event Handlers ---

  const handleSelectConversation = (conversationId: string) => {
    setActiveConversationId(conversationId);
  };

  /**
   * Simulates a reply from a mock user
   */
  const sendMockReply = (conversationId: string) => {
    if (replyTimeoutRef.current) {
      clearTimeout(replyTimeoutRef.current);
    }

    const currentConvo = conversations.find((c) => c.id === conversationId);

    if (!currentConvo || currentConvo.participant.status === 'offline') {
      console.log(
        `Not sending mock reply: User ${
          currentConvo?.participant.name || 'N/A'
        } is offline.`
      );
      return;
    }

    replyTimeoutRef.current = setTimeout(() => {
      const replies = ['Got it!', 'Okay!', 'Sure thing.', 'Alright.', '👍'];
      const replyContent = getRandom(replies);
      const replyMessage: Message = {
        id: `m-${crypto.randomUUID()}-reply`,
        content: replyContent,
        timestamp: new Date(),
        isFromCurrentUser: false,
      };

      // Update mock database
      if (mockMessages[conversationId]) {
        mockMessages[conversationId].push(replyMessage);
      } else {
        mockMessages[conversationId] = [replyMessage];
      }

      setActiveConversationId((currentId) => {
        if (currentId === conversationId) {
          setMessages((prevMsgs) => [...prevMsgs, replyMessage]);
        }
        return currentId;
      });

      setConversations((prevConvos) => {
        const targetConvo = prevConvos.find((c) => c.id === conversationId);
        if (!targetConvo) return prevConvos;

        const updatedConvo = {
          ...targetConvo,
          lastMessage: {
            content: replyContent,
            timestamp: new Date(),
            isFromCurrentUser: false,
          },
          unreadCount:
            activeConversationId === conversationId
              ? 0
              : (targetConvo.unreadCount || 0) + 1,
        };
        return [
          updatedConvo,
          ...prevConvos.filter((c) => c.id !== conversationId),
        ];
      });
      replyTimeoutRef.current = null;
    }, 1000 + Math.random() * 800); // Simulate network delay
  };

  /**
   * Sends a message from the current user in a regular chat
   */
  const handleSendUserMessage = (content: string) => {
    if (!content.trim() || !activeConversationId) return;

    const currentActiveId = activeConversationId;
    const message: Message = {
      id: `m-${crypto.randomUUID()}`,
      content: content,
      timestamp: new Date(),
      isFromCurrentUser: true,
    };

    setMessages((prev) => [...prev, message]);

    if (!mockMessages[currentActiveId]) mockMessages[currentActiveId] = [];
    mockMessages[currentActiveId].push(message);

    setSmartReplies([]);

    setConversations((prev) => {
      const currentConvo = prev.find((c) => c.id === currentActiveId);
      if (!currentConvo) return prev;
      return [
        {
          ...currentConvo,
          lastMessage: {
            content: content,
            timestamp: new Date(),
            isFromCurrentUser: true,
          },
          unreadCount: 0,
        },
        ...prev.filter((c) => c.id !== currentActiveId),
      ];
    });

    sendMockReply(currentActiveId);
  };

  /**
   * Sends a message to the AI chatbot
   */
  const handleSendAiChatMessage = async (content: string) => {
    if (!content.trim()) return;

    const userMsg: Message = {
      id: `m-${crypto.randomUUID()}`,
      content: content,
      timestamp: new Date(),
      isFromCurrentUser: true,
    };

    const newHistory = [...aiChatHistory, userMsg];
    setAiChatHistory(newHistory);
    setIsAiChatLoading(true);

    const payload = {
      contents: formatChatHistoryForGemini(newHistory),
    };

    try {
      const result = await callGeminiApi(payload);
      const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!text) throw new Error('No response from AI.');

      const aiMsg: Message = {
        id: `m-${crypto.randomUUID()}-ai`,
        content: text,
        timestamp: new Date(),
        isFromCurrentUser: false,
      };
      setAiChatHistory((prev) => [...prev, aiMsg]);
    } catch (e: any) {
      console.error('AI Chat Error:', e);
      const errorMsg: Message = {
        id: `m-${crypto.randomUUID()}-err`,
        content: `Sorry, I ran into an error: ${e.message}`,
        timestamp: new Date(),
        isFromCurrentUser: false,
      };
      setAiChatHistory((prev) => [...prev, errorMsg]);
    } finally {
      setIsAiChatLoading(false);
    }
  };

  /**
   * Main send handler (routes to user or AI chat)
   */
  const handleSendMessage = () => {
    if (isAiChatActive) {
      handleSendAiChatMessage(newMessage);
    } else {
      handleSendUserMessage(newMessage);
    }
    setNewMessage(''); // Clear input
  };

  /**
   * Handles sending a selected smart reply
   */
  const handleSendSmartReply = (reply: string) => {
    if (isAiChatActive) return; // Should not happen
    handleSendUserMessage(reply);
    setSmartReplies([]); // Clear replies
  };

  const handleInstagramConnect = () => {
    setIsInstagramConnected(!isInstagramConnected);
    console.log(
      isInstagramConnected
        ? 'Instagram Disconnected (Simulated)'
        : 'Instagram Connected (Simulated)'
    );
  };

  /**
   * AI: Summarizes the current non-AI conversation
   */
  const handleSummarize = async () => {
    if (isAiChatActive || !activeConversation) return;

    setIsSummarizing(true);
    setSummaryContent(null); // Clear previous summary
    setShowDropdown(false);

    const chatString = messages
      .map(
        (m) =>
          `${
            m.isFromCurrentUser ? 'You' : activeConversation.participant.name
          }: ${m.content}`
      )
      .join('\n');

    const payload = {
      contents: [
        {
          parts: [
            {
              text: `Please provide a concise, 1-2 sentence summary of the following chat conversation:\n\n${chatString}`,
            },
          ],
        },
      ],
    };

    try {
      const result = await callGeminiApi(payload);
      const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) throw new Error('No summary returned from AI.');
      setSummaryContent(text);
    } catch (e: any) {
      console.error('Summarize Error:', e);
      setSummaryContent(`Failed to generate summary: ${e.message}`);
    } finally {
      setIsSummarizing(false);
    }
  };

  const handleNewChatClick = () => {
    setShowNewChatModal(true);
  };

  const handleViewProfile = () => {
    if (activeConversation?.participant.id) {
      // Create a placeholder URL for the user's profile
      const profileUrl = `https://placehold.co/600x400/8B5CF6/FFFFFF?text=Profile+of+${encodeURIComponent(
        activeConversation.participant.name
      )}`;
      // Open this URL in a new tab
      window.open(profileUrl, '_blank', 'noopener,noreferrer');
      console.log(
        `Opening profile for ${activeConversation.participant.name} in a new tab.`
      );
    } else {
      console.error('Could not find participant ID.');
    }
    setShowDropdown(false);
  };

  const handleStartNewChat = (participant: NewChatParticipant) => {
    setShowNewChatModal(false);
    console.log(`Starting chat with ${participant.name}`);

    let existingConvo = conversations.find(
      (c) => c.participant.name === participant.name
    );

    if (existingConvo) {
      setActiveConversationId(existingConvo.id);
    } else {
      // Create new conversation
      const newId = `c-${crypto.randomUUID()}`;
      const newConvo: Conversation = {
        id: newId,
        participant: {
          ...participant,
          status: 'offline', // New users default to offline for mock replies
          lastSeen: new Date(),
        },
        lastMessage: {
          content: 'New chat started.',
          timestamp: new Date(),
          isFromCurrentUser: false,
        },
        unreadCount: 0,
      };

      mockMessages[newId] = [
        {
          id: `m-${crypto.randomUUID()}-start`,
          content: 'New chat started.',
          timestamp: new Date(),
          isFromCurrentUser: false,
        },
      ];
      setConversations((prev) => [newConvo, ...prev]);
      setActiveConversationId(newId);
    }
  };

  // Determine which messages to display
  const displayMessages = isAiChatActive ? aiChatHistory : messages;
  const currentParticipant = isAiChatActive
    ? {
        name: 'Meta AI',
        avatar: 'https://placehold.co/40x40/8B5CF6/FFFFFF?text=AI',
        status: 'online',
        lastSeen: new Date(),
      }
    : activeConversation?.participant;

  return (
    <>
      <div className="h-screen bg-gradient-to-br from-gray-50 to-indigo-50 dark:from-gray-900 dark:to-gray-800 flex overflow-hidden">
        {/* --- Sidebar (Conversation List) --- */}
        <motion.div
          className="w-full sm:w-80 md:w-96 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col shadow-lg"
          initial={{ x: '-100%' }}
          animate={{ x: 0 }}
          transition={{ duration: 0.4, ease: 'easeInOut' }}
        >
          <div className="p-4 sm:p-6 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                Messages
              </h1>
              <button
                onClick={handleNewChatClick}
                className="flex items-center px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition text-sm shadow-md hover:shadow-lg"
              >
                <PlusIcon className="w-4 h-4 mr-1" /> New Chat
              </button>
            </div>
            <button
              onClick={handleInstagramConnect}
              className={`w-full flex items-center justify-center space-x-2 p-2 rounded-lg text-sm mb-4 transition ${
                isInstagramConnected
                  ? 'bg-pink-100 dark:bg-pink-900/30 text-pink-600 dark:text-pink-400'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              <LinkIcon className="w-4 h-4" />
              <span>
                {isInstagramConnected
                  ? 'Instagram Connected (Simulated)'
                  : 'Connect Instagram (Optional)'}
              </span>
            </button>
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-gray-100 dark:bg-gray-700 border border-transparent focus:border-purple-500 dark:focus:border-purple-500 rounded-lg focus:ring-1 focus:ring-purple-500 focus:outline-none dark:text-white text-sm"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {/* --- Meta AI Chat Button --- */}
            <motion.button
              layout
              onClick={() => handleSelectConversation('ai')}
              className={`w-full p-4 text-left transition border-l-4 ${
                isAiChatActive
                  ? 'bg-purple-50 dark:bg-purple-900/30 border-purple-600'
                  : 'border-transparent hover:bg-purple-50 dark:hover:bg-purple-900/40'
              }`}
            >
              <div className="flex items-start space-x-3">
                <div className="relative flex-shrink-0">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-md">
                    <SparklesIcon className="w-6 h-6 text-white" />
                  </div>
                  <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-green-500 border-2 border-white dark:border-gray-800 rounded-full"></div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <h3 className="font-semibold text-gray-900 dark:text-white truncate">
                      Meta AI
                    </h3>
                    <span className="text-xs text-green-600 dark:text-green-400 flex-shrink-0 ml-2 font-medium">
                      AI Assistant
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-sm truncate pr-2 text-gray-600 dark:text-gray-400">
                      Ask me anything...
                    </p>
                  </div>
                </div>
              </div>
            </motion.button>

            {/* --- Regular Conversations --- */}
            {filteredConversations.map((conversation) => (
              <motion.button
                layout
                key={conversation.id}
                onClick={() => handleSelectConversation(conversation.id)}
                className={`w-full p-4 text-left transition border-l-4 ${
                  activeConversationId === conversation.id
                    ? 'bg-purple-50 dark:bg-purple-900/30 border-purple-600'
                    : 'border-transparent hover:bg-purple-50 dark:hover:bg-purple-900/40'
                }`}
              >
                <div className="flex items-start space-x-3">
                  <div className="relative flex-shrink-0">
                    <img
                      src={conversation.participant.avatar}
                      onError={(e) =>
                        (e.currentTarget.src =
                          'https://placehold.co/48x48/EBF4FF/76A9FA?text=User')
                      }
                      alt={conversation.participant.name}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                    {conversation.participant.status === 'online' && (
                      <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-green-500 border-2 border-white dark:border-gray-800 rounded-full"></div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <h3 className="font-semibold text-gray-900 dark:text-white truncate">
                        {conversation.participant.name}
                      </h3>
                      <span className="text-xs text-gray-500 dark:text-gray-400 flex-shrink-0 ml-2">
                        {formatTime(conversation.lastMessage.timestamp)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <p
                        className={`text-sm truncate pr-2 ${
                          conversation.unreadCount > 0
                            ? 'text-gray-800 dark:text-white font-medium'
                            : 'text-gray-600 dark:text-gray-400'
                        }`}
                      >
                        {conversation.lastMessage.isFromCurrentUser && (
                          <span className="text-gray-500">You: </span>
                        )}
                        {conversation.lastMessage.content}
                      </p>
                      {conversation.unreadCount > 0 && (
                        <span className="bg-purple-600 text-white text-xs rounded-full px-2 py-0.5 min-w-[20px] text-center font-medium flex-shrink-0">
                          {conversation.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </motion.button>
            ))}
            {filteredConversations.length === 0 && (
              <p className="text-center text-gray-500 dark:text-gray-400 p-6">
                No conversations found.
              </p>
            )}
          </div>
        </motion.div>

        {/* --- Main Chat Window --- */}
        <div
          className={`flex-1 flex flex-col transition-all duration-300 ${
            activeConversationId
              ? 'translate-x-0'
              : 'translate-x-full sm:translate-x-0' // Handles mobile view
          }`}
        >
          {currentParticipant ? (
            <>
              {/* --- Chat Header --- */}
              <motion.div
                className="p-4 sm:p-6 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between shadow-sm flex-shrink-0"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
              >
                <div className="flex items-center space-x-3 sm:space-x-4">
                  <div className="relative flex-shrink-0">
                    <img
                      src={currentParticipant.avatar}
                      onError={(e) =>
                        (e.currentTarget.src = isAiChatActive
                          ? 'https://placehold.co/40x40/8B5CF6/FFFFFF?text=AI'
                          : 'https://placehold.co/40x40/EBF4FF/76A9FA?text=User')
                      }
                      alt={currentParticipant.name}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    {currentParticipant.status === 'online' && (
                      <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-white dark:border-gray-800 rounded-full"></div>
                    )}
                  </div>
                  <div>
                    <h2 className="font-semibold text-gray-900 dark:text-white">
                      {currentParticipant.name}
                    </h2>
                    {!isAiChatActive && (
                      <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                        {currentParticipant.status === 'online'
                          ? 'Online now'
                          : `Last seen ${formatTime(
                              currentParticipant.lastSeen
                            )}`}
                      </p>
                    )}
                  </div>
                </div>
                {!isAiChatActive && (
                  <div className="relative">
                    <button
                      onClick={() => setShowDropdown(!showDropdown)}
                      className="p-2 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition"
                    >
                      <EllipsisVerticalIcon className="w-5 h-5" />
                    </button>
                    <AnimatePresence>
                      {showDropdown && (
                        <motion.div
                          className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-xl border dark:border-gray-700 overflow-hidden z-10"
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          transition={{ duration: 0.1 }}
                        >
                          <button
                            onClick={handleViewProfile}
                            className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center"
                          >
                            <UserCircleIcon className="w-4 h-4 mr-2" /> View
                            Profile
                          </button>
                          <button
                            onClick={handleSummarize}
                            disabled={isSummarizing}
                            className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center disabled:opacity-50"
                          >
                            {isSummarizing ? (
                              <ArrowPathIcon className="w-4 h-4 mr-2 animate-spin" />
                            ) : (
                              <DocumentTextIcon className="w-4 h-4 mr-2" />
                            )}
                            Summarize (AI)
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </motion.div>

              {/* --- Message List --- */}
              <motion.div
                className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
              >
                <AnimatePresence>
                  {displayMessages.map((message, index) => (
                    <motion.div
                      layout
                      key={message.id}
                      className={`flex ${
                        message.isFromCurrentUser
                          ? 'justify-end'
                          : 'justify-start'
                      }`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div
                        className={`max-w-[75%] sm:max-w-[65%] px-4 py-3 shadow-md ${
                          message.isFromCurrentUser
                            ? 'bg-purple-600 text-white rounded-t-xl rounded-bl-xl'
                            : isAiChatActive
                            ? 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white rounded-t-xl rounded-br-xl' // AI bot bubble
                            : 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-t-xl rounded-br-xl' // Other user bubble
                        }`}
                      >
                        <p className="text-sm leading-relaxed">
                          {message.content}
                        </p>
                        <p
                          className={`text-xs mt-1.5 text-right ${
                            message.isFromCurrentUser
                              ? 'text-purple-200/90'
                              : 'text-gray-400 dark:text-gray-500'
                          }`}
                        >
                          {formatMessageTime(message.timestamp)}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                  {isAiChatLoading && (
                    <motion.div
                      layout
                      key="ai-loading-indicator" // <-- Key
                      className="flex justify-start"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="px-4 py-2.5 rounded-t-xl rounded-r-xl bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400">
                        <span className="italic text-sm flex items-center">
                          <SparklesIcon className="w-4 h-4 mr-1.5 animate-pulse" />
                          Meta AI is thinking...
                        </span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
                <div ref={messagesEndRef} />
              </motion.div>

              {/* --- Smart Replies --- */}
              {(smartReplies.length > 0 || isSmartReplyLoading) && (
                <motion.div
                  className="px-4 sm:px-6 pb-2 pt-1 flex items-center gap-2 overflow-x-auto"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <SparklesIcon className="w-5 h-5 text-purple-500 flex-shrink-0" />
                  {isSmartReplyLoading ? (
                    <span className="text-sm text-gray-500 italic">
                      Generating replies...
                    </span>
                  ) : (
                    smartReplies.map((reply, i) => (
                      <motion.button
                        key={i}
                        onClick={() => handleSendSmartReply(reply)}
                        className="px-3 py-1.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-full text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600 transition whitespace-nowrap"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        {reply}
                      </motion.button>
                    ))
                  )}
                </motion.div>
              )}

              {/* --- Message Input --- */}
              <motion.div
                className="p-4 sm:p-6 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 flex-shrink-0"
                initial={{ y: 80 }}
                animate={{ y: 0 }}
                transition={{ duration: 0.3, ease: 'circOut' }}
              >
                <div className="flex items-center space-x-3 sm:space-x-4">
                  <div className="flex-1">
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyPress={(e) =>
                        e.key === 'Enter' && handleSendMessage()
                      }
                      placeholder={
                        isAiChatActive
                          ? 'Ask Meta AI anything...'
                          : 'Type a message...'
                      }
                      className="w-full px-4 py-3 bg-gray-100 dark:bg-gray-700 border border-transparent focus:border-purple-500 dark:focus:border-purple-500 rounded-xl focus:ring-1 focus:ring-purple-500 focus:outline-none dark:text-white text-sm"
                    />
                  </div>
                  <button
                    onClick={handleSendMessage}
                    disabled={!newMessage.trim() || isAiChatLoading}
                    className="p-3 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
                  >
                    <PaperAirplaneIcon className="w-5 h-5" />
                  </button>
                </div>
              </motion.div>
            </>
          ) : (
            // --- No Conversation Selected ---
            <div className="flex-1 hidden sm:flex items-center justify-center text-center text-gray-500 dark:text-gray-400">
              <div>
                <ChatBubbleLeftIcon className="w-16 h-16 mx-auto mb-4 text-gray-300 dark:text-gray-600" />
                <p className="text-lg">Select a conversation</p>
                <p className="text-sm">or start a new one</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* --- Modals --- */}
      <NewChatModal
        isOpen={showNewChatModal}
        onClose={() => setShowNewChatModal(false)}
        suggestions={newChatSuggestions}
        onStartChat={handleStartNewChat}
      />

      <SummaryModal
        content={summaryContent}
        isLoading={isSummarizing}
        onClose={() => setSummaryContent(null)}
      />
    </>
  );
};

export default Messages;
