import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Profile {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
  bio: string | null;
  branch: string | null;
  year: number | null;
  hostel: string | null;
  interests: string[];
  skills: string[];
  social_links: {
    instagram?: string;
    linkedin?: string;
    github?: string;
  };
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface ForumPost {
  id: string;
  user_id: string;
  title: string | null;
  content: string;
  category: string;
  tags: string[];
  upvotes: number;
  created_at: string;
  updated_at: string;
  profiles?: Profile;
}

export interface ForumComment {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  created_at: string;
  profiles?: Profile;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  is_read: boolean;
  created_at: string;
}

export interface Conversation {
  id: string;
  participant_one: string;
  participant_two: string;
  created_at: string;
  updated_at: string;
}

export interface Event {
  id: string;
  club_id: string | null;
  title: string;
  description: string | null;
  location: string | null;
  start_time: string;
  end_time: string | null;
  category: string | null;
  created_by: string;
  created_at: string;
}

export interface Club {
  id: string;
  name: string;
  description: string | null;
  category: string | null;
  logo: string | null;
  created_by: string | null;
  created_at: string;
}

export interface Expense {
  id: string;
  user_id: string;
  title: string;
  amount: number;
  category: string;
  date: string;
  description: string | null;
  created_at: string;
}

export interface Complaint {
  id: string;
  user_id: string;
  title: string;
  description: string;
  category: string;
  status: string;
  priority: string;
  created_at: string;
  updated_at: string;
}

export interface TimetableEntry {
  id: string;
  user_id: string;
  subject: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  location: string | null;
  instructor: string | null;
  created_at: string;
}

export interface Reminder {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  due_date: string;
  is_completed: boolean;
  priority: string;
  created_at: string;
}

export interface Quiz {
  id: string;
  title: string;
  description: string | null;
  subject: string | null;
  difficulty: string;
  questions: any[];
  created_by: string | null;
  created_at: string;
}

export interface SeniorStory {
  id: string;
  author_id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  likes: number;
  created_at: string;
  profiles?: Profile;
}
