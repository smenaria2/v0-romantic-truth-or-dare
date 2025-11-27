"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase-client"
import { getRandomQuestion } from "@/lib/game-utils"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import QuestionDisplay from "@/components/question-display"
import ResponseForm from "@/components/response-form"
import ResponseReview from "@/components/response-review"
import CustomQuestionModal from "@/components/custom-question-modal"
import { Sparkles, MessageCircle } from "lucide-react"

interface GamePlayEnhancedProps {
  game: any
  onGameUpdate: () => void
}

export default function GamePlayEnhanced({ game, onGameUpdate }: GamePlayEnhancedProps) {
  const [currentTurn, setCurrentTurn] = useState<any>(null)
  const [currentQuestion, setCurrentQuestion] = useState<any>(null)
  const [response, setResponse] = useState("")
  const [photo, setPhoto] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [gameMode, setGameMode] = useState<"answer" | "review">("answer")
  const [showCustomModal, setShowCustomModal] = useState(false)
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [isMyTurn, setIsMyTurn] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    getCurrentUser()
    loadTurn()
    const interval = setInterval(loadTurn, 3000)
    return () => clearInterval(interval)
  }, [game])

  const getCurrentUser = async () => {
    const playerId = localStorage.getItem(`game-${game.id}-player`) || `guest-${Date.now()}`
    localStorage.setItem(`game-${game.id}-player`, playerId)

    // Determine if it's current player's turn
    const isPlayer1 = playerId === game.player1_id
    const isCurrentPlayerTurn = (game.current_turn === "1" && isPlayer1) || (game.current_turn === "2" && !isPlayer1)
    setIsMyTurn(isCurrentPlayerTurn)
    setCurrentUser({ id: playerId })
  }

  const loadTurn = async () => {
    try {
      const response = await fetch(`/api/turns?gameId=${game.id}`)
      const turns = await response.json()

      if (turns.length > 0) {
        const lastTurn = turns[0]
        if (lastTurn.status === "answered" && lastTurn.player_id !== currentUser?.id) {
          setCurrentTurn(lastTurn)
          setGameMode("review")
        } else if (lastTurn.status === "confirmed" && lastTurn.player_id === currentUser?.id) {
          // Load new question for this player
          await loadNewQuestion()
        }
      }

      if (!currentQuestion && gameMode === "answer") {
        await loadNewQuestion()
      }
    } catch (error) {
      console.error("Error loading turn:", error)
    }
  }

  const loadNewQuestion = async () => {
    try {
      const question = await getRandomQuestion(supabase, game.intensity_level)
      setCurrentQuestion(question)
      setResponse("")
      setPhoto(null)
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
      let photoUrl = null

      if (photo) {
        const formData = new FormData()
        formData.append("file", photo)
        const uploadResponse = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        })
        const uploadData = await uploadResponse.json()
        photoUrl = uploadData.url
      }

      await fetch("/api/turns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gameId: game.id,
          turnNumber: 1,
          isTruth: currentQuestion.is_truth,
          questionText: currentQuestion.question_text,
          responseText: response,
          photoUrl,
          isCustom: false,
        }),
      })

      setGameMode("review")
      await loadTurn()
    } catch (error) {
      console.error("Error submitting response:", error)
      alert("Failed to submit response")
    } finally {
      setLoading(false)
    }
  }

  const handleConfirmResponse = async () => {
    if (!currentTurn) return

    setLoading(true)
    try {
      await fetch("/api/turns/confirm", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          turnId: currentTurn.id,
          gameId: game.id,
        }),
      })

      await loadNewQuestion()
      setGameMode("answer")
      await loadTurn()
    } catch (error) {
      console.error("Error confirming response:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleRejectResponse = async () => {
    if (!currentTurn) return

    setLoading(true)
    try {
      await supabase.from("turns").update({ status: "skipped" }).eq("id", currentTurn.id)

      setGameMode("answer")
      await loadTurn()
    } catch (error) {
      console.error("Error rejecting response:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleCustomQuestion = async (question: string, isTruth: boolean) => {
    setLoading(true)
    try {
      await fetch("/api/questions/custom", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gameId: game.id,
          questionText: question,
          isTruth,
        }),
      })

      setCurrentQuestion({
        question_text: question,
        is_truth: isTruth,
      })
    } catch (error) {
      console.error("Error creating custom question:", error)
    } finally {
      setLoading(false)
    }
  }

  if (!currentQuestion && gameMode === "answer") {
    return (
      <main className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-white dark:from-slate-950 dark:via-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin inline-block">
            <div className="h-12 w-12 border-4 border-pink-600 border-t-transparent rounded-full"></div>
          </div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading question...</p>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-white dark:from-slate-950 dark:via-slate-900 dark:to-slate-800 p-4 pb-8">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Game Header */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Game Code: {game.game_code}</p>
            <p className="text-xs text-gray-500 dark:text-gray-500">
              Intensity: <span className="capitalize">{game.intensity_level}</span>
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm font-semibold text-pink-600">{isMyTurn ? "Your Turn" : "Partner's Turn"}</p>
          </div>
        </div>

        {gameMode === "answer" && currentQuestion && (
          <>
            <Card className="p-6">
              <QuestionDisplay question={currentQuestion} />
            </Card>

            <ResponseForm
              question={currentQuestion}
              response={response}
              onResponseChange={setResponse}
              photo={photo}
              onPhotoChange={(file) => setPhoto(file as any)}
              onSubmit={handleSubmitResponse}
              loading={loading}
            />

            <div className="flex gap-3">
              <Button
                onClick={() => setShowCustomModal(true)}
                variant="outline"
                className="w-full flex items-center justify-center gap-2"
              >
                <MessageCircle size={18} />
                Custom Question
              </Button>
              <Button
                onClick={async () => await loadNewQuestion()}
                variant="outline"
                className="w-full flex items-center justify-center gap-2"
              >
                <Sparkles size={18} />
                Skip Question
              </Button>
            </div>
          </>
        )}

        {gameMode === "review" && currentTurn && (
          <ResponseReview turn={currentTurn} onConfirm={handleConfirmResponse} onReject={handleRejectResponse} />
        )}

        <CustomQuestionModal
          isOpen={showCustomModal}
          onClose={() => setShowCustomModal(false)}
          onSubmit={handleCustomQuestion}
          intensityLevel={game.intensity_level}
        />
      </div>
    </main>
  )
}
