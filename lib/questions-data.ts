export interface Question {
  id: string
  question_text: string
  is_truth: boolean
  intensity_level: "friendly" | "romantic" | "hot" | "very_hot"
}

export const QUESTIONS: Question[] = [
  // FRIENDLY - Truths
  {
    id: "f1",
    question_text: "What's your favorite memory of us together?",
    is_truth: true,
    intensity_level: "friendly",
  },
  { id: "f2", question_text: "What made you first notice me?", is_truth: true, intensity_level: "friendly" },
  { id: "f3", question_text: "What's the funniest thing I've ever done?", is_truth: true, intensity_level: "friendly" },
  { id: "f4", question_text: "What song reminds you of me?", is_truth: true, intensity_level: "friendly" },
  {
    id: "f5",
    question_text: "What's something you've always wanted to tell me?",
    is_truth: true,
    intensity_level: "friendly",
  },
  {
    id: "f6",
    question_text: "What's your favorite thing about our relationship?",
    is_truth: true,
    intensity_level: "friendly",
  },
  {
    id: "f7",
    question_text: "What's the most romantic thing you've ever done for someone?",
    is_truth: true,
    intensity_level: "friendly",
  },
  { id: "f8", question_text: "What's your love language?", is_truth: true, intensity_level: "friendly" },
  // FRIENDLY - Dares
  {
    id: "f9",
    question_text: "Give me a 30-second compliment without stopping!",
    is_truth: false,
    intensity_level: "friendly",
  },
  { id: "f10", question_text: "Do your best impression of me!", is_truth: false, intensity_level: "friendly" },
  { id: "f11", question_text: "Send me the last photo you took of me!", is_truth: false, intensity_level: "friendly" },
  { id: "f12", question_text: "Write me a short poem about us!", is_truth: false, intensity_level: "friendly" },
  { id: "f13", question_text: "Tell me three things you love about me!", is_truth: false, intensity_level: "friendly" },
  { id: "f14", question_text: "Do a silly dance and send me a video!", is_truth: false, intensity_level: "friendly" },

  // ROMANTIC - Truths
  {
    id: "r1",
    question_text: "When did you know you were falling for me?",
    is_truth: true,
    intensity_level: "romantic",
  },
  { id: "r2", question_text: "What's your dream date with me?", is_truth: true, intensity_level: "romantic" },
  {
    id: "r3",
    question_text: "What do you find most attractive about me?",
    is_truth: true,
    intensity_level: "romantic",
  },
  {
    id: "r4",
    question_text: "What's a fantasy vacation you'd love to take with me?",
    is_truth: true,
    intensity_level: "romantic",
  },
  {
    id: "r5",
    question_text: "What's the most romantic thing I've ever done for you?",
    is_truth: true,
    intensity_level: "romantic",
  },
  { id: "r6", question_text: "Where do you see us in 5 years?", is_truth: true, intensity_level: "romantic" },
  {
    id: "r7",
    question_text: "What's your favorite physical feature of mine?",
    is_truth: true,
    intensity_level: "romantic",
  },
  {
    id: "r8",
    question_text: "What makes your heart race when you're with me?",
    is_truth: true,
    intensity_level: "romantic",
  },
  // ROMANTIC - Dares
  {
    id: "r9",
    question_text: "Send me a voice message saying something sweet!",
    is_truth: false,
    intensity_level: "romantic",
  },
  { id: "r10", question_text: "Blow me a kiss and take a selfie!", is_truth: false, intensity_level: "romantic" },
  {
    id: "r11",
    question_text: "Write 'I love you' on your hand and send a photo!",
    is_truth: false,
    intensity_level: "romantic",
  },
  { id: "r12", question_text: "Record yourself saying why you love me!", is_truth: false, intensity_level: "romantic" },
  { id: "r13", question_text: "Send me a cute selfie right now!", is_truth: false, intensity_level: "romantic" },
  {
    id: "r14",
    question_text: "Plan our next date and tell me all about it!",
    is_truth: false,
    intensity_level: "romantic",
  },

  // HOT - Truths
  { id: "h1", question_text: "What's your favorite thing about kissing me?", is_truth: true, intensity_level: "hot" },
  {
    id: "h2",
    question_text: "What outfit of mine do you find most attractive?",
    is_truth: true,
    intensity_level: "hot",
  },
  { id: "h3", question_text: "What's a romantic fantasy you have about us?", is_truth: true, intensity_level: "hot" },
  { id: "h4", question_text: "Where's your favorite place to be kissed?", is_truth: true, intensity_level: "hot" },
  {
    id: "h5",
    question_text: "What's the most attractive thing I do without realizing it?",
    is_truth: true,
    intensity_level: "hot",
  },
  {
    id: "h6",
    question_text: "What moment between us made you feel most desired?",
    is_truth: true,
    intensity_level: "hot",
  },
  { id: "h7", question_text: "What's a secret desire you haven't told me?", is_truth: true, intensity_level: "hot" },
  { id: "h8", question_text: "What do you think about when you miss me?", is_truth: true, intensity_level: "hot" },
  // HOT - Dares
  { id: "h9", question_text: "Send me a flirty selfie!", is_truth: false, intensity_level: "hot" },
  {
    id: "h10",
    question_text: "Describe in detail what you'd do if I was there right now!",
    is_truth: false,
    intensity_level: "hot",
  },
  { id: "h11", question_text: "Send me a picture of you biting your lip!", is_truth: false, intensity_level: "hot" },
  {
    id: "h12",
    question_text: "Tell me your most flirtatious thought about me!",
    is_truth: false,
    intensity_level: "hot",
  },
  { id: "h13", question_text: "Send a photo showing off your best feature!", is_truth: false, intensity_level: "hot" },
  {
    id: "h14",
    question_text: "Record yourself whispering something sweet to me!",
    is_truth: false,
    intensity_level: "hot",
  },

  // VERY HOT - Truths
  { id: "v1", question_text: "What's your wildest fantasy involving me?", is_truth: true, intensity_level: "very_hot" },
  {
    id: "v2",
    question_text: "What's the most intimate moment you want to recreate?",
    is_truth: true,
    intensity_level: "very_hot",
  },
  {
    id: "v3",
    question_text: "What do you want me to do to you right now?",
    is_truth: true,
    intensity_level: "very_hot",
  },
  {
    id: "v4",
    question_text: "What's your deepest desire that you've never told anyone?",
    is_truth: true,
    intensity_level: "very_hot",
  },
  {
    id: "v5",
    question_text: "What part of me do you dream about touching?",
    is_truth: true,
    intensity_level: "very_hot",
  },
  {
    id: "v6",
    question_text: "What's the most passionate moment we've shared?",
    is_truth: true,
    intensity_level: "very_hot",
  },
  {
    id: "v7",
    question_text: "What would you do if I was lying next to you right now?",
    is_truth: true,
    intensity_level: "very_hot",
  },
  {
    id: "v8",
    question_text: "What's something new you want to try with me?",
    is_truth: true,
    intensity_level: "very_hot",
  },
  // VERY HOT - Dares
  { id: "v9", question_text: "Send me your most seductive selfie!", is_truth: false, intensity_level: "very_hot" },
  {
    id: "v10",
    question_text: "Describe what you're going to do to me next time we meet!",
    is_truth: false,
    intensity_level: "very_hot",
  },
  {
    id: "v11",
    question_text: "Send me a photo that will drive me crazy!",
    is_truth: false,
    intensity_level: "very_hot",
  },
  {
    id: "v12",
    question_text: "Tell me exactly what you want me to wear for you!",
    is_truth: false,
    intensity_level: "very_hot",
  },
  {
    id: "v13",
    question_text: "Record yourself saying something that will make me blush!",
    is_truth: false,
    intensity_level: "very_hot",
  },
  {
    id: "v14",
    question_text: "Send me a photo that shows how much you want me!",
    is_truth: false,
    intensity_level: "very_hot",
  },
]

export function getQuestionsByIntensity(intensity: string): Question[] {
  const levels: string[] = []

  // Include lower intensity levels as well
  if (intensity === "friendly") levels.push("friendly")
  if (intensity === "romantic") levels.push("friendly", "romantic")
  if (intensity === "hot") levels.push("friendly", "romantic", "hot")
  if (intensity === "very_hot") levels.push("friendly", "romantic", "hot", "very_hot")

  return QUESTIONS.filter((q) => levels.includes(q.intensity_level))
}

export function getRandomQuestion(intensity: string): Question {
  const questions = getQuestionsByIntensity(intensity)
  return questions[Math.floor(Math.random() * questions.length)]
}
