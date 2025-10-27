import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AcademicCapIcon, // For overall page icon
  ComputerDesktopIcon, // For Computer Science
  CpuChipIcon, // For Electronics
  CalculatorIcon, // For Mathematics
  BeakerIcon, // For Physics/Chemistry (using Beaker)
  ClockIcon, // For Time
  QuestionMarkCircleIcon, // For Number of Questions
  PlayIcon, // For Start Quiz
  TagIcon, // For Subject tag
  AdjustmentsHorizontalIcon, // For Filters/Sort
  ListBulletIcon, // For All Subjects
  ChartBarIcon, // For Difficulty/Stats
  BookOpenIcon, // For Mock Tests tab
  XMarkIcon, // For Modal close
  ArrowRightIcon,
  ArrowLeftIcon,
  CheckIcon,
  SparklesIcon, // For AI
  ArrowUpTrayIcon, // For Upload
  PencilSquareIcon, // For Subjective
} from '@heroicons/react/24/outline';

// --- Gemini API Key ---
// Leave as an empty string, Canvas will handle it.
const apiKey = 'AIzaSyAAY4zBwEchEe7N8pCVfOxjixwWrQq075U';

// --- Interfaces and Mock Data ---
interface Quiz {
  id: string;
  title: string;
  description: string;
  subject: string;
  numberOfQuestions: number;
  estimatedTimeMinutes: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  tags: string[];
  createdAt: Date;
  year: number; // Year of Study
}

// Base Question
interface BaseQuestion {
  questionText: string;
  marks: number;
}

// Objective Question
interface ObjectiveQuestion extends BaseQuestion {
  type: 'objective';
  options: string[];
  correctAnswerIndex: number;
}

// Subjective Question
interface SubjectiveQuestion extends BaseQuestion {
  type: 'subjective';
  idealAnswer: string; // The "correct" answer for AI grading
}

type QuizQuestion = ObjectiveQuestion | SubjectiveQuestion;

// Graded Answer
interface GradedAnswer {
  question: string;
  studentAnswer: string;
  idealAnswer: string;
  score: number;
  rationale: string;
  marks: number;
}

// Mock data for quizzes
const mockQuizzes: Quiz[] = [
  {
    id: 'cp101',
    title: 'Data Structures Fundamentals Quiz',
    description:
      'Test your basic understanding of arrays, linked lists, stacks, and queues.',
    subject: 'Computer Programming',
    numberOfQuestions: 15,
    estimatedTimeMinutes: 20,
    difficulty: 'Easy',
    tags: ['Arrays', 'Linked Lists', 'Stacks', 'Queues'],
    year: 1,
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
  },
  {
    id: 'ec201',
    title: 'Basic Circuit Theory Mock Test',
    description:
      "Covers Ohm's Law, Kirchhoff's Laws, and simple series/parallel circuits.",
    subject: 'Electronics',
    numberOfQuestions: 25,
    estimatedTimeMinutes: 45,
    difficulty: 'Medium',
    tags: ["Ohm's Law", 'KVL', 'KCL', 'Circuit Analysis'],
    year: 1,
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
  },
  {
    id: 'ma102',
    title: 'Calculus I - Differentiation Practice',
    description: 'Practice problems on limits, continuity, and derivatives.',
    subject: 'Mathematics',
    numberOfQuestions: 20,
    estimatedTimeMinutes: 30,
    difficulty: 'Easy',
    tags: ['Calculus', 'Derivatives', 'Limits'],
    year: 1,
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
  },
  {
    id: 'cp301',
    title: 'Algorithms - Sorting & Searching',
    description:
      'Assess your knowledge of common sorting and searching algorithms and their complexities.',
    subject: 'Computer Programming',
    numberOfQuestions: 20,
    estimatedTimeMinutes: 35,
    difficulty: 'Medium',
    tags: ['Algorithms', 'Sorting', 'Searching', 'Complexity'],
    year: 2,
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
  },
  {
    id: 'ph101',
    title: 'Engineering Physics: Mechanics Quiz',
    description: "Questions on Newton's laws, work, energy, and momentum.",
    subject: 'Physics',
    numberOfQuestions: 15,
    estimatedTimeMinutes: 25,
    difficulty: 'Easy',
    tags: ['Mechanics', "Newton's Laws", 'Energy'],
    year: 1,
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
  },
  {
    id: 'ec305',
    title: 'Digital Logic Design Test',
    description:
      'Test your understanding of logic gates, Boolean algebra, and combinational circuits.',
    subject: 'Electronics',
    numberOfQuestions: 20,
    estimatedTimeMinutes: 40,
    difficulty: 'Medium',
    tags: [
      'Digital Logic',
      'Boolean Algebra',
      'Combinational Circuits',
      'Logic Gates',
    ],
    year: 2,
    createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), // 4 days ago
  },
  {
    id: 'ma201',
    title: 'Linear Algebra: Vectors & Matrices',
    description:
      'Quiz on vector spaces, linear transformations, and determinants.',
    subject: 'Mathematics',
    numberOfQuestions: 15,
    estimatedTimeMinutes: 30,
    difficulty: 'Medium',
    tags: ['Linear Algebra', 'Matrices', 'Vectors'],
    year: 2,
    createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
  },
  {
    id: 'cp202',
    title: 'OOP Concepts in C++',
    description:
      'Test your knowledge of classes, objects, inheritance, and polymorphism.',
    subject: 'Computer Programming',
    numberOfQuestions: 20,
    estimatedTimeMinutes: 30,
    difficulty: 'Medium',
    tags: ['OOP', 'C++', 'Inheritance'],
    year: 2,
    createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
  },
  {
    id: 'ph102',
    title: 'Physics: Electromagnetism Basics',
    description:
      "Introduction to Maxwell's Equations and electromagnetic waves.",
    subject: 'Physics',
    numberOfQuestions: 10,
    estimatedTimeMinutes: 15,
    difficulty: 'Easy',
    tags: ['Physics', 'E&M', 'Maxwell'],
    year: 1,
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
  },
  {
    id: 'ec401',
    title: 'Advanced Analog Circuits',
    description: 'Deep dive into Op-Amp applications and filter design.',
    subject: 'Electronics',
    numberOfQuestions: 15,
    estimatedTimeMinutes: 45,
    difficulty: 'Hard',
    tags: ['Op-Amps', 'Active Filters', 'Circuits'],
    year: 3,
    createdAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000),
  },
];

// --- UPDATED: Mock questions for the pre-defined quizzes ---
const mockQuizQuestions: { [quizId: string]: QuizQuestion[] } = {
  cp101: [
    {
      type: 'objective',
      questionText:
        'What is the time complexity to access an element in an array by its index?',
      options: ['O(1)', 'O(n)', 'O(log n)', 'O(n^2)'],
      correctAnswerIndex: 0,
      marks: 1,
    },
    {
      type: 'objective',
      questionText:
        'Which data structure follows the Last-In-First-Out (LIFO) principle?',
      options: ['Queue', 'Stack', 'Linked List', 'Tree'],
      correctAnswerIndex: 1,
      marks: 1,
    },
    {
      type: 'objective',
      questionText:
        'What is the primary advantage of a Linked List over an Array?',
      options: [
        'Constant time access',
        'Dynamic size',
        'Better cache locality',
        'Stores elements in contiguous memory',
      ],
      correctAnswerIndex: 1,
      marks: 1,
    },
    {
      type: 'objective',
      questionText:
        'Which data structure follows the First-In-First-Out (FIFO) principle?',
      options: ['Stack', 'Array', 'Queue', 'Tree'],
      correctAnswerIndex: 2,
      marks: 1,
    },
    {
      type: 'objective',
      questionText: "In a stack, the 'pop' operation...",
      options: [
        'Removes the item from the top',
        'Removes the item from the bottom',
        'Adds an item to the top',
        'Looks at the top item',
      ],
      correctAnswerIndex: 0,
      marks: 1,
    },
  ],
  ec201: [
    {
      type: 'objective',
      questionText: "What does Ohm's Law state?",
      options: ['V = IR', 'P = VI', 'V = I/R', 'I = V*R'],
      correctAnswerIndex: 0,
      marks: 1,
    },
    {
      type: 'objective',
      questionText:
        "Kirchhoff's Current Law (KCL) deals with the conservation of...",
      options: ['Mass', 'Voltage', 'Energy', 'Charge'],
      correctAnswerIndex: 3,
      marks: 1,
    },
    {
      type: 'objective',
      questionText:
        "Kirchhoff's Voltage Law (KVL) deals with the conservation of...",
      options: ['Charge', 'Energy', 'Voltage', 'Mass'],
      correctAnswerIndex: 1,
      marks: 1,
    },
    {
      type: 'objective',
      questionText:
        'What is the equivalent resistance of two 10-ohm resistors in parallel?',
      options: ['10 ohms', '20 ohms', '5 ohms', '100 ohms'],
      correctAnswerIndex: 2,
      marks: 1,
    },
    {
      type: 'objective',
      questionText: 'A an ideal voltage source has...',
      options: [
        'Zero internal resistance',
        'Infinite internal resistance',
        'A load-dependent voltage',
        'A small internal resistance',
      ],
      correctAnswerIndex: 0,
      marks: 1,
    },
  ],
  ma102: [
    {
      type: 'objective',
      questionText: 'What is the derivative of x^n?',
      options: ['n*x^(n-1)', 'x^(n+1) / (n+1)', 'n*x^(n+1)', 'x^n'],
      correctAnswerIndex: 0,
      marks: 1,
    },
    {
      type: 'objective',
      questionText: 'What is the derivative of sin(x)?',
      options: ['-sin(x)', '-cos(x)', 'cos(x)', 'tan(x)'],
      correctAnswerIndex: 2,
      marks: 1,
    },
    {
      type: 'objective',
      questionText: 'The limit of (x^2 - 1) / (x - 1) as x approaches 1 is...',
      options: ['0', '1', '2', 'Infinity'],
      correctAnswerIndex: 2,
      marks: 1,
    },
    {
      type: 'objective',
      questionText: 'What is the chain rule used for?',
      options: [
        'Integrating products',
        'Differentiating composite functions',
        'Finding limits',
        'Differentiating products',
      ],
      correctAnswerIndex: 1,
      marks: 1,
    },
    {
      type: 'objective',
      questionText: 'What is the derivative of e^x?',
      options: ['e^x', 'x*e^(x-1)', '1', '0'],
      correctAnswerIndex: 0,
      marks: 1,
    },
  ],
  cp301: [
    {
      type: 'objective',
      questionText: 'What is the worst-case time complexity of Bubble Sort?',
      options: ['O(n log n)', 'O(log n)', 'O(n)', 'O(n^2)'],
      correctAnswerIndex: 3,
      marks: 1,
    },
    {
      type: 'objective',
      questionText:
        'Which sorting algorithm is known for its O(n log n) average and worst-case time complexity?',
      options: [
        'Bubble Sort',
        'Insertion Sort',
        'Merge Sort',
        'Selection Sort',
      ],
      correctAnswerIndex: 2,
      marks: 1,
    },
    {
      type: 'objective',
      questionText:
        'What is the time complexity of a binary search on a sorted array?',
      options: ['O(1)', 'O(n)', 'O(log n)', 'O(n^2)'],
      correctAnswerIndex: 2,
      marks: 1,
    },
    {
      type: 'objective',
      questionText: "Quick Sort's worst-case time complexity occurs when...",
      options: [
        'The array is already sorted',
        'The pivot is always the smallest element',
        'The array is random',
        'Both A and B',
      ],
      correctAnswerIndex: 3,
      marks: 1,
    },
    {
      type: 'objective',
      questionText:
        'Which algorithm is NOT a comparison-based sorting algorithm?',
      options: ['Merge Sort', 'Heap Sort', 'Quick Sort', 'Counting Sort'],
      correctAnswerIndex: 3,
      marks: 1,
    },
  ],
  ph101: [
    {
      type: 'objective',
      questionText: "What is Newton's First Law of Motion also known as?",
      options: [
        'Law of Acceleration',
        'Law of Inertia',
        'Law of Action-Reaction',
        'Law of Gravity',
      ],
      correctAnswerIndex: 1,
      marks: 1,
    },
    {
      type: 'objective',
      questionText: 'What is the formula for kinetic energy?',
      options: ['m*g*h', 'F*d', '1/2 * m * v^2', 'm*a'],
      correctAnswerIndex: 2,
      marks: 1,
    },
    {
      type: 'objective',
      questionText: 'Work is done only when...',
      options: [
        'A force is applied',
        'The object is heavy',
        'A force causes displacement',
        'The object accelerates',
      ],
      correctAnswerIndex: 2,
      marks: 1,
    },
    {
      type: 'objective',
      questionText: "Newton's Second Law is represented by which formula?",
      options: ['F = m*a', 'P = m*v', 'W = F*d', 'V = IR'],
      correctAnswerIndex: 0,
      marks: 1,
    },
    {
      type: 'objective',
      questionText: 'The principle of conservation of momentum applies to...',
      options: [
        'A single object',
        'An isolated system',
        'Any system',
        'Systems with friction',
      ],
      correctAnswerIndex: 1,
      marks: 1,
    },
  ],
  ec305: [
    {
      type: 'objective',
      questionText: "Which logic gate is known as the 'universal gate'?",
      options: ['AND', 'OR', 'XOR', 'NAND'],
      correctAnswerIndex: 3,
      marks: 1,
    },
    {
      type: 'objective',
      questionText:
        'What is the Boolean expression for an OR gate with inputs A and B?',
      options: ['A * B', 'A + B', "A' (NOT A)", 'A XOR B'],
      correctAnswerIndex: 1,
      marks: 1,
    },
    {
      type: 'objective',
      questionText: "De Morgan's Law states that (A + B)' is equal to...",
      options: ["A' + B'", "A' * B'", 'A * B', 'A + B'],
      correctAnswerIndex: 1,
      marks: 1,
    },
    {
      type: 'objective',
      questionText: 'A multiplexer (MUX) has...',
      options: [
        'One input and many outputs',
        'Many inputs and one output',
        'Many inputs and many outputs',
        'One input and one output',
      ],
      correctAnswerIndex: 1,
      marks: 1,
    },
    {
      type: 'objective',
      questionText: 'A flip-flop is a basic...',
      options: [
        'Combinational circuit',
        'Memory element (sequential)',
        'Logic gate',
        'Amplifier',
      ],
      correctAnswerIndex: 1,
      marks: 1,
    },
  ],
  ma201: [
    {
      type: 'objective',
      questionText: 'What is the determinant of a 2x2 matrix [[a, b], [c, d]]?',
      options: ['a*b - c*d', 'a*d - b*c', 'a*c - b*d', 'a*d + b*c'],
      correctAnswerIndex: 1,
      marks: 1,
    },
    {
      type: 'objective',
      questionText: 'What is the identity matrix?',
      options: [
        'A matrix of all ones',
        'A matrix of all zeros',
        'A square matrix with 1s on the diagonal and 0s elsewhere',
        'A matrix with no inverse',
      ],
      correctAnswerIndex: 2,
      marks: 1,
    },
    {
      type: 'objective',
      questionText:
        'The dot product of two orthogonal (non-zero) vectors is...',
      options: ['1', '0', '-1', 'Infinite'],
      correctAnswerIndex: 1,
      marks: 1,
    },
    {
      type: 'objective',
      questionText: 'A set of vectors is linearly independent if...',
      options: [
        'They all point in the same direction',
        'No vector can be written as a linear combination of the others',
        'Their dot product is 1',
        'They form a 3D space',
      ],
      correctAnswerIndex: 1,
      marks: 1,
    },
    {
      type: 'objective',
      questionText: 'If A is an 3x3 matrix, what is det(2A)?',
      options: ['2 * det(A)', '4 * det(A)', '8 * det(A)', '6 * det(A)'],
      correctAnswerIndex: 2,
      marks: 1,
    },
  ],
  cp202: [
    {
      type: 'objective',
      questionText: 'Which concept is NOT a pillar of OOP?',
      options: ['Encapsulation', 'Inheritance', 'Polymorphism', 'Compilation'],
      correctAnswerIndex: 3,
      marks: 1,
    },
    {
      type: 'objective',
      questionText:
        'What keyword is used to create an object from a class in C++?',
      options: ['new', 'create', 'object', 'class'],
      correctAnswerIndex: 0,
      marks: 1,
    },
    {
      type: 'objective',
      questionText: 'Inheritance allows a class to...',
      options: [
        'Hide its data',
        'Have multiple forms',
        'Acquire the properties of another class',
        'Be instantiated',
      ],
      correctAnswerIndex: 2,
      marks: 1,
    },
    {
      type: 'objective',
      questionText:
        'Which C++ access specifier makes members accessible only within the class?',
      options: ['public', 'protected', 'private', 'internal'],
      correctAnswerIndex: 2,
      marks: 1,
    },
    {
      type: 'objective',
      questionText: "What is a 'virtual function' related to?",
      options: ['Encapsulation', 'Abstraction', 'Polymorphism', 'Constructors'],
      correctAnswerIndex: 2,
      marks: 1,
    },
  ],
  ph102: [
    {
      type: 'objective',
      questionText: "Gauss's Law relates electric flux to...",
      options: ['Magnetic field', 'Enclosed charge', 'Current', 'Voltage'],
      correctAnswerIndex: 1,
      marks: 1,
    },
    {
      type: 'objective',
      questionText: "Which of these is NOT one of Maxwell's Equations?",
      options: [
        "Gauss's Law for E-fields",
        "Gauss's Law for B-fields",
        "Ohm's Law",
        'Ampere-Maxwell Law',
      ],
      correctAnswerIndex: 2,
      marks: 1,
    },
    {
      type: 'objective',
      questionText: 'A changing magnetic field induces...',
      options: [
        'A static charge',
        'A constant current',
        'An electric field',
        'No effect',
      ],
      correctAnswerIndex: 2,
      marks: 1,
    },
    {
      type: 'objective',
      questionText: 'Electromagnetic waves are...',
      options: [
        'Longitudinal waves',
        'Stationary waves',
        'Transverse waves',
        'Mechanical waves',
      ],
      correctAnswerIndex: 2,
      marks: 1,
    },
    {
      type: 'objective',
      questionText:
        'The speed of light in a vacuum (c) is related to permittivity (ε₀) and permeability (μ₀) by...',
      options: [
        'c = 1 / (ε₀ * μ₀)',
        'c = ε₀ * μ₀',
        'c = sqrt(ε₀ / μ₀)',
        'c = 1 / sqrt(ε₀ * μ₀)',
      ],
      correctAnswerIndex: 3,
      marks: 1,
    },
  ],
  ec401: [
    {
      type: 'objective',
      questionText: 'An ideal Op-Amp has...',
      options: [
        'Zero input impedance, infinite output impedance',
        'Infinite input impedance, zero output impedance',
        'Infinite input and output impedance',
        'Zero input and output impedance',
      ],
      correctAnswerIndex: 1,
      marks: 1,
    },
    {
      type: 'objective',
      questionText:
        'What is the gain of an ideal Op-Amp in an inverting amplifier configuration?',
      options: ['-Rf / Rin', '1 + (Rf / Rin)', 'Rin / Rf', 'V_in / V_out'],
      correctAnswerIndex: 0,
      marks: 1,
    },
    {
      type: 'objective',
      questionText: "A 'low-pass filter'...",
      options: [
        'Attenuates high frequencies',
        'Attenuates low frequencies',
        'Amplifies high frequencies',
        'Blocks all frequencies',
      ],
      correctAnswerIndex: 0,
      marks: 1,
    },
    {
      type: 'objective',
      questionText:
        'An Op-Amp integrator circuit uses what component in its feedback path?',
      options: ['A resistor', 'An inductor', 'A capacitor', 'A diode'],
      correctAnswerIndex: 2,
      marks: 1,
    },
    {
      type: 'objective',
      questionText: "What does 'CMRR' stand for in Op-Amps?",
      options: [
        'Common-Mode Rejection Ratio',
        'Current-Mode Rejection Ratio',
        'Common-Mode Resistance',
        'Capacitive-Mode Rejection',
      ],
      correctAnswerIndex: 0,
      marks: 1,
    },
  ],
};
// --- END UPDATED SECTION ---

// Define subjects for filtering
const subjects = [
  {
    id: 'all',
    name: 'All Subjects',
    icon: ListBulletIcon,
    color: 'text-gray-600',
  },
  {
    id: 'Computer Programming',
    name: 'Programming',
    icon: ComputerDesktopIcon,
    color: 'text-blue-600',
  },
  {
    id: 'Electronics',
    name: 'Electronics',
    icon: CpuChipIcon,
    color: 'text-green-600',
  },
  {
    id: 'Mathematics',
    name: 'Mathematics',
    icon: CalculatorIcon,
    color: 'text-red-600',
  },
  {
    id: 'Physics',
    name: 'Physics',
    icon: BeakerIcon,
    color: 'text-orange-600',
  },
];

// --- NEW: Year Filter ---
const academicYears = [
  { id: 'all', name: 'All Years' },
  { id: '1', name: 'Year 1' },
  { id: '2', name: 'Year 2' },
  { id: '3', name: 'Year 3' },
  { id: '4', name: 'Year 4' },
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
      console.log(`Calling Gemini API (Attempt ${attempt + 1}):`);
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
          throw new Error(`API Error 400: Bad Request. Details: ${errorBody}`);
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

// --- Quiz View Modal Component ---
interface QuizViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  quizTitle: string;
  questions: QuizQuestion[];
}

const QuizViewModal: React.FC<QuizViewModalProps> = ({
  isOpen,
  onClose,
  quizTitle,
  questions,
}) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  // Objective answers
  const [selectedAnswers, setSelectedAnswers] = useState<(number | null)[]>([]);
  // Subjective answers
  const [studentAnswers, setStudentAnswers] = useState<string[]>([]);
  const [gradedAnswers, setGradedAnswers] = useState<GradedAnswer[] | null>(
    null
  );

  const [quizCompleted, setQuizCompleted] = useState(false);
  const [score, setScore] = useState(0);
  const [totalMarks, setTotalMarks] = useState(0);

  const [isGrading, setIsGrading] = useState(false);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrError, setOcrError] = useState('');

  const quizType = questions[0]?.type || 'objective';

  useEffect(() => {
    // Reset state when modal opens
    if (isOpen) {
      setCurrentQuestionIndex(0);
      setSelectedAnswers(Array(questions.length).fill(null));
      setStudentAnswers(Array(questions.length).fill(''));
      setGradedAnswers(null);
      setQuizCompleted(false);
      setIsGrading(false);
      setOcrError('');
      setScore(0);
      setTotalMarks(questions.reduce((sum, q) => sum + q.marks, 0));
    }
  }, [isOpen, questions]);

  const handleAnswerSelect = (optionIndex: number) => {
    if (quizCompleted) return;
    const newAnswers = [...selectedAnswers];
    newAnswers[currentQuestionIndex] = optionIndex;
    setSelectedAnswers(newAnswers);
  };

  const handleSubjectiveAnswerChange = (text: string) => {
    if (quizCompleted) return;
    const newAnswers = [...studentAnswers];
    newAnswers[currentQuestionIndex] = text;
    setStudentAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  // --- NEW: Handle Image Upload for OCR ---
  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setOcrLoading(true);
    setOcrError('');
    handleSubjectiveAnswerChange('Reading image... 📸'); // Placeholder

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      const base64Data = (reader.result as string).split(',')[1];

      const payload = {
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: 'Extract all handwritten or typed text from this image. Respond with only the extracted text.',
              },
              {
                inlineData: {
                  mimeType: file.type,
                  data: base64Data,
                },
              },
            ],
          },
        ],
      };

      try {
        // Use the gemini-2.5-flash-preview-09-2025 model for image understanding
        const result = await callGeminiApi(
          payload,
          'gemini-2.5-flash-preview-09-2025'
        );
        const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          handleSubjectiveAnswerChange(text);
        } else {
          throw new Error('No text extracted from image.');
        }
      } catch (error: any) {
        console.error('OCR Error:', error);
        handleSubjectiveAnswerChange(
          `Error reading image: ${error.message}. Please type your answer manually.`
        );
        setOcrError(`Error: ${error.message}`);
      } finally {
        setOcrLoading(false);
        // Clear the file input so the same file can be re-uploaded if needed
        event.target.value = '';
      }
    };
    reader.onerror = (error) => {
      console.error('File Reader Error:', error);
      handleSubjectiveAnswerChange(
        'Error loading file. Please type your answer manually.'
      );
      setOcrError('Error loading file.');
      setOcrLoading(false);
    };
  };

  // --- Modified Submit Quiz Handler ---
  const handleSubmitQuiz = async () => {
    if (quizType === 'objective') {
      let finalScore = 0;
      questions.forEach((q, index) => {
        if (
          q.type === 'objective' &&
          selectedAnswers[index] === q.correctAnswerIndex
        ) {
          finalScore += q.marks;
        }
      });
      setScore(finalScore);
      setQuizCompleted(true);
    } else {
      // Subjective
      setIsGrading(true);
      let totalScore = 0;
      const results: GradedAnswer[] = [];

      const gradingSchema = {
        type: 'OBJECT',
        properties: {
          score: {
            type: 'NUMBER',
            description:
              'The score awarded for this answer, from 0 to the max marks.',
          },
          rationale: {
            type: 'STRING',
            description:
              'A 1-sentence rationale for the score, explaining why it was given.',
          },
        },
        required: ['score', 'rationale'],
      };

      for (let i = 0; i < questions.length; i++) {
        const q = questions[i] as SubjectiveQuestion;
        const studentAnswer = studentAnswers[i];

        const gradingPrompt = `You are a strict but fair B.Tech Teaching Assistant.
            The question was: "${q.questionText}" (Worth ${q.marks} marks)
            The ideal answer for full marks is: "${q.idealAnswer}"
            
            The student's submitted answer is: "${
              studentAnswer || '(No answer provided)'
            }"
            
            Please grade the student's answer. Award partial credit if appropriate.
            Respond ONLY with the JSON object.`;

        const payload = {
          contents: [{ parts: [{ text: gradingPrompt }] }],
          systemInstruction: {
            parts: [{ text: 'Respond ONLY in the provided JSON schema.' }],
          },
          generationConfig: {
            responseMimeType: 'application/json',
            responseSchema: gradingSchema,
          },
        };

        try {
          const result = await callGeminiApi(payload);
          const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (!text) throw new Error('AI grading response was empty.');

          const grade: { score: number; rationale: string } = JSON.parse(text);

          // Clamp score to max marks
          const finalScore = Math.max(0, Math.min(grade.score, q.marks));
          totalScore += finalScore;
          results.push({
            question: q.questionText,
            studentAnswer: studentAnswer || '(No answer provided)',
            idealAnswer: q.idealAnswer,
            score: finalScore,
            rationale: grade.rationale,
            marks: q.marks,
          });
        } catch (error: any) {
          console.error('Grading Error:', error);
          results.push({
            question: q.questionText,
            studentAnswer: studentAnswer || '(No answer provided)',
            idealAnswer: q.idealAnswer,
            score: 0,
            rationale: `Error in auto-grading: ${error.message}`,
            marks: q.marks,
          });
        }
      }

      setScore(totalScore);
      setGradedAnswers(results);
      setIsGrading(false);
      setQuizCompleted(true);
    }
  };

  const currentQuestion = questions[currentQuestionIndex];
  const selectedOption = selectedAnswers[currentQuestionIndex];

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
        className="relative w-full max-w-2xl rounded-xl bg-white p-6 shadow-xl dark:bg-gray-800"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white"
        >
          <XMarkIcon className="h-6 w-6" />
        </button>
        <h2
          className="mb-4 text-xl font-bold text-gray-900 dark:text-white truncate"
          title={quizTitle}
        >
          {quizTitle}
        </h2>

        {isGrading && (
          <div className="absolute inset-0 bg-white/70 dark:bg-gray-900/70 flex flex-col justify-center items-center rounded-xl z-20">
            <div className="w-12 h-12 border-4 border-t-transparent border-purple-600 rounded-full animate-spin" />
            <p className="mt-4 font-semibold text-purple-600 dark:text-purple-400">
              Auto-grading... Please wait.
            </p>
          </div>
        )}

        {quizCompleted ? (
          // --- Results View ---
          <div className="text-center max-h-[80vh] overflow-y-auto">
            <h3 className="text-2xl font-semibold text-purple-600 dark:text-purple-400 mb-4">
              Quiz Completed!
            </h3>
            <p className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
              Your Score: {score} / {totalMarks}
            </p>
            <p className="text-lg text-gray-600 dark:text-gray-400 mb-6">
              You completed {questions.length}{' '}
              {quizType === 'objective' ? 'questions' : 'subjective tasks'}.
            </p>

            {/* --- NEW: Subjective Results Breakdown --- */}
            {gradedAnswers && (
              <div className="my-6 space-y-4 text-left p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Grading Breakdown
                </h4>
                {gradedAnswers.map((grade, index) => (
                  <div
                    key={index}
                    className="border-b border-gray-200 dark:border-gray-700 pb-3"
                  >
                    <p className="font-semibold text-gray-800 dark:text-gray-200">
                      Q{index + 1}: {grade.question}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      Your Answer:{' '}
                      <span className="italic">{grade.studentAnswer}</span>
                    </p>
                    <p className="text-sm text-blue-600 dark:text-blue-400 mt-1">
                      Ideal Answer:{' '}
                      <span className="italic">{grade.idealAnswer}</span>
                    </p>
                    <div className="flex justify-between items-center mt-2">
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        AI Rationale:{' '}
                        <span className="italic font-normal">
                          {grade.rationale}
                        </span>
                      </p>
                      <span className="text-lg font-bold text-purple-600 dark:text-purple-400">
                        {grade.score}/{grade.marks}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={onClose}
              className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition font-medium"
            >
              Close
            </button>
          </div>
        ) : (
          // --- Quiz View ---
          <div>
            <div className="mb-4">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Question {currentQuestionIndex + 1} of {questions.length}
                <span className="ml-2 px-2 py-0.5 bg-gray-200 dark:bg-gray-700 rounded-full text-xs font-medium text-gray-700 dark:text-gray-300">
                  {currentQuestion.marks}{' '}
                  {currentQuestion.marks > 1 ? 'Marks' : 'Mark'}
                </span>
              </p>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mt-2">
                {currentQuestion.questionText}
              </h3>
            </div>

            {/* --- Render Objective vs Subjective --- */}
            {currentQuestion.type === 'objective' ? (
              // --- Objective Options ---
              <div className="space-y-3">
                {(currentQuestion as ObjectiveQuestion).options.map(
                  (option, index) => {
                    const isSelected = selectedOption === index;
                    return (
                      <button
                        key={index}
                        onClick={() => handleAnswerSelect(index)}
                        className={`w-full text-left p-4 rounded-lg border-2 transition ${
                          isSelected
                            ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/30'
                            : 'border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'
                        }`}
                      >
                        <span
                          className={`font-medium ${
                            isSelected
                              ? 'text-purple-700 dark:text-purple-300'
                              : 'text-gray-800 dark:text-gray-200'
                          }`}
                        >
                          {option}
                        </span>
                      </button>
                    );
                  }
                )}
              </div>
            ) : (
              // --- Subjective Input ---
              <div className="space-y-3">
                <textarea
                  value={studentAnswers[currentQuestionIndex]}
                  onChange={(e) => handleSubjectiveAnswerChange(e.target.value)}
                  disabled={ocrLoading}
                  rows={6}
                  className="w-full rounded-lg border-gray-300 bg-gray-50 p-3 text-gray-900 shadow-sm focus:border-purple-500 focus:ring-purple-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  placeholder="Type your answer here or upload an image of your handwritten answer..."
                />
                <label
                  htmlFor="file-upload"
                  className="w-full flex items-center justify-center px-4 py-2 bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-900 transition disabled:opacity-50 cursor-pointer"
                >
                  {ocrLoading ? (
                    <div className="w-5 h-5 border-2 border-t-transparent border-blue-500 rounded-full animate-spin" />
                  ) : (
                    <>
                      <ArrowUpTrayIcon className="w-5 h-5 mr-2" />
                      Upload Answer (AI OCR)
                    </>
                  )}
                </label>
                <input
                  id="file-upload"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageUpload}
                />
                {ocrError && <p className="text-xs text-red-500">{ocrError}</p>}
              </div>
            )}
            {/* --- End Input Type --- */}

            <div className="mt-6 flex justify-between items-center">
              <button
                onClick={handlePrev}
                disabled={currentQuestionIndex === 0}
                className="flex items-center px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition font-medium text-sm disabled:opacity-50 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
              >
                <ArrowLeftIcon className="w-4 h-4 mr-1" />
                Previous
              </button>

              {currentQuestionIndex === questions.length - 1 ? (
                <button
                  onClick={handleSubmitQuiz}
                  disabled={
                    quizType === 'objective' &&
                    selectedAnswers[currentQuestionIndex] === null
                  } // Disable if objective and current question not answered
                  className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium text-sm shadow-sm disabled:bg-gray-400 dark:disabled:bg-gray-600"
                >
                  Submit Quiz
                  <CheckIcon className="w-4 h-4 ml-1" />
                </button>
              ) : (
                <button
                  onClick={handleNext}
                  className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition font-medium text-sm shadow-sm"
                >
                  Next
                  <ArrowRightIcon className="w-4 h-4 ml-1" />
                </button>
              )}
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

// --- AI Mock Test Generator Component ---

// --- Syllabus Placeholder ---
const SYLLABUS_PLACEHOLDER = `
Generic B.Tech 1st Year Syllabus:
- Computer Programming: C language basics, loops, functions, arrays, pointers, structures. Basic data structures like stacks, queues, linked lists.
- Electronics: Ohm's Law, KVL, KCL, basic semiconductor devices, diodes, transistors (BJT).
- Mathematics: Differential Calculus (limits, continuity, derivatives), Integral Calculus (indefinite and definite integrals), basic linear algebra (matrices, determinants).
- Physics: Newtonian mechanics, work, energy, power, basic optics, and simple harmonic motion.

Generic B.Tech 2nd Year Syllabus:
- Computer Programming: Object-Oriented Programming (OOP) concepts, classes, objects, inheritance, polymorphism. Data Structures and Algorithms (Trees, Graphs, Sorting, Searching).
- Electronics: Analog Circuits, Op-Amps, Digital Logic Design, Boolean Algebra, Combinational and Sequential circuits.
- Mathematics: Vector Calculus, Differential Equations, Probability and Statistics.
`; // Added mock 2nd year for demonstration

interface AiMockTestGeneratorProps {
  onTestGenerated: (questions: QuizQuestion[], title: string) => void;
  selectedYear: string; // Pass selected year
}

const AiMockTestGenerator: React.FC<AiMockTestGeneratorProps> = ({
  onTestGenerated,
  selectedYear,
}) => {
  const [subject, setSubject] = useState('Computer Programming');
  const [numQuestions, setNumQuestions] = useState(5); // Default to 5 for faster generation
  const [totalMarks, setTotalMarks] = useState(10); // Default to 10
  const [questionType, setQuestionType] = useState<'objective' | 'subjective'>(
    'subjective'
  ); // <-- CHANGED DEFAULT
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  // --- NEW: Syllabus Text State ---
  const [syllabusText, setSyllabusText] = useState(SYLLABUS_PLACEHOLDER);

  const handleGenerateClick = async () => {
    setIsLoading(true);
    setError('');

    const yearText =
      selectedYear === 'all' ? 'general B.Tech' : `B.Tech Year ${selectedYear}`;

    // --- UPDATED: Use syllabusText state ---
    const systemPrompt = `You are an expert quiz generator for ${yearText} students.
    Your task is to generate a mock test based on the provided syllabus, subject, year, question type, number of questions, and total marks.
    The syllabus is:
    ${syllabusText} 
    
    Please adhere strictly to the requested subject: "${subject}".
    Filter syllabus content relevant for ${yearText}.
    Generate ${numQuestions} questions of type "${questionType}".
    Distribute the ${totalMarks} marks as evenly as possible among the questions (e.g., integers).
    
    Respond ONLY with the JSON schema provided.`;

    // --- Define Schemas ---
    const objectiveSchema = {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          type: { type: 'STRING', enum: ['objective'] },
          questionText: { type: 'STRING' },
          options: {
            type: 'ARRAY',
            items: { type: 'STRING' },
            minItems: 4,
            maxItems: 4,
          },
          correctAnswerIndex: {
            type: 'NUMBER',
            description: 'Index (0-3) of the correct answer',
          },
          marks: { type: 'NUMBER' },
        },
        required: [
          'type',
          'questionText',
          'options',
          'correctAnswerIndex',
          'marks',
        ],
      },
    };

    const subjectiveSchema = {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          type: { type: 'STRING', enum: ['subjective'] },
          questionText: {
            type: 'STRING',
            description: 'The subjective question.',
          },
          idealAnswer: {
            type: 'STRING',
            description: 'A detailed, ideal answer for grading.',
          },
          marks: { type: 'NUMBER' },
        },
        required: ['type', 'questionText', 'idealAnswer', 'marks'],
      },
    };

    const schema =
      questionType === 'objective' ? objectiveSchema : subjectiveSchema;
    const userPrompt = `Generate a ${questionType} mock test on the subject "${subject}" for ${yearText} with ${numQuestions} questions and a total of ${totalMarks} marks.`;

    const payload = {
      contents: [{ parts: [{ text: userPrompt }] }],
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
          'AI test generation finished unexpectedly:',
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
        const questions: QuizQuestion[] = JSON.parse(text);
        if (questions.length === 0) {
          throw new Error('AI returned an empty list of questions.');
        }
        onTestGenerated(
          questions,
          `AI-Generated ${subject} Test (${questionType})`
        );
      } else {
        console.error(
          'AI test generation response missing text content:',
          result
        );
        throw new Error('AI did not return any questions.');
      }
    } catch (error: any) {
      console.error('AI Test Generation Error:', error);
      setError(
        `Failed to generate test: ${error.message}. Check console for details.`
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
    >
      <div className="flex items-center mb-4">
        <SparklesIcon className="w-6 h-6 text-purple-600 mr-2" />
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
          Create AI Mock Test
        </h2>
      </div>
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
        Generate a custom test based on the syllabus, year, and subject.
      </p>

      <div className="space-y-4">
        {/* --- NEW: Syllabus Text Area --- */}
        <div>
          <label
            htmlFor="syllabus"
            className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
          >
            Syllabus
          </label>
          <textarea
            id="syllabus"
            value={syllabusText}
            onChange={(e) => setSyllabusText(e.target.value)}
            rows={8}
            className="w-full rounded-lg border-gray-300 bg-gray-50 p-3 text-sm text-gray-700 shadow-sm focus:border-purple-500 focus:ring-purple-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-300"
            placeholder="Paste your syllabus text here for the AI to use..."
          />
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            Paste the full text of your syllabus here for the most accurate
            questions.
          </p>
        </div>
        {/* --- End Syllabus Text Area --- */}

        <div>
          <label
            htmlFor="subject"
            className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
          >
            Subject
          </label>
          <select
            id="subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full rounded-lg border-gray-300 bg-gray-50 p-2.5 text-gray-900 shadow-sm focus:border-purple-500 focus:ring-purple-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
          >
            {subjects
              .filter((s) => s.id !== 'all')
              .map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="questionType"
            className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
          >
            Question Type
          </label>
          <select
            id="questionType"
            value={questionType}
            onChange={(e) =>
              setQuestionType(e.target.value as 'objective' | 'subjective')
            }
            className="w-full rounded-lg border-gray-300 bg-gray-50 p-2.5 text-gray-900 shadow-sm focus:border-purple-500 focus:ring-purple-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
          >
            <option value="objective">Objective (MCQ)</option>
            <option value="subjective">Subjective (Written)</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="numQuestions"
              className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              # of Questions
            </label>
            <input
              type="number"
              id="numQuestions"
              value={numQuestions}
              min="1"
              max="20"
              onChange={(e) => setNumQuestions(Number(e.target.value))}
              className="w-full rounded-lg border-gray-300 bg-gray-50 p-2.5 text-gray-900 shadow-sm focus:border-purple-500 focus:ring-purple-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            />
          </div>
          <div>
            <label
              htmlFor="totalMarks"
              className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Total Marks
            </label>
            <input
              type="number"
              id="totalMarks"
              value={totalMarks}
              min="1"
              max="100"
              step="1"
              onChange={(e) => setTotalMarks(Number(e.target.value))}
              className="w-full rounded-lg border-gray-300 bg-gray-50 p-2.5 text-gray-900 shadow-sm focus:border-purple-500 focus:ring-purple-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            />
          </div>
        </div>

        {error && <p className="text-sm text-red-500">{error}</p>}

        <button
          onClick={handleGenerateClick}
          disabled={isLoading}
          className="w-full flex items-center justify-center px-5 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition font-medium text-sm shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <div className="w-5 h-5 border-2 border-t-transparent border-white rounded-full animate-spin" />
          ) : (
            <>
              <SparklesIcon className="w-5 h-5 mr-2" />
              Generate & Start Test
            </>
          )}
        </button>
      </div>
    </motion.div>
  );
};

// --- Main Component ---
const QuizzesMockTests = () => {
  const [selectedSubject, setSelectedSubject] = useState('all');
  const [selectedYear, setSelectedYear] = useState('all'); // NEW: Year state
  const [activeTab, setActiveTab] = useState<'quizzes' | 'mocks'>('mocks'); // <-- CHANGED DEFAULT
  const [quizzes, setQuizzes] = useState(mockQuizzes);

  // State for Quiz Modal
  const [isQuizModalOpen, setIsQuizModalOpen] = useState(false);
  const [currentQuizTitle, setCurrentQuizTitle] = useState('');
  const [currentQuestions, setCurrentQuestions] = useState<QuizQuestion[]>([]); // Use union type

  // --- Updated Filter Logic ---
  const filteredQuizzes = quizzes
    .filter(
      (quiz) => selectedSubject === 'all' || quiz.subject === selectedSubject
    )
    .filter(
      (quiz) => selectedYear === 'all' || quiz.year.toString() === selectedYear
    )
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  const handleStartQuiz = (quiz: Quiz) => {
    console.log(`Starting quiz: ${quiz.title}`);

    // Find mock questions or set to a default error state if none
    const questions = mockQuizQuestions[quiz.id] || [
      {
        type: 'objective',
        questionText: 'Questions for this mock quiz are not yet available.',
        options: ['OK'],
        correctAnswerIndex: 0,
        marks: 0,
      },
    ];

    setCurrentQuizTitle(quiz.title);
    setCurrentQuestions(questions as QuizQuestion[]); // Cast to union type
    setIsQuizModalOpen(true);
  };

  const handleStartAiTest = (questions: QuizQuestion[], title: string) => {
    console.log(`Starting AI quiz: ${title}`);
    setCurrentQuizTitle(title);
    setCurrentQuestions(questions);
    setIsQuizModalOpen(true);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case 'easy':
        return 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30';
      case 'medium':
        return 'text-yellow-600 dark:text-yellow-400 bg-yellow-100 dark:bg-yellow-900/30';
      case 'hard':
        return 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30';
      default:
        return 'text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-700';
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
            <AcademicCapIcon className="w-8 h-8 text-purple-600 mr-3" />
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Quizzes & Mock Tests
            </h1>
          </div>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Sharpen your skills and prepare for exams with curated quizzes and
            mock tests covering various B.Tech subjects. Select a subject to get
            started.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <motion.div
            className="space-y-6 lg:sticky lg:top-8 lg:self-start" // Make sidebar sticky
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            {/* Subject Filter */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
                Subjects
              </h3>
              <div className="space-y-2">
                {subjects.map((subject) => (
                  <button
                    key={subject.id}
                    onClick={() => setSelectedSubject(subject.id)}
                    className={`w-full flex items-center text-left px-3 py-2 rounded-lg transition ${
                      selectedSubject === subject.id
                        ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    <subject.icon
                      className={`w-5 h-5 mr-3 ${
                        selectedSubject === subject.id
                          ? 'text-purple-600 dark:text-purple-400'
                          : subject.color
                      }`}
                    />
                    <span className="text-sm">{subject.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* --- NEW: Year Filter --- */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
                Year of Study
              </h3>
              <div className="space-y-2">
                {academicYears.map((year) => (
                  <button
                    key={year.id}
                    onClick={() => setSelectedYear(year.id)}
                    className={`w-full flex items-center text-left px-3 py-2 rounded-lg transition ${
                      selectedYear === year.id
                        ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 mr-3 font-bold ${
                        selectedYear === year.id
                          ? 'text-purple-600 dark:text-purple-400'
                          : 'text-gray-600 dark:text-gray-400'
                      }`}
                    >
                      {year.id === 'all' ? 'All' : `Y${year.id}`}
                    </span>
                    <span className="text-sm">{year.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Stats (Example) */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
                Statistics
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    Total Quizzes
                  </span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {quizzes.length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    Showing
                  </span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {filteredQuizzes.length}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Main Content Area */}
          <div className="lg:col-span-3 space-y-6">
            {/* Tabs */}
            <div className="flex gap-2 border-b border-gray-200 dark:border-gray-700 mb-6">
              <button
                onClick={() => setActiveTab('quizzes')}
                className={`px-4 py-2 font-medium transition flex items-center ${
                  activeTab === 'quizzes'
                    ? 'text-purple-600 dark:text-purple-400 border-b-2 border-purple-600 dark:border-purple-400'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                <ListBulletIcon className="w-5 h-5 mr-2" />
                Practice Quizzes
              </button>
              <button
                onClick={() => setActiveTab('mocks')}
                className={`px-4 py-2 font-medium transition flex items-center ${
                  activeTab === 'mocks'
                    ? 'text-purple-600 dark:text-purple-400 border-b-2 border-purple-600 dark:border-purple-400'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                <BookOpenIcon className="w-5 h-5 mr-2" />
                Mock Tests (AI)
              </button>
            </div>

            {/* Content based on tab */}
            <AnimatePresence mode="wait">
              {activeTab === 'quizzes' ? (
                // --- Practice Quizzes List ---
                <motion.div
                  key="quizzes"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6"
                >
                  {filteredQuizzes.length === 0 ? (
                    <motion.div
                      className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.3 }}
                    >
                      <QuestionMarkCircleIcon className="w-16 h-16 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                        No Quizzes Found
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400">
                        There are no quizzes available for the selected filters.
                      </p>
                    </motion.div>
                  ) : (
                    filteredQuizzes.map((quiz, index) => (
                      <motion.div
                        key={quiz.id}
                        className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 + index * 0.05 }}
                      >
                        <div className="p-6">
                          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between mb-4">
                            <div className="flex-1 mb-4 sm:mb-0">
                              {/* Subject Tag */}
                              <div className="flex items-center gap-2 mb-2">
                                <span
                                  className={`inline-flex items-center px-3 py-1 text-xs font-medium rounded-full ${
                                    quiz.subject === 'Computer Programming'
                                      ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                                      : quiz.subject === 'Electronics'
                                      ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                                      : quiz.subject === 'Mathematics'
                                      ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
                                      : quiz.subject === 'Physics'
                                      ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300'
                                      : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400' // Default
                                  }`}
                                >
                                  <TagIcon className="w-3 h-3 mr-1" />
                                  {quiz.subject}
                                </span>
                                <span className="inline-flex items-center px-3 py-1 text-xs font-medium rounded-full bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300">
                                  <AcademicCapIcon className="w-3 h-3 mr-1" />
                                  Year {quiz.year}
                                </span>
                              </div>

                              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                                {quiz.title}
                              </h2>

                              {quiz.description && (
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                                  {quiz.description}
                                </p>
                              )}

                              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-500 dark:text-gray-500">
                                <span className="flex items-center">
                                  <QuestionMarkCircleIcon className="w-4 h-4 mr-1" />
                                  {quiz.numberOfQuestions} Questions
                                </span>
                                <span className="flex items-center">
                                  <ClockIcon className="w-4 h-4 mr-1" />~
                                  {quiz.estimatedTimeMinutes} min
                                </span>
                                {quiz.difficulty && (
                                  <span
                                    className={`flex items-center px-2 py-0.5 rounded-md text-xs font-medium ${getDifficultyColor(
                                      quiz.difficulty
                                    )}`}
                                  >
                                    <ChartBarIcon className="w-3 h-3 mr-1" />
                                    {quiz.difficulty}
                                  </span>
                                )}
                                <span className="text-xs">
                                  Added {formatTimeAgo(quiz.createdAt)}
                                </span>
                              </div>
                            </div>

                            <div className="flex-shrink-0">
                              <button
                                onClick={() => handleStartQuiz(quiz)} // <-- Made active
                                className="flex items-center justify-center px-5 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition font-medium text-sm shadow-sm"
                              >
                                <PlayIcon className="w-5 h-5 mr-1" />
                                Start Quiz
                              </button>
                            </div>
                          </div>

                          {quiz.tags && quiz.tags.length > 0 && (
                            <div className="border-t border-gray-200 dark:border-gray-700 pt-4 mt-4">
                              <div className="flex flex-wrap gap-2">
                                {quiz.tags.map((tag, tagIndex) => (
                                  <span
                                    key={tagIndex}
                                    className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 text-xs rounded-md"
                                  >
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    ))
                  )}
                </motion.div>
              ) : (
                // --- AI Mock Test Tab ---
                <motion.div
                  key="mocks"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <AiMockTestGenerator
                    onTestGenerated={handleStartAiTest}
                    selectedYear={selectedYear} // Pass the selected year
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Quiz Modal */}
      <AnimatePresence>
        {isQuizModalOpen && (
          <QuizViewModal
            isOpen={isQuizModalOpen}
            onClose={() => setIsQuizModalOpen(false)}
            quizTitle={currentQuizTitle}
            questions={currentQuestions}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default QuizzesMockTests;
