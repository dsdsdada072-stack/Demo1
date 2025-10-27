import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BanknotesIcon,
  ShoppingBagIcon,
  AcademicCapIcon,
  HomeIcon,
  FilmIcon,
  PlusIcon,
  ChartBarIcon,
  CalendarIcon,
  XMarkIcon, // For modal close
  SparklesIcon, // For AI features
  PencilIcon, // For editing (optional later)
  TrashIcon, // For deleting (optional later)
} from '@heroicons/react/24/outline';
// Import recharts components
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts';

// --- Gemini API Key ---
// Leave as an empty string, Canvas will handle it.
const apiKey = 'AIzaSyAAY4zBwEchEe7N8pCVfOxjixwWrQq075U'; // Keep empty

interface Category {
  name: string;
  icon: any;
  color: string; // Tailwind bg color class e.g., 'bg-orange-500'
  fillColor: string; // Hex color for chart e.g., '#F97316'
  budget: number;
}

interface Expense {
  id: string;
  category: string;
  amount: number;
  description: string;
  date: string; // YYYY-MM-DD
}

// --- Initial Data ---
const initialCategories: Category[] = [
  {
    name: 'Food',
    icon: ShoppingBagIcon,
    color: 'bg-orange-500',
    fillColor: '#F97316',
    budget: 5000,
  },
  {
    name: 'Books',
    icon: AcademicCapIcon,
    color: 'bg-blue-500',
    fillColor: '#3B82F6',
    budget: 2000,
  },
  {
    name: 'Hostel',
    icon: HomeIcon,
    color: 'bg-green-500',
    fillColor: '#22C55E',
    budget: 4000,
  },
  {
    name: 'Entertainment',
    icon: FilmIcon,
    color: 'bg-purple-500',
    fillColor: '#A855F7',
    budget: 1500,
  },
  {
    name: 'Travel',
    icon: BanknotesIcon,
    color: 'bg-yellow-500',
    fillColor: '#EAB308',
    budget: 1000,
  },
  {
    name: 'Other',
    icon: PlusIcon,
    color: 'bg-gray-500',
    fillColor: '#6B7280',
    budget: 500,
  },
];

// *** SIGNIFICANTLY EXPANDED initialExpenses Data ***
const initialExpenses: Expense[] = [
  // --- Year 1 (AY 2025-2026) --- (Aug 2025 - May 2026) - Current AY
  {
    id: 'y1_aug_books',
    category: 'Books',
    amount: 600,
    description: 'Initial Books (Aug)',
    date: '2025-08-20',
  },
  {
    id: 'y1_aug_food',
    category: 'Food',
    amount: 400,
    description: 'Welcome Week Food (Aug)',
    date: '2025-08-25',
  },
  {
    id: 'y1_sep_hostel',
    category: 'Hostel',
    amount: 4000,
    description: 'Rent (Sep)',
    date: '2025-09-05',
  },
  {
    id: 'y1_sep_food',
    category: 'Food',
    amount: 200,
    description: 'Snack (Sep)',
    date: '2025-09-15',
  },
  {
    id: '5',
    category: 'Hostel',
    amount: 4000,
    description: 'Rent (Oct)',
    date: '2025-10-05',
  },
  {
    id: '7',
    category: 'Books',
    amount: 150,
    description: 'Stationery (Oct)',
    date: '2025-10-10',
  },
  {
    id: '6',
    category: 'Food',
    amount: 320,
    description: 'Lunch (Oct)',
    date: '2025-10-15',
  },
  {
    id: '4',
    category: 'Food',
    amount: 180,
    description: 'Groceries (Oct)',
    date: '2025-10-19',
  },
  {
    id: '3',
    category: 'Entertainment',
    amount: 300,
    description: 'Movie (Oct)',
    date: '2025-10-20',
  },
  {
    id: '2',
    category: 'Books',
    amount: 450,
    description: 'DSA textbook (Oct)',
    date: '2025-10-21',
  },
  {
    id: '1',
    category: 'Food',
    amount: 250,
    description: 'Dinner (Oct)',
    date: '2025-10-22',
  },
  {
    id: '8',
    category: 'Travel',
    amount: 500,
    description: 'Bus fare (Oct)',
    date: '2025-10-23',
  },
  // Future months for Year 1 (Example only, won't show yet based on current date Oct 2025)
  // { id: 'y1_nov_food', category: 'Food', amount: 280, description: 'Cafe (Nov)', date: '2025-11-12' },
  // { id: 'y1_dec_travel', category: 'Travel', amount: 600, description: 'Trip Home (Dec)', date: '2025-12-18' },
  // { id: 'y1_jan_next', category: 'Travel', amount: 300, description: 'Return Trip (Jan)', date: '2026-01-10' },
  // { id: 'y1_feb_ent', category: 'Entertainment', amount: 200, description: 'Event Tix (Feb)', date: '2026-02-14' },
  // { id: 'y1_mar_books', category: 'Books', amount: 350, description: 'Spring Books (Mar)', date: '2026-03-05' },
  // { id: 'y1_apr_food', category: 'Food', amount: 450, description: 'Group Dinner (Apr)', date: '2026-04-22' },
  // { id: 'y1_may_hostel', category: 'Hostel', amount: 4000, description: 'Rent (May)', date: '2026-05-05' },

  // --- Year 2 (AY 2024-2025) --- (Aug 2024 - May 2025)
  {
    id: 'y2_aug_hostel',
    category: 'Hostel',
    amount: 3900,
    description: 'Rent Y2 (Aug)',
    date: '2024-08-05',
  },
  {
    id: 'y2_aug_food',
    category: 'Food',
    amount: 300,
    description: 'Mess Fee Y2 (Aug)',
    date: '2024-08-10',
  },
  {
    id: 'y2_sep',
    category: 'Entertainment',
    amount: 400,
    description: 'Concert Y2 (Sep)',
    date: '2024-09-20',
  },
  {
    id: 'y2_sep_books',
    category: 'Books',
    amount: 500,
    description: 'Books Y2 (Sep)',
    date: '2024-09-08',
  },
  {
    id: 'y2_oct',
    category: 'Food',
    amount: 280,
    description: 'Dinner Y2 (Oct)',
    date: '2024-10-15',
  },
  {
    id: 'y2_oct_books',
    category: 'Books',
    amount: 550,
    description: 'OS Book Y2 (Oct)',
    date: '2024-10-02',
  },
  {
    id: 'y2_nov_travel',
    category: 'Travel',
    amount: 450,
    description: 'Weekend Trip Y2 (Nov)',
    date: '2024-11-09',
  },
  {
    id: 'y2_nov_other',
    category: 'Other',
    amount: 120,
    description: 'Lab Coat Y2 (Nov)',
    date: '2024-11-15',
  },
  {
    id: 'y2_dec_food',
    category: 'Food',
    amount: 500,
    description: 'Holiday Groceries Y2 (Dec)',
    date: '2024-12-20',
  },
  {
    id: 'y2_dec_ent',
    category: 'Entertainment',
    amount: 200,
    description: 'Party Y2 (Dec)',
    date: '2024-12-30',
  },
  {
    id: 'y2_jan_other',
    category: 'Other',
    amount: 150,
    description: 'Lab Fee Y2 (Jan)',
    date: '2025-01-15',
  },
  {
    id: 'y2_jan_hostel',
    category: 'Hostel',
    amount: 3950,
    description: 'Rent Y2 (Jan)',
    date: '2025-01-05',
  },
  {
    id: 'y2_feb_books',
    category: 'Books',
    amount: 300,
    description: 'Algo Book Y2 (Feb)',
    date: '2025-02-05',
  },
  {
    id: 'y2_feb_food',
    category: 'Food',
    amount: 250,
    description: 'Snacks Y2 (Feb)',
    date: '2025-02-18',
  },
  {
    id: 'y2_mar_ent',
    category: 'Entertainment',
    amount: 250,
    description: 'Game Y2 (Mar)',
    date: '2025-03-11',
  },
  {
    id: 'y2_mar_travel',
    category: 'Travel',
    amount: 350,
    description: 'Bus Pass Y2 (Mar)',
    date: '2025-03-01',
  },
  {
    id: 'y2_apr',
    category: 'Travel',
    amount: 1200,
    description: 'Trip Y2 (Apr)',
    date: '2025-04-10',
  },
  {
    id: 'y2_apr_other',
    category: 'Other',
    amount: 80,
    description: 'Phone Bill Y2 (Apr)',
    date: '2025-04-03',
  },
  {
    id: 'y2_may_food',
    category: 'Food',
    amount: 380,
    description: 'End of Sem Dinner Y2 (May)',
    date: '2025-05-08',
  },
  {
    id: 'y2_may_books',
    category: 'Books',
    amount: 100,
    description: 'Notes Y2 (May)',
    date: '2025-05-01',
  },

  // --- Year 3 (AY 2023-2024) --- (Aug 2023 - May 2024)
  {
    id: 'y3_aug_other',
    category: 'Other',
    amount: 200,
    description: 'Supplies Y3 (Aug)',
    date: '2023-08-28',
  },
  {
    id: 'y3_aug_hostel',
    category: 'Hostel',
    amount: 3700,
    description: 'Rent Y3 (Aug)',
    date: '2023-08-05',
  },
  {
    id: 'y3_sep_food',
    category: 'Food',
    amount: 420,
    description: 'Mess Bill Y3 (Sep)',
    date: '2023-09-30',
  },
  {
    id: 'y3_sep_books',
    category: 'Books',
    amount: 650,
    description: 'Theory Books Y3 (Sep)',
    date: '2023-09-10',
  },
  {
    id: 'y3_oct_hostel',
    category: 'Hostel',
    amount: 3800,
    description: 'Rent Y3 (Oct)',
    date: '2023-10-05',
  },
  {
    id: 'y3_oct_travel',
    category: 'Travel',
    amount: 300,
    description: 'Local Y3 (Oct)',
    date: '2023-10-20',
  },
  {
    id: 'y3_nov',
    category: 'Books',
    amount: 700,
    description: 'Advanced Books Y3 (Nov)',
    date: '2023-11-05',
  },
  {
    id: 'y3_nov_food',
    category: 'Food',
    amount: 330,
    description: 'Groceries Y3 (Nov)',
    date: '2023-11-18',
  },
  {
    id: 'y3_dec_ent',
    category: 'Entertainment',
    amount: 500,
    description: 'Fest Y3 (Dec)',
    date: '2023-12-15',
  },
  {
    id: 'y3_dec_other',
    category: 'Other',
    amount: 180,
    description: 'Project Y3 (Dec)',
    date: '2023-12-01',
  },
  {
    id: 'y3_jan_travel',
    category: 'Travel',
    amount: 700,
    description: 'Home Trip Y3 (Jan)',
    date: '2024-01-08',
  },
  {
    id: 'y3_jan_hostel',
    category: 'Hostel',
    amount: 3800,
    description: 'Rent Y3 (Jan)',
    date: '2024-01-05',
  },
  {
    id: 'y3_feb_food',
    category: 'Food',
    amount: 220,
    description: 'Snacks Y3 (Feb)',
    date: '2024-02-19',
  },
  {
    id: 'y3_feb_ent',
    category: 'Entertainment',
    amount: 150,
    description: 'Movie Y3 (Feb)',
    date: '2024-02-09',
  },
  {
    id: 'y3_mar',
    category: 'Food',
    amount: 350,
    description: 'Cafe Y3 (Mar)',
    date: '2024-03-25',
  },
  {
    id: 'y3_mar_other',
    category: 'Other',
    amount: 90,
    description: 'Repairs Y3 (Mar)',
    date: '2024-03-10',
  },
  {
    id: 'y3_apr_books',
    category: 'Books',
    amount: 480,
    description: 'Reference Books Y3 (Apr)',
    date: '2024-04-12',
  },
  {
    id: 'y3_apr_travel',
    category: 'Travel',
    amount: 200,
    description: 'Metro Card Y3 (Apr)',
    date: '2024-04-01',
  },
  {
    id: 'y3_may_other',
    category: 'Other',
    amount: 300,
    description: 'Project Printouts Y3 (May)',
    date: '2024-05-02',
  },
  {
    id: 'y3_may_food',
    category: 'Food',
    amount: 400,
    description: 'Farewell Dinner Y3 (May)',
    date: '2024-05-10',
  },

  // --- Year 4 (AY 2022-2023) --- (Aug 2022 - May 2023)
  {
    id: 'y4_aug_books',
    category: 'Books',
    amount: 800,
    description: 'Final Year Books (Aug)',
    date: '2022-08-15',
  },
  {
    id: 'y4_aug_hostel',
    category: 'Hostel',
    amount: 4100,
    description: 'Rent Y4 (Aug)',
    date: '2022-08-05',
  },
  {
    id: 'y4_sep_food',
    category: 'Food',
    amount: 450,
    description: 'Team Lunch Y4 (Sep)',
    date: '2022-09-22',
  },
  {
    id: 'y4_sep_other',
    category: 'Other',
    amount: 250,
    description: 'Club Fees Y4 (Sep)',
    date: '2022-09-10',
  },
  {
    id: 'y4_oct_travel',
    category: 'Travel',
    amount: 250,
    description: 'Local Travel Y4 (Oct)',
    date: '2022-10-18',
  },
  {
    id: 'y4_oct_food',
    category: 'Food',
    amount: 300,
    description: 'Cafe Y4 (Oct)',
    date: '2022-10-08',
  },
  {
    id: 'y4_nov_ent',
    category: 'Entertainment',
    amount: 600,
    description: 'Workshop Y4 (Nov)',
    date: '2022-11-07',
  },
  {
    id: 'y4_nov_books',
    category: 'Books',
    amount: 300,
    description: 'Guide Books Y4 (Nov)',
    date: '2022-11-20',
  },
  {
    id: 'y4_dec',
    category: 'Hostel',
    amount: 4200,
    description: 'Rent Y4 (Dec)',
    date: '2022-12-05',
  },
  {
    id: 'y4_dec_travel',
    category: 'Travel',
    amount: 800,
    description: 'Home Trip Y4 (Dec)',
    date: '2022-12-23',
  },
  {
    id: 'y4_jan_food',
    category: 'Food',
    amount: 310,
    description: 'Cafe Y4 (Jan)',
    date: '2023-01-20',
  },
  {
    id: 'y4_jan_books',
    category: 'Books',
    amount: 250,
    description: 'Project Ref Y4 (Jan)',
    date: '2023-01-11',
  },
  {
    id: 'y4_feb_other',
    category: 'Other',
    amount: 500,
    description: 'Application Fees Y4 (Feb)',
    date: '2023-02-10',
  },
  {
    id: 'y4_feb_ent',
    category: 'Entertainment',
    amount: 180,
    description: 'Movie Y4 (Feb)',
    date: '2023-02-25',
  },
  {
    id: 'y4_mar_books',
    category: 'Books',
    amount: 200,
    description: 'Notes Y4 (Mar)',
    date: '2023-03-16',
  },
  {
    id: 'y4_mar_food',
    category: 'Food',
    amount: 390,
    description: 'Groceries Y4 (Mar)',
    date: '2023-03-05',
  },
  {
    id: 'y4_apr_travel',
    category: 'Travel',
    amount: 900,
    description: 'Farewell Trip Y4 (Apr)',
    date: '2023-04-25',
  },
  {
    id: 'y4_apr_hostel',
    category: 'Hostel',
    amount: 4200,
    description: 'Rent Y4 (Apr)',
    date: '2023-04-05',
  },
  {
    id: 'y4_may',
    category: 'Other',
    amount: 1000,
    description: 'Project Y4 (May)',
    date: '2023-05-15',
  },
  {
    id: 'y4_may_food',
    category: 'Food',
    amount: 600,
    description: 'Final Dinner Y4 (May)',
    date: '2023-05-20',
  },

  // Expense outside any relevant AY
  {
    id: 'old',
    category: 'Other',
    amount: 50,
    description: 'Old item',
    date: '2022-07-10',
  },
].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()); // Sort initial data

const months = [
  { name: 'January', index: 0 },
  { name: 'February', index: 1 },
  { name: 'March', index: 2 },
  { name: 'April', index: 3 },
  { name: 'May', index: 4 },
  { name: 'June', index: 5 },
  { name: 'July', index: 6 },
  { name: 'August', index: 7 },
  { name: 'September', index: 8 },
  { name: 'October', index: 9 },
  { name: 'November', index: 10 },
  { name: 'December', index: 11 },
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
            `API Error 403: Permission Denied. Check API key or model access. Details: ${errorBody}`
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

// --- Add Expense Modal Component ---
interface AddExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (expense: Omit<Expense, 'id'>) => void;
  categories: Category[]; // Pass categories for dropdown
}

const AddExpenseModal: React.FC<AddExpenseModalProps> = ({
  isOpen,
  onClose,
  onAdd,
  categories,
}) => {
  const [formData, setFormData] = useState({
    category: categories[0]?.name || '',
    amount: '',
    description: '',
    date: new Date().toISOString().split('T')[0], // Default to today
  });
  const [error, setError] = useState('');

  useEffect(() => {
    // Reset form when modal opens
    if (isOpen) {
      setFormData({
        category: categories[0]?.name || '',
        amount: '',
        description: '',
        date: new Date().toISOString().split('T')[0],
      });
      setError('');
    }
  }, [isOpen, categories]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const amountNum = parseFloat(formData.amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      setError('Please enter a valid positive amount.');
      return;
    }
    if (!formData.description.trim()) {
      setError('Please enter a description.');
      return;
    }
    if (!formData.category) {
      setError('Please select a category.');
      return;
    }

    onAdd({
      category: formData.category,
      amount: amountNum,
      description: formData.description.trim(),
      date: formData.date,
    });
    onClose();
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
        className="relative w-full max-w-md rounded-xl bg-white p-6 shadow-xl dark:bg-gray-800"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white"
        >
          <XMarkIcon className="h-6 w-6" />
        </button>
        <h2 className="mb-6 text-xl font-bold text-gray-900 dark:text-white">
          Add New Expense
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="category"
              className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Category
            </label>
            <select
              name="category"
              id="category"
              value={formData.category}
              onChange={handleChange}
              required
              className="w-full rounded-lg border-gray-300 bg-gray-50 p-2.5 text-gray-900 shadow-sm focus:border-green-500 focus:ring-green-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            >
              {categories.map((cat) => (
                <option key={cat.name} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="amount"
              className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Amount (₹)
            </label>
            <input
              type="number"
              name="amount"
              id="amount"
              value={formData.amount}
              onChange={handleChange}
              required
              min="0.01"
              step="0.01"
              placeholder="0.00"
              className="w-full rounded-lg border-gray-300 bg-gray-50 p-2.5 text-gray-900 shadow-sm focus:border-green-500 focus:ring-green-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            />
          </div>
          <div>
            <label
              htmlFor="description"
              className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Description
            </label>
            <input
              type="text"
              name="description"
              id="description"
              value={formData.description}
              onChange={handleChange}
              required
              placeholder="e.g., Lunch"
              className="w-full rounded-lg border-gray-300 bg-gray-50 p-2.5 text-gray-900 shadow-sm focus:border-green-500 focus:ring-green-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            />
          </div>
          <div>
            <label
              htmlFor="date"
              className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Date
            </label>
            <input
              type="date"
              name="date"
              id="date"
              value={formData.date}
              onChange={handleChange}
              required
              className="w-full rounded-lg border-gray-300 bg-gray-50 p-2.5 text-gray-900 shadow-sm focus:border-green-500 focus:ring-green-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            />
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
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
              className="flex items-center rounded-lg bg-gradient-to-r from-green-600 to-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-md transition hover:from-green-700 hover:to-emerald-700"
            >
              <PlusIcon className="mr-1 h-5 w-5" /> Add Expense
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

// --- Main Expense Tracker Component ---
const ExpenseTracker = () => {
  const currentDate = new Date();
  const currentActualYear = currentDate.getFullYear();
  const currentMonthIndex = currentDate.getMonth(); // 0-indexed month

  const [yearOfStudy, setYearOfStudy] = useState(1); // 1-4
  // State initialization needs careful default setting
  const [selectedYear, setSelectedYear] = useState(() => {
    const currentAyStartYear =
      currentMonthIndex >= 7 ? currentActualYear : currentActualYear - 1;
    return currentAyStartYear; // Default to start year of Year 1's AY initially
  });
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const currentAyStartYear =
      currentMonthIndex >= 7 ? currentActualYear : currentActualYear - 1;
    if (currentAyStartYear === currentActualYear && currentMonthIndex >= 7) {
      return currentMonthIndex;
    }
    return 7; // Default to August
  });

  const [showAddModal, setShowAddModal] = useState(false);

  // --- State for dynamic data ---
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [expenses, setExpenses] = useState<Expense[]>(initialExpenses);

  // --- State for AI Features ---
  const [aiSuggestions, setAiSuggestions] = useState<string>('');
  const [isLoadingAiSuggestions, setIsLoadingAiSuggestions] = useState(false);
  const [aiError, setAiError] = useState<string>('');

  // --- Determine Current Academic Year Start ---
  const currentAcademicYearStartYear = useMemo(() => {
    return currentMonthIndex >= 7 ? currentActualYear : currentActualYear - 1; // AY starts Aug (index 7)
  }, [currentActualYear, currentMonthIndex]);

  // --- Calculate Target Academic Year Details ---
  const targetAcademicYearDetails = useMemo(() => {
    const startYear = currentAcademicYearStartYear - (yearOfStudy - 1);
    const endYear = startYear + 1;
    const startDate = `${startYear}-08-01`; // Aug 1st
    const endDate = `${endYear}-06-01`; // Jun 1st (exclusive end)
    return { startYear, endYear, startDate, endDate };
  }, [yearOfStudy, currentAcademicYearStartYear]);

  // --- Dynamically Calculate Available Years based on Year of Study ---
  const availableYears = useMemo(() => {
    const { startYear, endYear } = targetAcademicYearDetails;
    // The academic year spans two calendar years
    let years = [startYear, endYear].filter(
      (year) => year <= currentActualYear
    ); // Filter out future years

    // *** MODIFIED LOGIC ***
    // Ensure both start and end years are included if the AY is in the past
    if (endYear < currentActualYear) {
      years = [startYear, endYear];
    }
    // Add current year if it's relevant but not already included (e.g., Year 1 before Aug) - this case is less likely now with effect hook
    else if (
      currentActualYear >= startYear &&
      !years.includes(currentActualYear)
    ) {
      years.push(currentActualYear);
    }

    // Sort and remove duplicates
    years = Array.from(new Set(years)).sort((a, b) => a - b);

    return years;
  }, [targetAcademicYearDetails, currentActualYear]);

  // --- Dynamically Calculate Available Months based on Year of Study and Selected Year ---
  const availableMonths = useMemo(() => {
    const { startYear, endYear } = targetAcademicYearDetails;
    const isCurrentAcademicYearSelected =
      startYear === currentAcademicYearStartYear;

    let relevantMonths = months;

    if (selectedYear === startYear) {
      relevantMonths = months.filter((m) => m.index >= 7); // Aug-Dec
    } else if (selectedYear === endYear) {
      relevantMonths = months.filter((m) => m.index <= 4); // Jan-May
    } else {
      // If selected year is outside the AY range
      return [];
    }

    // Apply current month limit ONLY if the selected year is the current ACTUAL year AND it's the CURRENT Academic Year
    if (selectedYear === currentActualYear && isCurrentAcademicYearSelected) {
      relevantMonths = relevantMonths.filter(
        (m) => m.index <= currentMonthIndex
      );
    }

    return relevantMonths;
  }, [
    selectedYear,
    targetAcademicYearDetails,
    currentActualYear,
    currentMonthIndex,
    currentAcademicYearStartYear,
  ]);

  // --- Effects to reset selections when they become invalid ---
  useEffect(() => {
    // When yearOfStudy changes, determine the best default year/month and update states
    const { startYear, endYear } = targetAcademicYearDetails;
    const isCurrentAcademicYearSelected =
      startYear === currentAcademicYearStartYear;

    let defaultYear = startYear;
    let defaultMonth = 7; // Default to August

    // Determine the latest possible year/month within the selected academic year that is not in the future
    const latestValidYearInAY =
      availableYears[availableYears.length - 1] || startYear;

    if (latestValidYearInAY === currentActualYear) {
      // If the latest possible year is the current year
      defaultYear = currentActualYear;

      let latestPossibleMonthInCurrent = currentMonthIndex;
      if (currentActualYear === startYear && currentMonthIndex < 7) {
        latestPossibleMonthInCurrent = 7; // Default to Aug
      } else if (currentActualYear === endYear && currentMonthIndex > 4) {
        latestPossibleMonthInCurrent = 4; // Max is May
      }
      defaultMonth = latestPossibleMonthInCurrent;
    } else {
      // Latest possible year is in the past
      defaultYear = latestValidYearInAY; // Use the calculated latest valid year
      // If latest valid year is the end year, default month is May, else Dec
      defaultMonth = latestValidYearInAY === endYear ? 4 : 11;
    }

    // Update states
    setSelectedYear(defaultYear);

    // Calculate available months for the NEW default year
    const newAvailableMonthsForDefaultYear = months.filter((m) => {
      let isMonthValid = false;
      if (defaultYear === startYear) isMonthValid = m.index >= 7;
      else if (defaultYear === endYear) isMonthValid = m.index <= 4;
      // If defaultYear is somehow neither (shouldn't happen with updated availableYears)
      else return false;

      // Apply current month limit if applicable
      if (
        isMonthValid &&
        defaultYear === currentActualYear &&
        isCurrentAcademicYearSelected
      ) {
        isMonthValid = m.index <= currentMonthIndex;
      }
      return isMonthValid;
    });

    // Determine the best month to set
    let monthToSet = defaultMonth;
    // Ensure the default month is actually available, otherwise pick the latest available
    if (
      !newAvailableMonthsForDefaultYear.some((m) => m.index === monthToSet) &&
      newAvailableMonthsForDefaultYear.length > 0
    ) {
      monthToSet =
        newAvailableMonthsForDefaultYear[
          newAvailableMonthsForDefaultYear.length - 1
        ].index;
    } else if (newAvailableMonthsForDefaultYear.length === 0) {
      // Fallback if somehow no months are valid (e.g., Year 1 before August)
      monthToSet = defaultYear === startYear ? 7 : 0;
    }
    setSelectedMonth(monthToSet);
  }, [yearOfStudy, currentActualYear, currentMonthIndex]); // Rerun only when YoS or current date context changes

  useEffect(() => {
    // When selectedYear changes (manually), check if selectedMonth is still valid.
    // This effect depends on availableMonths, which depends on selectedYear.
    const currentMonthIsValid = availableMonths.some(
      (m) => m.index === selectedMonth
    );

    if (!currentMonthIsValid && availableMonths.length > 0) {
      // If invalid, reset to the *last* available month for that year
      setSelectedMonth(availableMonths[availableMonths.length - 1].index);
    } else if (availableMonths.length === 0) {
      // If no months are available for the selected year (e.g., user selected startYear but current date is before Aug)
      // What should happen? Maybe disable month selector or set a default?
      // Setting to first month of the AY part (Aug or Jan) might be logical, even if disabled.
      setSelectedMonth(
        selectedYear === targetAcademicYearDetails.startYear ? 7 : 0
      );
    }
    // Reset AI suggestions when filter changes
    setAiSuggestions('');
    setAiError('');
  }, [selectedYear, selectedMonth, availableMonths, targetAcademicYearDetails]); // Rerun when year or month changes

  // Filter expenses based on selected ACADEMIC YEAR first, then month and calendar year
  const filteredExpenses = useMemo(() => {
    const { startDate, endDate } = targetAcademicYearDetails;
    // Format month to MM (01-12)
    const monthString = (selectedMonth + 1).toString().padStart(2, '0');
    const yearMonth = `${selectedYear}-${monthString}`; // YYYY-MM

    return expenses.filter((exp) => {
      // Check if within the selected academic year
      const isInAcademicYear = exp.date >= startDate && exp.date < endDate;
      // Check if within the selected calendar month and year
      const isInSelectedMonthYear = exp.date.startsWith(yearMonth);

      return isInAcademicYear && isInSelectedMonthYear;
    });
  }, [expenses, selectedMonth, selectedYear, targetAcademicYearDetails]);

  // Calculate category spending dynamically based on filteredExpenses
  const categorySpending = useMemo(() => {
    const spendingMap: { [key: string]: number } = {};
    categories.forEach((cat) => (spendingMap[cat.name] = 0));
    filteredExpenses.forEach((exp) => {
      // Ensure category exists before adding, default to 'Other' if not
      const categoryName =
        spendingMap[exp.category] !== undefined ? exp.category : 'Other';
      spendingMap[categoryName] = (spendingMap[categoryName] || 0) + exp.amount;
    });
    return spendingMap;
  }, [filteredExpenses, categories]);

  // Calculate totals based on filtered expenses and category budgets
  const totalBudget = useMemo(
    () => categories.reduce((sum, cat) => sum + cat.budget, 0),
    [categories]
  );
  const totalSpent = useMemo(
    () =>
      Object.values(categorySpending).reduce((sum, spent) => sum + spent, 0),
    [categorySpending]
  );
  const remaining = totalBudget - totalSpent;

  // Data for the Bar Chart - Uses filtered spending
  const chartData = useMemo(() => {
    return categories.map((cat) => ({
      name: cat.name,
      Spent: categorySpending[cat.name] || 0,
      Budget: cat.budget,
      fill: cat.fillColor,
    }));
  }, [categories, categorySpending]);

  // --- Handlers ---
  const handleAddExpense = (newExpenseData: Omit<Expense, 'id'>) => {
    const newExpense: Expense = {
      ...newExpenseData,
      id: crypto.randomUUID(),
    };
    setExpenses((prev) =>
      [...prev, newExpense].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      )
    );
  };

  // Update AI prompt to include year of study context
  const handleGetAiSuggestions = async () => {
    setIsLoadingAiSuggestions(true);
    setAiSuggestions('');
    setAiError('');

    // Find month name using the array of objects
    const selectedMonthName =
      months.find((m) => m.index === selectedMonth)?.name || 'Selected Month';

    const spendingSummary = chartData
      .map(
        (d) =>
          `${d.name}: Spent ₹${d.Spent.toFixed(2)} / Budget ₹${d.Budget.toFixed(
            2
          )}`
      )
      .join(', ');
    const recentExpensesSummary = filteredExpenses
      .slice(0, 5)
      .map((e) => `${e.description} (₹${e.amount}) on ${e.date}`)
      .join('; ');

    const prompt = `I am a student in Year ${yearOfStudy} of my 4-year program, tracking my expenses for ${selectedMonthName} ${selectedYear}. This month falls within my ${
      yearOfStudy === 1
        ? '1st'
        : yearOfStudy === 2
        ? '2nd'
        : yearOfStudy === 3
        ? '3rd'
        : '4th'
    } academic year (${targetAcademicYearDetails.startDate.substring(
      0,
      4
    )}-${targetAcademicYearDetails.endDate.substring(0, 4)}).
    My budget status for this specific month is: Total Budget ₹${totalBudget.toFixed(
      2
    )}, Total Spent ₹${totalSpent.toFixed(2)}, Remaining ₹${remaining.toFixed(
      2
    )}.
    Spending by category for this month: ${spendingSummary}.
    Some recent expenses this month include: ${recentExpensesSummary || 'None'}.

    Based ONLY on this specific month's spending within my ${
      yearOfStudy === 1
        ? '1st'
        : yearOfStudy === 2
        ? '2nd'
        : yearOfStudy === 3
        ? '3rd'
        : '4th'
    } year, provide 3-4 concise, actionable suggestions for managing my expenses better.
    Focus on areas where spending is high relative to the budget or suggest potential savings opportunities relevant to this period.
    Format as a simple bulleted list. If there's no spending data, state that.`;

    const payload = {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        /* temperature: 0.7 */
      },
    };

    try {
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
          'AI suggestions generation finished unexpectedly:',
          finishReason,
          result?.candidates?.[0]?.safetyRatings
        );
        if (finishReason === 'SAFETY')
          throw new Error('Content blocked due to safety settings.');
        else if (finishReason === 'RECITATION')
          throw new Error('Response blocked due to recitation violation.');
        else if (finishReason === 'OTHER')
          throw new Error('Generation stopped for other reasons.');
        else throw new Error(`Generation stopped: ${finishReason}`);
      }

      if (text) {
        setAiSuggestions(text);
      } else if (finishReason === 'MAX_TOKENS') {
        setAiSuggestions(
          'Suggestions might be incomplete as the maximum output length was reached.'
        );
      } else {
        console.error('AI suggestions response missing text content:', result);
        throw new Error('AI did not return any text suggestions.');
      }
    } catch (error: any) {
      console.error('AI Suggestions Error:', error);
      setAiError(
        `Could not load suggestions. Error: ${
          error.message || 'Unknown error'
        }.`
      );
    } finally {
      setIsLoadingAiSuggestions(false);
    }
  };

  // --- Render ---
  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 dark:bg-gray-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Header */}
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Expense Tracker
              </h1>
              <p className="mt-2 text-gray-600 dark:text-gray-400">
                Track your monthly expenses and budget by academic year
              </p>
            </div>
            {/* -- Updated Controls -- */}
            <div className="flex flex-col sm:flex-row gap-2 items-stretch">
              {/* Year of Study Selector */}
              <select
                value={yearOfStudy}
                onChange={(e) => setYearOfStudy(Number(e.target.value))}
                className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                aria-label="Select Year of Study"
              >
                <option value={1}>Year 1</option>
                <option value={2}>Year 2</option>
                <option value={3}>Year 3</option>
                <option value={4}>Year 4</option>
              </select>
              {/* Year Selector - Now uses availableYears */}
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                aria-label="Select Calendar Year"
                disabled={availableYears.length <= 1} // Disable if only one year possible
              >
                {availableYears.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
                {/* Add a fallback if availableYears is somehow empty */}
                {availableYears.length === 0 && (
                  <option value={selectedYear}>{selectedYear}</option>
                )}
              </select>
              {/* Month Selector - Now uses availableMonths */}
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(Number(e.target.value))}
                className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                aria-label="Select Month"
                disabled={availableMonths.length === 0} // Disable if no months are valid
              >
                {availableMonths.length > 0 ? (
                  availableMonths.map((month) => (
                    <option key={month.index} value={month.index}>
                      {month.name}
                    </option>
                  ))
                ) : (
                  <option disabled value={selectedMonth}>
                    --
                  </option>
                )}
              </select>
              {/* Add Expense Button */}
              <button
                onClick={() => setShowAddModal(true)}
                className="flex items-center justify-center rounded-lg bg-gradient-to-r from-green-600 to-emerald-600 px-4 py-2 text-white shadow-md transition hover:from-green-700 hover:to-emerald-700"
              >
                <PlusIcon className="mr-2 h-5 w-5" />
                Add Expense
              </button>
            </div>
            {/* -- End Updated Controls -- */}
          </div>

          {/* Academic Year Info */}
          <div className="mb-4 text-sm text-center text-gray-500 dark:text-gray-400">
            Showing data for Year {yearOfStudy} (Academic Year:{' '}
            {targetAcademicYearDetails.startYear}-
            {targetAcademicYearDetails.endYear})
          </div>

          {/* Summary Cards */}
          <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {/* Total Budget Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800"
            >
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Total Budget
                </h3>
                <BanknotesIcon className="h-5 w-5 text-gray-400" />
              </div>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">
                ₹{totalBudget.toLocaleString()}
              </p>
            </motion.div>
            {/* Total Spent Card - Updated to reflect filtered data */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800"
            >
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Spent (
                  {months.find((m) => m.index === selectedMonth)?.name || '--'})
                </h3>
                <ChartBarIcon className="h-5 w-5 text-red-400" />
              </div>
              <p className="text-3xl font-bold text-red-600 dark:text-red-400">
                ₹{totalSpent.toLocaleString()}
              </p>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                {totalBudget > 0
                  ? ((totalSpent / totalBudget) * 100).toFixed(1)
                  : '0.0'}
                % of total budget
              </p>
            </motion.div>
            {/* Remaining Card - Updated to reflect filtered data */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800"
            >
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Remaining (Budget)
                </h3>
                <CalendarIcon className="h-5 w-5 text-green-400" />
              </div>
              <p
                className={`text-3xl font-bold ${
                  remaining >= 0
                    ? 'text-green-600 dark:text-green-400'
                    : 'text-red-600 dark:text-red-400'
                }`}
              >
                ₹{remaining.toLocaleString()}
              </p>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                {totalBudget > 0
                  ? ((remaining / totalBudget) * 100).toFixed(1)
                  : '0.0'}
                % remaining
              </p>
            </motion.div>
          </div>

          {/* Spending Chart - Updated Title */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="mb-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800"
          >
            <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white">
              Spending vs Budget (
              {months.find((m) => m.index === selectedMonth)?.name || '--'}{' '}
              {selectedYear}, Year {yearOfStudy})
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={chartData} // Already uses filtered data
                margin={{ top: 5, right: 0, left: 0, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#e5e7eb"
                  vertical={false}
                  className="dark:stroke-gray-700"
                />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 12, fill: '#6b7280' }}
                  className="dark:fill-gray-400"
                />
                <YAxis
                  tick={{ fontSize: 12, fill: '#6b7280' }}
                  className="dark:fill-gray-400"
                  tickFormatter={(value) => `₹${value}`}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(243, 244, 246, 0.5)' }}
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                    border: '1px solid #e5e7eb',
                    borderRadius: '0.5rem',
                    fontSize: '0.875rem',
                  }}
                  formatter={(value: number) => `₹${value.toLocaleString()}`}
                />
                <Legend wrapperStyle={{ fontSize: '0.875rem' }} />
                <Bar dataKey="Spent" name="Amount Spent" barSize={20}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
                <Bar
                  dataKey="Budget"
                  name="Budget Limit"
                  fill="#d1d5db"
                  barSize={20}
                  className="dark:fill-gray-600"
                />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Main Content Area */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Left Column: Category Budgets & Recent Expenses */}
            <div className="lg:col-span-2 space-y-6">
              {/* Category Budgets - Updated Title */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.5 }} // Adjusted delay
                className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800"
              >
                <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white">
                  Category Spending (
                  {months.find((m) => m.index === selectedMonth)?.name || '--'}{' '}
                  {selectedYear}, Year {yearOfStudy})
                </h2>
                <div className="space-y-4">
                  {categories.map((category, index) => {
                    const spent = categorySpending[category.name] || 0; // Use filtered spending
                    const percentage =
                      category.budget > 0 ? (spent / category.budget) * 100 : 0;
                    const displayPercentage = Math.min(100, percentage);
                    const isOverBudget = spent > category.budget;
                    let progressBarColor = category.color;
                    if (isOverBudget) progressBarColor = 'bg-red-500';
                    else if (percentage > 80)
                      progressBarColor = 'bg-yellow-500';

                    return (
                      <div key={index}>
                        <div className="mb-2 flex items-center justify-between">
                          <div className="flex items-center">
                            <div
                              className={`${category.color} mr-3 rounded-lg p-2`}
                            >
                              <category.icon className="h-5 w-5 text-white" />
                            </div>
                            <span className="font-medium text-gray-900 dark:text-white">
                              {category.name}
                            </span>
                          </div>
                          <span
                            className={`text-sm ${
                              isOverBudget
                                ? 'text-red-600 dark:text-red-400 font-semibold'
                                : 'text-gray-600 dark:text-gray-400'
                            }`}
                          >
                            ₹{spent.toLocaleString()} / ₹
                            {category.budget.toLocaleString()}
                          </span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-gray-200 dark:bg-gray-700">
                          <div
                            className={`${progressBarColor} h-2 rounded-full transition-all duration-500`}
                            style={{ width: `${displayPercentage}%` }}
                          />
                        </div>
                        {isOverBudget && (
                          <p className="mt-1 text-right text-xs text-red-500">
                            Over budget!
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </motion.div>

              {/* Recent Expenses - Updated Title and uses filteredExpenses */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.6 }} // Adjusted delay
                className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800"
              >
                <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white">
                  Expenses (
                  {months.find((m) => m.index === selectedMonth)?.name || '--'}{' '}
                  {selectedYear}, Year {yearOfStudy})
                </h2>
                <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                  {filteredExpenses.length > 0 ? (
                    filteredExpenses // Already sorted by date desc
                      .map((expense) => {
                        const category = categories.find(
                          (c) => c.name === expense.category
                        );
                        const Icon = category?.icon || PlusIcon;
                        // Using fill color directly with inline style for better compatibility
                        const iconStyle = {
                          color: category?.fillColor || '#6B7280',
                        };

                        return (
                          <div
                            key={expense.id}
                            className="flex items-center justify-between rounded-lg bg-gray-50 p-4 transition hover:bg-gray-100 dark:bg-gray-700/50 dark:hover:bg-gray-700"
                          >
                            <div className="flex flex-1 items-center min-w-0">
                              {' '}
                              {/* Added min-w-0 */}
                              <Icon
                                className={`mr-3 h-6 w-6 flex-shrink-0`}
                                style={iconStyle}
                              />
                              <div className="flex-1 min-w-0">
                                {' '}
                                {/* Added min-w-0 */}
                                <p
                                  className="truncate font-medium text-gray-900 dark:text-white"
                                  title={expense.description}
                                >
                                  {expense.description}
                                </p>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                  {new Date(expense.date).toLocaleDateString()}{' '}
                                  - {expense.category}
                                </p>
                              </div>
                            </div>
                            <div className="text-right ml-2 flex-shrink-0">
                              {' '}
                              {/* Added flex-shrink-0 */}
                              <p className="font-semibold text-gray-900 dark:text-white">
                                ₹{expense.amount.toLocaleString()}
                              </p>
                            </div>
                          </div>
                        );
                      })
                  ) : (
                    <p className="py-4 text-center text-sm text-gray-500 dark:text-gray-400">
                      {/* Updated message */}
                      No expenses recorded for{' '}
                      {months.find((m) => m.index === selectedMonth)?.name ||
                        '--'}{' '}
                      {selectedYear} in Year {yearOfStudy}.
                    </p>
                  )}
                </div>
              </motion.div>
            </div>

            {/* Right Sidebar: AI Insights & Budget Tips */}
            <div className="space-y-6">
              {/* AI Insights Card */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.7 }}
                className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800"
              >
                <div className="flex items-center mb-4">
                  <SparklesIcon className="h-6 w-6 text-green-500 mr-2" />
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                    AI Spending Insights
                  </h2>
                </div>

                {isLoadingAiSuggestions && (
                  <div className="flex justify-center items-center h-24">
                    <div className="w-8 h-8 border-4 border-t-transparent border-green-500 rounded-full animate-spin" />
                  </div>
                )}

                {!isLoadingAiSuggestions && aiSuggestions && !aiError && (
                  <div
                    className="prose prose-sm dark:prose-invert max-w-none space-y-2"
                    dangerouslySetInnerHTML={{
                      __html:
                        aiSuggestions
                          .replace(/\n/g, '<br />')
                          // More robust bullet handling
                          .replace(
                            /^[*|-]\s+/gm,
                            '<span class="flex items-start"><span class="mr-2 mt-1">&bull;</span><span>'
                          )
                          .replace(
                            /<br \/>(\s*<span class="flex items-start"><span class="mr-2 mt-1">&bull;<\/span><span>)/g,
                            '</span></span>$1'
                          ) +
                        (aiSuggestions.match(/^[*|-]\s+/m)
                          ? '</span></span>'
                          : ''), // Close last bullet if exists
                    }}
                  />
                )}

                {!isLoadingAiSuggestions && aiError && (
                  <p className="text-sm text-red-500 dark:text-red-400">
                    {aiError}
                  </p>
                )}

                {/* Updated Prompt Text */}
                {!isLoadingAiSuggestions && !aiSuggestions && !aiError && (
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Click the button to get personalized spending suggestions
                    for{' '}
                    {months.find((m) => m.index === selectedMonth)?.name ||
                      '--'}
                    , Year {yearOfStudy}.
                  </p>
                )}

                <button
                  onClick={handleGetAiSuggestions}
                  disabled={
                    isLoadingAiSuggestions || filteredExpenses.length === 0
                  } // Also disable if no expenses to analyze
                  className="mt-4 flex w-full items-center justify-center rounded-lg bg-gradient-to-r from-green-600 to-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-md transition hover:from-green-700 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <SparklesIcon className="w-5 h-5 mr-2" />
                  {isLoadingAiSuggestions
                    ? 'Loading...'
                    : aiSuggestions
                    ? 'Regenerate Suggestions'
                    : 'Get AI Suggestions'}
                </button>
              </motion.div>

              {/* Budget Tips Card (Static) */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.8 }} // Adjusted delay
                className="rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 p-6 text-white shadow-sm" // Changed color
              >
                <BanknotesIcon className="mb-4 h-10 w-10" />
                <h3 className="mb-2 text-lg font-semibold">Budget Tips</h3>
                <ul className="space-y-2 text-sm text-blue-100">
                  <li>• Track every expense daily</li>
                  <li>• Set realistic category limits</li>
                  <li>• Review spending weekly</li>
                  <li>• Distinguish needs vs. wants</li>
                </ul>
              </motion.div>

              {/* Spending Insights Card (Dynamic based on filtered data) */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.9 }} // Adjusted delay
                className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800"
              >
                <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                  Spending Insights (
                  {months.find((m) => m.index === selectedMonth)?.name || '--'},
                  Year {yearOfStudy})
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      Daily Average (This Month)
                    </span>
                    {/* Calculate days in the selected month */}
                    <span className="font-semibold text-gray-900 dark:text-white">
                      ₹
                      {(
                        totalSpent /
                        (new Date(
                          selectedYear,
                          selectedMonth + 1,
                          0
                        ).getDate() || 1)
                      ).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      Highest Spending Category
                    </span>
                    {/* Find category with highest spending based on filtered data */}
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {
                        chartData.reduce(
                          (max, cat) => (cat.Spent > max.Spent ? cat : max),
                          { name: 'N/A', Spent: -1 }
                        ).name
                      }
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      On Track vs Budget
                    </span>
                    <span
                      className={`font-semibold ${
                        remaining >= 0
                          ? 'text-green-600 dark:text-green-400'
                          : 'text-red-600 dark:text-red-400'
                      }`}
                    >
                      {remaining >= 0 ? 'Yes' : 'Overspent'}
                    </span>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* --- Render Modals --- */}
      <AnimatePresence>
        {showAddModal && (
          <AddExpenseModal
            isOpen={showAddModal}
            onClose={() => setShowAddModal(false)}
            onAdd={handleAddExpense}
            categories={categories}
          />
        )}
        {/* Add other modals here if needed (Edit/Delete) */}
      </AnimatePresence>
    </div>
  );
};

export default ExpenseTracker;
