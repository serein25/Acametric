-- Complete database setup for AcaMetric
-- Run this in your Supabase SQL Editor

-- Create the tasks table
CREATE TABLE IF NOT EXISTS tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users NOT NULL,
  title TEXT NOT NULL,
  due_date DATE NOT NULL,
  discipline TEXT,
  completed BOOLEAN DEFAULT false,
  priority TEXT DEFAULT 'medium' CHECK (priority IN ('high', 'medium', 'low')),
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- Create policies for data security
CREATE POLICY "Users can view their own tasks" ON tasks
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own tasks" ON tasks
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own tasks" ON tasks
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own tasks" ON tasks
  FOR DELETE USING (auth.uid() = user_id);

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_tasks_completed ON tasks(completed);
CREATE INDEX IF NOT EXISTS idx_tasks_priority ON tasks(priority);
CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON tasks(due_date);

-- Create the analyses table
CREATE TABLE IF NOT EXISTS analyses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users NOT NULL,
  name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  task_count INTEGER DEFAULT 0,
  completed_count INTEGER DEFAULT 0
);

-- Enable Row Level Security for analyses
ALTER TABLE analyses ENABLE ROW LEVEL SECURITY;

-- Create policies for analyses
CREATE POLICY "Users can view their own analyses" ON analyses
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own analyses" ON analyses
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own analyses" ON analyses
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own analyses" ON analyses
  FOR DELETE USING (auth.uid() = user_id);

-- Add indexes for analyses
CREATE INDEX IF NOT EXISTS idx_analyses_user_id ON analyses(user_id);
CREATE INDEX IF NOT EXISTS idx_analyses_created_at ON analyses(created_at);

-- Create the analysis_tasks junction table
CREATE TABLE IF NOT EXISTS analysis_tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  analysis_id UUID REFERENCES analyses(id) ON DELETE CASCADE,
  task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
  UNIQUE(analysis_id, task_id)
);

-- Enable Row Level Security for analysis_tasks
ALTER TABLE analysis_tasks ENABLE ROW LEVEL SECURITY;

-- Create policies for analysis_tasks
CREATE POLICY "Users can view their own analysis_tasks" ON analysis_tasks
  FOR SELECT USING (
    analysis_id IN (SELECT id FROM analyses WHERE user_id = auth.uid())
  );

CREATE POLICY "Users can insert their own analysis_tasks" ON analysis_tasks
  FOR INSERT WITH CHECK (
    analysis_id IN (SELECT id FROM analyses WHERE user_id = auth.uid())
  );

CREATE POLICY "Users can delete their own analysis_tasks" ON analysis_tasks
  FOR DELETE USING (
    analysis_id IN (SELECT id FROM analyses WHERE user_id = auth.uid())
  );

-- Add indexes for analysis_tasks
CREATE INDEX IF NOT EXISTS idx_analysis_tasks_analysis_id ON analysis_tasks(analysis_id);
CREATE INDEX IF NOT EXISTS idx_analysis_tasks_task_id ON analysis_tasks(task_id);
