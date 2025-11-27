-- Drop existing RLS policies that require auth.uid()
DROP POLICY IF EXISTS "Users can create games" ON games;
DROP POLICY IF EXISTS "Users can view their own games" ON games;
DROP POLICY IF EXISTS "Players can update game status" ON games;

DROP POLICY IF EXISTS "Players can view turns in their games" ON turns;
DROP POLICY IF EXISTS "Players can update their own turns" ON turns;
DROP POLICY IF EXISTS "Players can insert turns in their games" ON turns;

-- Alter games table columns from UUID to TEXT for guest support
ALTER TABLE games
  ALTER COLUMN created_by SET DATA TYPE text USING created_by::text,
  ALTER COLUMN player1_id SET DATA TYPE text USING player1_id::text,
  ALTER COLUMN player2_id SET DATA TYPE text USING COALESCE(player2_id::text, NULL);

-- Alter turns table columns from UUID to TEXT
ALTER TABLE turns
  ALTER COLUMN player_id SET DATA TYPE text USING player_id::text,
  ALTER COLUMN confirmed_by SET DATA TYPE text USING COALESCE(confirmed_by::text, NULL),
  ALTER COLUMN game_id SET DATA TYPE text USING game_id::text;

-- Create new RLS policies for guest-based access
ALTER TABLE games ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can create games" ON games FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can view games by code" ON games FOR SELECT USING (true);
CREATE POLICY "Anyone can update game status" ON games FOR UPDATE USING (true);

-- Create new RLS policies for turns with guest support
ALTER TABLE turns ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can insert turns" ON turns FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can view turns" ON turns FOR SELECT USING (true);
CREATE POLICY "Anyone can update turns" ON turns FOR UPDATE USING (true);
