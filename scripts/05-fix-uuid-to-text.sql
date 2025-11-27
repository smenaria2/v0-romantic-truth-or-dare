-- Convert UUID columns to TEXT to support guest session IDs
ALTER TABLE games 
  ALTER COLUMN created_by SET DATA TYPE TEXT,
  ALTER COLUMN player1_id SET DATA TYPE TEXT,
  ALTER COLUMN player2_id SET DATA TYPE TEXT;

ALTER TABLE turns 
  ALTER COLUMN player_id SET DATA TYPE TEXT,
  ALTER COLUMN confirmed_by SET DATA TYPE TEXT;

-- Drop and recreate RLS policies to work with guest sessions
DROP POLICY IF EXISTS "Users can view their own games" ON games;
DROP POLICY IF EXISTS "Users can create games" ON games;
DROP POLICY IF EXISTS "Players can update game status" ON games;
DROP POLICY IF EXISTS "Players can view turns in their games" ON turns;
DROP POLICY IF EXISTS "Players can insert turns in their games" ON turns;
DROP POLICY IF EXISTS "Players can update their own turns" ON turns;

-- Recreate RLS policies that work without auth.uid()
CREATE POLICY "Anyone can view public games" ON games
  FOR SELECT USING (true);

CREATE POLICY "Anyone can create games" ON games
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Anyone can update games" ON games
  FOR UPDATE USING (true);

-- For turns, allow access without authentication
CREATE POLICY "Anyone can view turns" ON turns
  FOR SELECT USING (true);

CREATE POLICY "Anyone can insert turns" ON turns
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Anyone can update turns" ON turns
  FOR UPDATE USING (true);
