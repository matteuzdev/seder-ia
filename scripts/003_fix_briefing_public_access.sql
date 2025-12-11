-- Fix RLS policies for public briefing access
-- Drop existing policies first
DROP POLICY IF EXISTS "Users can manage templates" ON briefing_templates;
DROP POLICY IF EXISTS "Anyone can view active templates" ON briefing_templates;

-- Create new policies
-- Authenticated users can do everything
CREATE POLICY "Authenticated users can manage templates" ON briefing_templates 
  FOR ALL USING (auth.uid() IS NOT NULL);

-- Anyone (including anonymous) can view active templates
CREATE POLICY "Public can view active templates" ON briefing_templates 
  FOR SELECT USING (is_active = true);

-- Fix briefing_responses policies
DROP POLICY IF EXISTS "Users can view responses" ON briefing_responses;
DROP POLICY IF EXISTS "Anyone can insert responses" ON briefing_responses;
DROP POLICY IF EXISTS "Users can update responses" ON briefing_responses;

-- Authenticated users can view and manage responses
CREATE POLICY "Authenticated users can manage responses" ON briefing_responses 
  FOR ALL USING (auth.uid() IS NOT NULL);

-- Anyone can insert a response (public form submission)
CREATE POLICY "Public can submit responses" ON briefing_responses 
  FOR INSERT WITH CHECK (true);
