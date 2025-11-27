import { generateText } from "ai"
import { type NextRequest, NextResponse } from "next/server"

const QUESTION_PROMPTS = {
  friendly:
    "Generate a funny, sweet, non-romantic truth or dare question for a couple to play together. Make it lighthearted and fun.",
  romantic:
    "Generate a romantic, affectionate truth or dare question for a couple. Focus on emotional connection and cute moments.",
  hot: "Generate a flirty, sensual truth or dare question for a couple. Keep it playful and mildly suggestive.",
  very_hot:
    "Generate an intimate, spicy truth or dare question for a couple. Make it bold and exciting for adults in a relationship.",
}

export async function POST(request: NextRequest) {
  try {
    const { intensityLevel, isTruth } = await request.json()

    if (!intensityLevel || isTruth === undefined) {
      return NextResponse.json({ error: "Intensity level and isTruth required" }, { status: 400 })
    }

    const intensity = intensityLevel as keyof typeof QUESTION_PROMPTS
    if (!QUESTION_PROMPTS[intensity]) {
      return NextResponse.json({ error: "Invalid intensity level" }, { status: 400 })
    }

    const typeText = isTruth ? "truth" : "dare"
    const prompt = `${QUESTION_PROMPTS[intensity]} This should be a ${typeText}. Return only the question text, nothing else.`

    const { text: generatedQuestion } = await generateText({
      model: "openai/gpt-4o-mini",
      prompt,
      temperature: 0.9,
    })

    return NextResponse.json({
      question_text: generatedQuestion.trim(),
      is_truth: isTruth,
      intensity_level: intensityLevel,
      is_ai_generated: true,
    })
  } catch (error) {
    console.error("Error generating question:", error)
    return NextResponse.json({ error: "Failed to generate question" }, { status: 500 })
  }
}
