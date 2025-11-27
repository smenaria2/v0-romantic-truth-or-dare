-- Create games table for multiplayer sessions
CREATE TABLE games (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  game_code VARCHAR(6) UNIQUE NOT NULL,
  created_by UUID NOT NULL,
  player1_id UUID NOT NULL,
  player2_id UUID,
  intensity_level VARCHAR(20) NOT NULL CHECK (intensity_level IN ('friendly', 'romantic', 'hot', 'very_hot')),
  current_turn VARCHAR(1) NOT NULL CHECK (current_turn IN ('1', '2')),
  game_status VARCHAR(20) NOT NULL DEFAULT 'waiting' CHECK (game_status IN ('waiting', 'active', 'paused', 'completed')),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create turns table to track each turn's question/dare
CREATE TABLE turns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id UUID NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  turn_number INT NOT NULL,
  player_id UUID NOT NULL,
  is_truth BOOLEAN NOT NULL,
  question_text TEXT NOT NULL,
  is_custom BOOLEAN DEFAULT FALSE,
  response_text TEXT,
  photo_url TEXT,
  confirmed_by UUID,
  confirmed_at TIMESTAMP,
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'answered', 'confirmed', 'skipped')),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create profiles table
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create questions table with different difficulty levels
CREATE TABLE questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  intensity_level VARCHAR(20) NOT NULL CHECK (intensity_level IN ('friendly', 'romantic', 'hot', 'very_hot')),
  question_text TEXT NOT NULL,
  is_truth BOOLEAN NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_games_game_code ON games(game_code);
CREATE INDEX idx_games_player1_id ON games(player1_id);
CREATE INDEX idx_games_player2_id ON games(player2_id);
CREATE INDEX idx_turns_game_id ON turns(game_id);
CREATE INDEX idx_turns_player_id ON turns(player_id);
CREATE INDEX idx_questions_intensity ON questions(intensity_level);

-- Enable RLS (Row Level Security)
ALTER TABLE games ENABLE ROW LEVEL SECURITY;
ALTER TABLE turns ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for games
CREATE POLICY "Users can view their own games" ON games
  FOR SELECT USING (auth.uid() = player1_id OR auth.uid() = player2_id OR auth.uid() = created_by);

CREATE POLICY "Users can create games" ON games
  FOR INSERT WITH CHECK (auth.uid() = player1_id);

CREATE POLICY "Players can update game status" ON games
  FOR UPDATE USING (auth.uid() = player1_id OR auth.uid() = player2_id);

-- RLS Policies for turns
CREATE POLICY "Players can view turns in their games" ON turns
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM games WHERE games.id = turns.game_id AND (games.player1_id = auth.uid() OR games.player2_id = auth.uid()))
  );

CREATE POLICY "Players can insert turns in their games" ON turns
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM games WHERE games.id = turns.game_id AND (games.player1_id = auth.uid() OR games.player2_id = auth.uid()))
  );

CREATE POLICY "Players can update their own turns" ON turns
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM games WHERE games.id = turns.game_id AND (games.player1_id = auth.uid() OR games.player2_id = auth.uid()))
  );

-- RLS Policies for profiles
CREATE POLICY "Users can view all profiles" ON profiles
  FOR SELECT USING (true);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- RLS Policies for questions (everyone can read)
CREATE POLICY "Everyone can read questions" ON questions
  FOR SELECT USING (true);
