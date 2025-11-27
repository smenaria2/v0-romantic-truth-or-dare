"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ArrowLeft, Share2, TestTube } from "lucide-react"

const INTENSITY_LEVELS = [
  { value: "friendly", label: "Friendly", description: "Sweet and funny" },
  { value: "romantic", label: "Romantic", description: "Cute and affectionate" },
  { value: "hot", label: "Hot", description: "Flirty and sensual" },
  { value: "very_hot", label: "Very Hot", description: "Intimate and spicy" },
]

interface GameSetupProps {
  onBack: () => void
}

export default function GameSetup({ onBack }: GameSetupProps) {
  const [selectedIntensity, setSelectedIntensity] = useState("")
  const [loading, setLoading] = useState(false)
  const [gameCode, setGameCode] = useState("")
  const [shareUrl, setShareUrl] = useState("")
  const [isTestMode, setIsTestMode] = useState(false)
  const router = useRouter()

  const handleCreateGame = async (testMode = false) => {
    if (!selectedIntensity) return

    setLoading(true)
    try {
      const response = await fetch("/api/games", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ intensityLevel: selectedIntensity, isTestMode: testMode }),
      })

      if (!response.ok) throw new Error("Failed to create game")

      const game = await response.json()
      setGameCode(game.game_code)
      const shareUrl = `${typeof window !== "undefined" ? window.location.origin : ""}/join/${game.game_code}`
      setShareUrl(shareUrl)
      setIsTestMode(testMode)
    } catch (error) {
      console.error("[v0] Failed to create game:", error)
      alert("Failed to create game")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-pink-600 hover:text-pink-700 dark:text-pink-400 font-medium"
      >
        <ArrowLeft size={20} />
        Back
      </button>

      {!gameCode ? (
        <>
          <div>
            <h2 className="text-2xl font-bold mb-2">Select Intensity Level</h2>
            <p className="text-gray-600 dark:text-gray-400">Choose what kind of game you want to play</p>
          </div>

          <div className="space-y-3">
            {INTENSITY_LEVELS.map((level) => (
              <button
                key={level.value}
                onClick={() => setSelectedIntensity(level.value)}
                className={`w-full p-4 text-left rounded-lg border-2 transition-all ${
                  selectedIntensity === level.value
                    ? "border-pink-600 bg-pink-50 dark:bg-pink-900/20"
                    : "border-gray-200 dark:border-gray-700 hover:border-pink-400"
                }`}
              >
                <div className="font-semibold text-gray-900 dark:text-white">{level.label}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">{level.description}</div>
              </button>
            ))}
          </div>

          <div className="space-y-3">
            <Button
              onClick={() => handleCreateGame(false)}
              disabled={!selectedIntensity || loading}
              size="lg"
              className="w-full bg-gradient-to-r from-pink-600 to-pink-700 hover:from-pink-700 hover:to-pink-800 text-white"
            >
              {loading ? "Creating..." : "Create Game"}
            </Button>

            <Button
              onClick={() => handleCreateGame(true)}
              disabled={!selectedIntensity || loading}
              variant="outline"
              size="lg"
              className="w-full flex items-center justify-center gap-2"
            >
              <TestTube size={18} />
              Test Mode (Solo Play)
            </Button>
          </div>
        </>
      ) : (
        <div className="space-y-6 text-center">
          <Card className="p-8 space-y-6">
            <div>
              <p className="text-gray-600 dark:text-gray-400 mb-2">
                {isTestMode ? "Test Mode Active" : "Your Game Code"}
              </p>
              <div className="text-5xl font-bold tracking-wider text-pink-600">{gameCode}</div>
            </div>

            {isTestMode ? (
              <div className="bg-blue-100 dark:bg-blue-900/30 p-4 rounded-lg border border-blue-300 dark:border-blue-700">
                <p className="text-sm text-blue-900 dark:text-blue-300">
                  Test mode enabled. You can play both roles. Partner features are mocked.
                </p>
              </div>
            ) : (
              <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg space-y-4">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Share Code</p>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(gameCode)
                      alert("Code copied!")
                    }}
                    className="text-pink-600 hover:text-pink-700 dark:text-pink-400 font-medium text-sm"
                  >
                    Copy Code
                  </button>
                </div>

                <div className="border-t dark:border-gray-700 pt-4">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Share Link (Direct Join)</p>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(shareUrl)
                      alert("Link copied!")
                    }}
                    className="text-pink-600 hover:text-pink-700 dark:text-pink-400 font-medium text-sm flex items-center justify-center gap-2 w-full"
                  >
                    <Share2 size={16} />
                    Copy Link
                  </button>
                </div>
              </div>
            )}

            <p className="text-gray-600 dark:text-gray-400">
              {isTestMode ? "Ready to play!" : "Waiting for your partner to join..."}
            </p>
          </Card>

          <Button
            onClick={() => router.push(`/game/${gameCode}`)}
            size="lg"
            className="w-full bg-gradient-to-r from-pink-600 to-pink-700 hover:from-pink-700 hover:to-pink-800 text-white"
          >
            {isTestMode ? "Start Test Game" : "Start Game"}
          </Button>
        </div>
      )}
    </div>
  )
}
