import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion'; // Import AnimatePresence
import {
  PaperAirplaneIcon,
  ArrowLeftIcon,
  PhoneIcon,
  VideoCameraIcon,
  MagnifyingGlassIcon,
} from '@heroicons/react/24/outline';

// Mock hook for notifications (can be replaced with actual context)
const useNotifications = () => ({
  addNotification: (notification) => {
    console.log('Notification:', notification.title, '-', notification.message);
  },
});

// Mock function to simulate getting user ID from URL (replace with actual routing logic)
const getUserIdFromUrl = () => {
  // In a real app with React Router or similar, you'd use useParams()
  // For this example, we'll just simulate having a user ID.
  const pathSegments = window.location.pathname.split('/');
  return pathSegments[pathSegments.length - 1] || 'defaultUser'; // Get last segment or default
};

// Mock data for chat messages and user info
const mockUsers = {
  '3': {
    name: 'Rohan Kumar',
    avatar:
      'https://images.pexels.com/photos/1212984/pexels-photo-1212984.jpeg',
    isOnline: true,
  },
  '4': {
    name: 'Sneha Singh',
    avatar:
      'https://images.pexels.com/photos/1239288/pexels-photo-1239288.jpeg',
    isOnline: false,
  },
  '5': {
    name: 'Aditya Verma',
    avatar:
      'https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg',
    isOnline: true,
  },
  // Add more users as needed based on Discover page IDs
  defaultUser: {
    name: 'Select a Chat',
    avatar: 'https://placehold.co/100x100/E0E7FF/4F46E5?text=?',
    isOnline: false,
  },
};

const mockMessages = {
  '3': [
    {
      id: 'm1',
      sender: 'Rohan Kumar',
      text: 'Hey! Saw you were looking for DSA study partners.',
      timestamp: new Date(Date.now() - 5 * 60 * 1000),
      self: false,
    },
    {
      id: 'm2',
      sender: 'You',
      text: 'Yeah, definitely interested! When are you planning to meet?',
      timestamp: new Date(Date.now() - 4 * 60 * 1000),
      self: true,
    },
    {
      id: 'm3',
      sender: 'Rohan Kumar',
      text: 'Thinking weekends. Maybe Saturday afternoon?',
      timestamp: new Date(Date.now() - 3 * 60 * 1000),
      self: false,
    },
    {
      id: 'm4',
      sender: 'You',
      text: 'Sounds good to me!',
      timestamp: new Date(Date.now() - 2 * 60 * 1000),
      self: true,
    },
  ],
  '4': [
    {
      id: 'm5',
      sender: 'You',
      text: 'Hi Sneha, read about your IoT project on the discover page, sounds cool!',
      timestamp: new Date(Date.now() - 10 * 60 * 1000),
      self: true,
    },
    {
      id: 'm6',
      sender: 'Sneha Singh',
      text: "Thanks! Yeah, it's been a fun challenge working with the sensors.",
      timestamp: new Date(Date.now() - 8 * 60 * 1000),
      self: false,
    },
  ],
  '5': [
    {
      id: 'm7',
      sender: 'Aditya Verma',
      text: 'Need any help with React? Saw you are working on a project.',
      timestamp: new Date(Date.now() - 15 * 60 * 1000),
      self: false,
    },
  ],
  defaultUser: [],
};

// Type definition for a message
type Message = {
  id: string;
  sender: string;
  text: string;
  timestamp: Date;
  self: boolean;
};

// Type definition for User info
type User = {
  name: string;
  avatar: string;
  isOnline: boolean;
};

const MessagesPage = () => {
  const { addNotification } = useNotifications();
  const [currentUserId, setCurrentUserId] = useState<string>('defaultUser');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');

  // Effect to get user ID from URL on mount and load data
  useEffect(() => {
    const userId = getUserIdFromUrl();
    setCurrentUserId(userId);

    const userData = mockUsers[userId as keyof typeof mockUsers];
    const userMessages =
      mockMessages[userId as keyof typeof mockMessages] || [];

    if (userData) {
      setCurrentUser(userData);
      setMessages(userMessages);
    } else {
      // Handle case where user ID is not found (optional)
      setCurrentUser(mockUsers['defaultUser']);
      setMessages([]);
      addNotification({
        type: 'warning',
        title: 'User Not Found',
        message: 'Could not load chat for this user.',
      });
    }
  }, []); // Empty dependency array means this runs once on mount

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || currentUserId === 'defaultUser') return;

    const messageToSend: Message = {
      id: `m${Date.now()}`,
      sender: 'You',
      text: newMessage,
      timestamp: new Date(),
      self: true,
    };

    // Simulate sending message (add to local state)
    setMessages([...messages, messageToSend]);
    setNewMessage('');

    // In a real app, you would send this message to your backend/Firebase
    console.log('Sending message:', messageToSend, 'to user:', currentUserId);

    // Optional: Simulate a reply after a short delay
    if (currentUser && currentUser.name !== 'Select a Chat') {
      setTimeout(() => {
        const reply: Message = {
          id: `r${Date.now()}`,
          sender: currentUser.name,
          text: `Got it! (Simulated reply)`,
          timestamp: new Date(),
          self: false,
        };
        setMessages((prev) => [...prev, reply]);
      }, 1500);
    }
  };

  const formatTimestamp = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900 font-sans">
      {/* Sidebar (Optional - could list contacts) */}
      <div className="w-1/4 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 hidden md:flex flex-col">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-800 dark:text-white">
            Chats
          </h2>
          {/* Search Bar */}
          <div className="relative mt-4">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search chats..."
              className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-1 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
            />
          </div>
        </div>
        <div className="flex-grow overflow-y-auto">
          {/* List of chats/contacts would go here */}
          {Object.entries(mockUsers)
            .filter(([id]) => id !== 'defaultUser')
            .map(([id, user]) => (
              <button
                key={id}
                onClick={() => {
                  // In a real SPA, you'd navigate here, not just set state
                  setCurrentUserId(id);
                  setCurrentUser(user);
                  setMessages(
                    mockMessages[id as keyof typeof mockMessages] || []
                  );
                }}
                className={`w-full flex items-center p-4 text-left hover:bg-gray-100 dark:hover:bg-gray-700 transition ${
                  currentUserId === id
                    ? 'bg-purple-50 dark:bg-purple-900/30'
                    : ''
                }`}
              >
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-10 h-10 rounded-full mr-3 flex-shrink-0 object-cover bg-gray-200"
                  onError={(e) => {
                    (
                      e.target as HTMLImageElement
                    ).src = `https://placehold.co/40x40/E0E7FF/4F46E5?text=${user.name[0]}`;
                  }}
                />
                <div className="flex-grow overflow-hidden">
                  <h3
                    className={`font-medium text-gray-800 dark:text-white truncate ${
                      currentUserId === id
                        ? 'text-purple-700 dark:text-purple-300'
                        : ''
                    }`}
                  >
                    {user.name}
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                    {/* Placeholder for last message */}
                    {mockMessages[id as keyof typeof mockMessages]?.slice(-1)[0]
                      ?.text || 'No messages yet'}
                  </p>
                </div>
              </button>
            ))}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Chat Header */}
        {currentUser && (
          <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 flex items-center justify-between shadow-sm">
            <div className="flex items-center">
              {/* Back button for mobile */}
              <button className="mr-3 md:hidden text-gray-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400">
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
            {/* Action Icons (Optional) */}
            {currentUserId !== 'defaultUser' && (
              <div className="flex items-center space-x-3">
                <button className="text-gray-500 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400">
                  <PhoneIcon className="w-5 h-5" />
                </button>
                <button className="text-gray-500 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400">
                  <VideoCameraIcon className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Message List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <AnimatePresence initial={false}>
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
                  className={`max-w-xs lg:max-w-md px-4 py-2 rounded-xl ${
                    msg.self
                      ? 'bg-purple-600 text-white'
                      : 'bg-white dark:bg-gray-700 text-gray-800 dark:text-white shadow-sm'
                  }`}
                >
                  <p className="text-sm">{msg.text}</p>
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
          {currentUserId !== 'defaultUser' && messages.length === 0 && (
            <div className="text-center text-gray-500 dark:text-gray-400 pt-10">
              No messages yet. Start the conversation!
            </div>
          )}
          {currentUserId === 'defaultUser' && (
            <div className="text-center text-gray-500 dark:text-gray-400 pt-10">
              Select a chat from the sidebar to start messaging.
            </div>
          )}
        </div>

        {/* Message Input */}
        {currentUserId !== 'defaultUser' && (
          <div className="bg-white dark:bg-gray-800 p-4 border-t border-gray-200 dark:border-gray-700">
            <form
              onSubmit={handleSendMessage}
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
                className="p-2 bg-purple-600 text-white rounded-full hover:bg-purple-700 disabled:bg-gray-400 dark:disabled:bg-gray-600 transition"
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

export default MessagesPage;
