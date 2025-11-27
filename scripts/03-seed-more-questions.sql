-- Additional Friendly Truths
INSERT INTO questions (intensity_level, question_text, is_truth) VALUES
('friendly', 'What is something I do that always makes you laugh?', true),
('friendly', 'What was your favorite gift I ever gave you?', true),
('friendly', 'What is a quality of mine you admire the most?', true),
('friendly', 'How do you feel right now?', true);

-- Additional Romantic Dares
INSERT INTO questions (intensity_level, question_text, is_truth) VALUES
('romantic', 'Hug me for 30 seconds without talking', false),
('romantic', 'Send me a flirty text message right now', false),
('romantic', 'Tell me 3 things you love about me', false),
('romantic', 'Take a selfie with me and tell me why you love me', false);

-- Additional Hot Truths
INSERT INTO questions (intensity_level, question_text, is_truth) VALUES
('hot', 'What was the last thing that turned you on?', true),
('hot', 'Do you find me sexy right now?', true),
('hot', 'What is your favorite intimate moment with me?', true),
('hot', 'How would you rate my kissing skills?', true);

-- Additional Hot Dares
INSERT INTO questions (intensity_level, question_text, is_truth) VALUES
('hot', 'Kiss my neck for 10 seconds', false),
('hot', 'Whisper something seductive in my ear', false),
('hot', 'Send me a flirty selfie', false),
('hot', 'Remove one article of clothing and take a selfie', false);

-- Additional Very Hot Truths
INSERT INTO questions (intensity_level, question_text, is_truth) VALUES
('very_hot', 'What is the most intimate thing on your mind right now?', true),
('very_hot', 'Have you ever thought about me in a specific fantasy?', true),
('very_hot', 'What turns you on the most about me?', true);

-- Additional Very Hot Dares
INSERT INTO questions (intensity_level, question_text, is_truth) VALUES
('very_hot', 'Describe what you want to do to me right now', false),
('very_hot', 'Send me a video of something seductive', false),
('very_hot', 'Let me undress you', false);
