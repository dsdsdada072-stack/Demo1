/*
  # Create quizzes and senior stories system

  1. New Tables
    - `quizzes`
      - `id` (uuid, primary key)
      - `title` (text, required)
      - `description` (text)
      - `subject` (text)
      - `difficulty` (text)
      - `questions` (jsonb, array of questions)
      - `created_by` (uuid, references profiles)
      - `created_at` (timestamptz)
    
    - `quiz_attempts`
      - `id` (uuid, primary key)
      - `quiz_id` (uuid, references quizzes)
      - `user_id` (uuid, references profiles)
      - `score` (integer)
      - `answers` (jsonb)
      - `completed_at` (timestamptz)
    
    - `senior_stories`
      - `id` (uuid, primary key)
      - `author_id` (uuid, references profiles)
      - `title` (text, required)
      - `content` (text, required)
      - `category` (text, e.g., Academic, Career, Life)
      - `tags` (text[])
      - `likes` (integer, default 0)
      - `created_at` (timestamptz)
    
    - `story_likes`
      - `id` (uuid, primary key)
      - `story_id` (uuid, references senior_stories)
      - `user_id` (uuid, references profiles)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - All authenticated users can view quizzes and stories
    - Users can track their own quiz attempts
    - Users can like stories
*/

CREATE TABLE IF NOT EXISTS quizzes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  subject text,
  difficulty text DEFAULT 'medium',
  questions jsonb DEFAULT '[]',
  created_by uuid REFERENCES profiles(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS quiz_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id uuid REFERENCES quizzes(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  score integer NOT NULL,
  answers jsonb DEFAULT '{}',
  completed_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS senior_stories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  content text NOT NULL,
  category text DEFAULT 'General',
  tags text[] DEFAULT '{}',
  likes integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS story_likes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  story_id uuid REFERENCES senior_stories(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(story_id, user_id)
);

ALTER TABLE quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE senior_stories ENABLE ROW LEVEL SECURITY;
ALTER TABLE story_likes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view quizzes"
  ON quizzes FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create quizzes"
  ON quizzes FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can view their own quiz attempts"
  ON quiz_attempts FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create quiz attempts"
  ON quiz_attempts FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Anyone can view stories"
  ON senior_stories FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create stories"
  ON senior_stories FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Users can update their own stories"
  ON senior_stories FOR UPDATE
  TO authenticated
  USING (auth.uid() = author_id)
  WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Anyone can view story likes"
  ON story_likes FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can like stories"
  ON story_likes FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can unlike stories"
  ON story_likes FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS quizzes_subject_idx ON quizzes(subject);
CREATE INDEX IF NOT EXISTS quiz_attempts_user_id_idx ON quiz_attempts(user_id);
CREATE INDEX IF NOT EXISTS quiz_attempts_quiz_id_idx ON quiz_attempts(quiz_id);
CREATE INDEX IF NOT EXISTS senior_stories_author_id_idx ON senior_stories(author_id);
CREATE INDEX IF NOT EXISTS senior_stories_category_idx ON senior_stories(category);
CREATE INDEX IF NOT EXISTS story_likes_story_id_idx ON story_likes(story_id);