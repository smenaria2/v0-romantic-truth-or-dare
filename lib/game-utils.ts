// Generate a unique 6-character game code
export function generateGameCode(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
  let code = ""
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return code
}

// Get random questions based on intensity level
export async function getRandomQuestions(supabase: any, intensityLevel: string, isTruth: boolean, count = 1) {
  const { data, error } = await supabase
    .from("questions")
    .select("*")
    .eq("intensity_level", intensityLevel)
    .eq("is_truth", isTruth)
    .limit(100)

  if (error) throw error

  // Shuffle and return random questions
  const shuffled = data.sort(() => 0.5 - Math.random())
  return shuffled.slice(0, count)
}

// Get random question (truth or dare)
export async function getRandomQuestion(supabase: any, intensityLevel: string) {
  const isTruth = Math.random() > 0.5

  try {
    const questions = await getRandomQuestions(supabase, intensityLevel, isTruth, 1)

    if (questions && questions.length > 0) {
      return {
        ...questions[0],
        isTruth,
      }
    }

    // Fallback to AI generation if no questions in database
    const aiQuestion = await getAIGeneratedQuestion(intensityLevel, isTruth)
    if (aiQuestion) return aiQuestion

    // If AI also fails, return a default question
    return {
      question_text: isTruth
        ? "What's something you've never told me before?"
        : "Do something silly that makes your partner laugh",
      is_truth: isTruth,
      isTruth,
    }
  } catch (error) {
    console.error("Error getting question:", error)
    return {
      question_text: isTruth
        ? "What's something you've never told me before?"
        : "Do something silly that makes your partner laugh",
      is_truth: isTruth,
      isTruth,
    }
  }
}

export async function getAIGeneratedQuestion(intensityLevel: string, isTruth: boolean) {
  try {
    const response = await fetch("/api/questions/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ intensityLevel, isTruth }),
    })

    if (!response.ok) throw new Error("AI generation failed")

    const question = await response.json()
    return {
      ...question,
      isTruth,
    }
  } catch (error) {
    console.error("Error generating AI question:", error)
    return null
  }
}

export function generateGuestSessionId(): string {
  return `guest-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}
