-- Update games table to allow guest session IDs (TEXT type instead of UUID)
-- This migration allows both UUID and string-based guest session IDs

ALTER TABLE games 
  ALTER COLUMN created_by TYPE TEXT,
  ALTER COLUMN player1_id TYPE TEXT,
  ALTER COLUMN player2_id TYPE TEXT;

-- Update turns table player_id to TEXT
ALTER TABLE turns 
  ALTER COLUMN player_id TYPE TEXT,
  ALTER COLUMN confirmed_by TYPE TEXT;

-- Drop old RLS policies that depend on auth.uid() for games
DROP POLICY IF EXISTS "Users can view their own games" ON games;
DROP POLICY IF EXISTS "Users can create games" ON games;
DROP POLICY IF EXISTS "Players can update game status" ON games;

-- Drop old RLS policies for turns
DROP POLICY IF EXISTS "Players can view turns in their games" ON turns;
DROP POLICY IF EXISTS "Players can insert turns in their games" ON turns;
DROP POLICY IF EXISTS "Players can update their own turns" ON turns;

-- Create new RLS policies that allow guest access
-- For games table - allow anyone to view games (will control access via game code)
CREATE POLICY "Public game access" ON games
  FOR SELECT USING (true);

CREATE POLICY "Anyone can create games" ON games
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Game players can update" ON games
  FOR UPDATE USING (true);

-- For turns table - allow anyone to view/update turns
CREATE POLICY "Public turn access" ON turns
  FOR SELECT USING (true);

CREATE POLICY "Public turn insert" ON turns
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Public turn update" ON turns
  FOR UPDATE USING (true);
