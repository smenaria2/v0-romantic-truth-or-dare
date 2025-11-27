"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase-client"
import { getRandomQuestion } from "@/lib/game-utils"
import { Card } from "@/components/ui/card"
import QuestionDisplay from "@/components/question-display"
import ResponseForm from "@/components/response-form"

interface GamePlayProps {
  game: any
  onGameUpdate: () => void
}

export default function GamePlay({ game, onGameUpdate }: GamePlayProps) {
  const [currentQuestion, setCurrentQuestion] = useState<any>(null)
  const [response, setResponse] = useState("")
  const [photo, setPhoto] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [waitingForPartner, setWaitingForPartner] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    loadQuestion()
  }, [game])

  const loadQuestion = async () => {
    try {
      const question = await getRandomQuestion(supabase, game.intensity_level)
      setCurrentQuestion(question)
      setResponse("")
      setPhoto(null)
      setWaitingForPartner(false)
    } catch (error) {
      console.error("Error loading question:", error)
    }
  }

  const handleSubmitResponse = async () => {
    if (!response.trim() && !photo) {
      alert("Please provide a response")
      return
    }

    setLoading(true)
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      // Save turn with response
      const { error } = await supabase.from("turns").insert({
        game_id: game.id,
        turn_number: 1, // This should be tracked properly
        player_id: user?.id,
        is_truth: currentQuestion.is_truth,
        question_text: currentQuestion.question_text,
        response_text: response,
        photo_url: photo,
        status: "answered",
      })

      if (error) throw error

      setWaitingForPartner(true)
    } catch (error) {
      console.error("Error submitting response:", error)
      alert("Failed to submit response")
    } finally {
      setLoading(false)
    }
  }

  if (!currentQuestion) {
    return <div>Loading question...</div>
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-white dark:from-slate-950 dark:via-slate-900 dark:to-slate-800 p-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <Card className="p-6">
          <QuestionDisplay question={currentQuestion} />
        </Card>

        {!waitingForPartner ? (
          <ResponseForm
            question={currentQuestion}
            response={response}
            onResponseChange={setResponse}
            photo={photo}
            onPhotoChange={setPhoto}
            onSubmit={handleSubmitResponse}
            loading={loading}
          />
        ) : (
          <Card className="p-8 text-center space-y-4">
            <h3 className="text-xl font-semibold">Waiting for Partner</h3>
            <p className="text-gray-600 dark:text-gray-400">They are reviewing your response...</p>
            <div className="animate-pulse">
              <div className="h-2 bg-pink-600 rounded-full w-12 mx-auto"></div>
            </div>
          </Card>
        )}
      </div>
    </main>
  )
}
