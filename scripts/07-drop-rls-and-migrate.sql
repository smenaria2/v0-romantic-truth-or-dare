-- Drop all RLS policies before altering column types
-- This must be done first to allow column type changes

-- Drop policies for games table
DROP POLICY IF EXISTS "Users can view their own games" ON games;
DROP POLICY IF EXISTS "Users can create games" ON games;
DROP POLICY IF EXISTS "Players can update game status" ON games;

-- Drop policies for turns table
DROP POLICY IF EXISTS "Players can view turns in their games" ON turns;
DROP POLICY IF EXISTS "Players can insert turns in their games" ON turns;
DROP POLICY IF EXISTS "Players can update their own turns" ON turns;

-- Drop policies for profiles table
DROP POLICY IF EXISTS "Users can view all profiles" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;

-- Drop policies for questions table
DROP POLICY IF EXISTS "Everyone can read questions" ON questions;

-- Now alter the column types from UUID to TEXT
-- This allows us to use string-based guest session IDs instead of UUIDs

-- Alter games table columns
ALTER TABLE games ALTER COLUMN created_by SET DATA TYPE TEXT;
ALTER TABLE games ALTER COLUMN player1_id SET DATA TYPE TEXT;
ALTER TABLE games ALTER COLUMN player2_id SET DATA TYPE TEXT;

-- Alter turns table columns
ALTER TABLE turns ALTER COLUMN game_id SET DATA TYPE TEXT;
ALTER TABLE turns ALTER COLUMN player_id SET DATA TYPE TEXT;
ALTER TABLE turns ALTER COLUMN confirmed_by SET DATA TYPE TEXT;

-- Update foreign key constraint for game_id
-- We need to drop and recreate it because the type changed
ALTER TABLE turns DROP CONSTRAINT turns_game_id_fkey;
ALTER TABLE turns ADD CONSTRAINT turns_game_id_fkey FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE;

-- Recreate all RLS policies as simplified guest-friendly versions
-- These policies disable RLS effectively for guest games

-- RLS Policies for games (allow all for guest access)
ALTER TABLE games DISABLE ROW LEVEL SECURITY;
ALTER TABLE games ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enable read for all" ON games
  FOR SELECT USING (true);

CREATE POLICY "Enable insert for all" ON games
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Enable update for all" ON games
  FOR UPDATE USING (true);

CREATE POLICY "Enable delete for all" ON games
  FOR DELETE USING (true);

-- RLS Policies for turns (allow all for guest access)
ALTER TABLE turns DISABLE ROW LEVEL SECURITY;
ALTER TABLE turns ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enable read for all" ON turns
  FOR SELECT USING (true);

CREATE POLICY "Enable insert for all" ON turns
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Enable update for all" ON turns
  FOR UPDATE USING (true);

CREATE POLICY "Enable delete for all" ON turns
  FOR DELETE USING (true);

-- RLS Policies for questions (allow all for guest access)
ALTER TABLE questions DISABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enable read for all" ON questions
  FOR SELECT USING (true);

-- Keep profiles RLS as is (optional for future auth)
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enable read for all" ON profiles
  FOR SELECT USING (true);

CREATE POLICY "Enable insert for all" ON profiles
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Enable update for all" ON profiles
  FOR UPDATE USING (true);
