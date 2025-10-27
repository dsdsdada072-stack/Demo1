/*
  # Create profiles table and authentication setup

  1. New Tables
    - `profiles`
      - `id` (uuid, primary key, references auth.users)
      - `name` (text, required)
      - `email` (text, unique, required)
      - `avatar` (text, nullable, URL to avatar image)
      - `bio` (text, nullable)
      - `branch` (text, nullable, e.g., Computer Science, Mechanical)
      - `year` (integer, nullable, current year of study)
      - `hostel` (text, nullable)
      - `interests` (text[], array of interests)
      - `skills` (text[], array of skills)
      - `social_links` (jsonb, social media links)
      - `is_verified` (boolean, default false)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on `profiles` table
    - Add policy for users to read all profiles (for discovery)
    - Add policy for users to read their own profile
    - Add policy for users to update only their own profile
    - Add policy for authenticated users to insert their own profile
*/

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  email text UNIQUE NOT NULL,
  avatar text,
  bio text,
  branch text,
  year integer,
  hostel text,
  interests text[] DEFAULT '{}',
  skills text[] DEFAULT '{}',
  social_links jsonb DEFAULT '{}',
  is_verified boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can delete own profile"
  ON profiles FOR DELETE
  TO authenticated
  USING (auth.uid() = id);

CREATE INDEX IF NOT EXISTS profiles_email_idx ON profiles(email);
CREATE INDEX IF NOT EXISTS profiles_branch_idx ON profiles(branch);
CREATE INDEX IF NOT EXISTS profiles_year_idx ON profiles(year);