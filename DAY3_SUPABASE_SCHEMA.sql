-- 🔥 DEVINSIGHT AI (DAY 3 SCHEMA) 🔥
-- Paste this entire file into your Supabase SQL Editor and click RUN.

-- 1️⃣ Table: code_submissions
-- This stores the user's code every time they click "RUN CODE"
CREATE TABLE public.code_submissions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users NOT NULL,
  code TEXT NOT NULL,
  language TEXT NOT NULL,
  status TEXT NOT NULL, -- e.g., 'success', 'syntax_error', 'runtime_error'
  execution_output TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Enable RLS (Row Level Security)
ALTER TABLE public.code_submissions ENABLE ROW LEVEL SECURITY;

-- Allow users to view their own code runs
CREATE POLICY "Users can view own submissions" ON public.code_submissions
  FOR SELECT USING (auth.uid() = user_id);

-- Allow any authenticated or API insert (we'll relax insert strictly for testing)
CREATE POLICY "Allow server API inserts" ON public.code_submissions
  FOR INSERT WITH CHECK (true);


-- 2️⃣ Table: agent_analysis
-- This will store the data from our 5 AI Agents (Behavior, Quality, ML, RAG)
CREATE TABLE public.agent_analysis (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  submission_id UUID REFERENCES public.code_submissions NOT NULL,
  behavior_score INT,
  quality_score INT,
  predicted_skill TEXT,
  rag_feedback TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE public.agent_analysis ENABLE ROW LEVEL SECURITY;

-- Allow users to view analysis only for their own code
CREATE POLICY "Users can view own agent analysis" ON public.agent_analysis
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.code_submissions
      WHERE id = agent_analysis.submission_id
      AND user_id = auth.uid()
    )
  );

CREATE POLICY "Allow server API inserts analysis" ON public.agent_analysis
  FOR INSERT WITH CHECK (true);

