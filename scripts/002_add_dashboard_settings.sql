-- Dashboard Settings table for user goals and configurations
CREATE TABLE IF NOT EXISTS dashboard_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  monthly_revenue_goal DECIMAL(12,2) DEFAULT 15000,
  current_revenue DECIMAL(12,2) DEFAULT 0,
  daily_focus_goal INTEGER DEFAULT 8, -- hours
  daily_pomodoro_goal INTEGER DEFAULT 8,
  work_duration INTEGER DEFAULT 25, -- minutes
  short_break_duration INTEGER DEFAULT 5,
  long_break_duration INTEGER DEFAULT 15,
  currency TEXT DEFAULT 'BRL',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE dashboard_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own settings" ON dashboard_settings FOR ALL USING (auth.uid() = user_id);

-- Revenue Entries table for tracking income
CREATE TABLE IF NOT EXISTS revenue_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  source TEXT, -- 'project', 'opportunity', 'other'
  source_id UUID, -- references project or opportunity
  date TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE revenue_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage revenue entries" ON revenue_entries FOR ALL USING (auth.uid() = user_id);
