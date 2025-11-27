-- Friendly Truths
INSERT INTO questions (intensity_level, question_text, is_truth) VALUES
('friendly', 'What is your favorite childhood memory with me?', true),
('friendly', 'What is one habit of mine that you find cute?', true),
('friendly', 'What is your favorite thing about our relationship?', true),
('friendly', 'What was your first impression of me?', true),
('friendly', 'What is a goal you want to achieve this year?', true),
('friendly', 'What is your favorite date we have been on?', true),
('friendly', 'What makes you feel most loved by me?', true),
('friendly', 'Describe a perfect day with me', true);

-- Friendly Dares
INSERT INTO questions (intensity_level, question_text, is_truth) VALUES
('friendly', 'Give me a 10-second massage', false),
('friendly', 'Dance with me for 30 seconds', false),
('friendly', 'Cook breakfast for me tomorrow', false),
('friendly', 'Hold my hand and look into my eyes for 1 minute', false),
('friendly', 'Write me a poem about our relationship', false),
('friendly', 'Compliment me in 3 different languages', false);

-- Romantic Truths
INSERT INTO questions (intensity_level, question_text, is_truth) VALUES
('romantic', 'When did you realize you were in love with me?', true),
('romantic', 'What is your favorite thing about my personality?', true),
('romantic', 'What physical feature of mine attracts you the most?', true),
('romantic', 'What is a fantasy you have about us?', true),
('romantic', 'What moment with me made you the happiest?', true),
('romantic', 'How do you see our future together?', true),
('romantic', 'What do you love most about our intimate moments?', true),
('romantic', 'If you could change one thing about our relationship, what would it be?', true);

-- Romantic Dares
INSERT INTO questions (intensity_level, question_text, is_truth) VALUES
('romantic', 'Kiss me passionately for 15 seconds', false),
('romantic', 'Give me a full body massage for 5 minutes', false),
('romantic', 'Whisper something romantic in my ear', false),
('romantic', 'Draw a heart on my skin with your finger', false),
('romantic', 'Shower with me', false),
('romantic', 'Slow dance with me for 2 songs', false);

-- Hot Truths
INSERT INTO questions (intensity_level, question_text, is_truth) VALUES
('hot', 'What is something about me that turns you on?', true),
('hot', 'What is your favorite part of my body?', true),
('hot', 'How would you describe our last intimate moment?', true),
('hot', 'What is something you have always wanted to try with me?', true),
('hot', 'How often do you think about me in an intimate way?', true),
('hot', 'What is the most intimate thing we have ever done together?', true),
('hot', 'What position is your favorite?', true),
('hot', 'Have you ever fantasized about me?', true);

-- Hot Dares
INSERT INTO questions (intensity_level, question_text, is_truth) VALUES
('hot', 'Send me a suggestive photo (clothed)', false),
('hot', 'Kiss me while removing one piece of clothing', false),
('hot', 'Give me an intimate massage with no boundaries', false),
('hot', 'Whisper 3 things you want to do with me in my ear', false),
('hot', 'Take a sensual selfie with me', false),
('hot', 'Let me remove your shirt and kiss your chest', false);

-- Very Hot Truths
INSERT INTO questions (intensity_level, question_text, is_truth) VALUES
('very_hot', 'What is your most intimate fantasy with me?', true),
('very_hot', 'Describe in detail what you find most attractive about me sexually', true),
('very_hot', 'What is something sexually you have never told anyone but me?', true),
('very_hot', 'How would you rate our intimate connection on a scale of 1-10?', true),
('very_hot', 'What is one taboo thing that interests you?', true),
('very_hot', 'How do you want me to pleasure you?', true),
('very_hot', 'What is the kinkiest thing you have done?', true);

-- Very Hot Dares
INSERT INTO questions (intensity_level, question_text, is_truth) VALUES
('very_hot', 'Take a photo of yourself in a suggestive pose', false),
('very_hot', 'Remove your shirt and take a selfie with me', false),
('very_hot', 'Kiss me passionately while we remove each other''s clothes', false),
('very_hot', 'Let me kiss you anywhere I want for 1 minute', false),
('very_hot', 'Take a video of you doing something seductive', false),
('very_hot', 'Remove an item of clothing', false);
