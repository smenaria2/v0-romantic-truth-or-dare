"use client"

import { useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowLeft, Share2, TestTube, Copy, Check, Link2, User } from "lucide-react"
import type { IntensityLevel } from "@/lib/p2p-types"

const INTENSITY_LEVELS = [
  { value: "friendly", label: "Friendly", description: "Sweet and funny", emoji: "😊" },
  { value: "romantic", label: "Romantic", description: "Cute and affectionate", emoji: "💕" },
  { value: "hot", label: "Hot", description: "Flirty and sensual", emoji: "🔥" },
  { value: "very_hot", label: "Very Hot", description: "Intimate and spicy", emoji: "🌶️" },
]

interface GameSetupP2PProps {
  onBack: () => void
}

export default function GameSetupP2P({ onBack }: GameSetupP2PProps) {
  const [playerName, setPlayerName] = useState("")
  const [selectedIntensity, setSelectedIntensity] = useState<IntensityLevel | "">("")
  const [gameCode, setGameCode] = useState("")
  const [copied, setCopied] = useState<"code" | "link" | null>(null)
  const router = useRouter()

  const generateCode = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
    let code = ""
    for (let i = 0; i < 6; i++) {
      code += chars[Math.floor(Math.random() * chars.length)]
    }
    return code
  }

  const handleCreateGame = (testMode: boolean) => {
    if (!selectedIntensity || !playerName.trim()) return

    const code = generateCode()
    setGameCode(code)

    localStorage.setItem(
      `game-${code}`,
      JSON.stringify({
        gameCode: code,
        intensityLevel: selectedIntensity,
        role: "host",
        playerName: playerName.trim(),
        isTestMode: testMode,
        createdAt: Date.now(),
      }),
    )
  }

  const shareUrl = useMemo(() => {
    if (!gameCode) return ""
    return typeof window !== "undefined" ? `${window.location.origin}/join/${gameCode}` : ""
  }, [gameCode])

  const handleCopy = async (type: "code" | "link") => {
    const text = type === "code" ? gameCode : shareUrl
    await navigator.clipboard.writeText(text)
    setCopied(type)
    setTimeout(() => setCopied(null), 2000)
  }

  const handleStartGame = () => {
    router.push(`/play/${gameCode}`)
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
          <div className="space-y-4">
            <div>
              <h2 className="text-2xl font-bold mb-2">Create a Game</h2>
              <p className="text-gray-600 dark:text-gray-400">Enter your name and select intensity level</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="playerName" className="flex items-center gap-2">
                <User size={16} />
                Your Name
              </Label>
              <Input
                id="playerName"
                type="text"
                placeholder="Enter your name"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                className="text-lg"
                maxLength={20}
              />
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-3">Select Intensity Level</h3>
            <div className="space-y-3">
              {INTENSITY_LEVELS.map((level) => (
                <button
                  key={level.value}
                  onClick={() => setSelectedIntensity(level.value as IntensityLevel)}
                  className={`w-full p-4 text-left rounded-lg border-2 transition-all ${
                    selectedIntensity === level.value
                      ? "border-pink-600 bg-pink-50 dark:bg-pink-900/20"
                      : "border-gray-200 dark:border-gray-700 hover:border-pink-400"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{level.emoji}</span>
                    <div>
                      <div className="font-semibold text-gray-900 dark:text-white">{level.label}</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">{level.description}</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <Button
              onClick={() => handleCreateGame(false)}
              disabled={!selectedIntensity || !playerName.trim()}
              size="lg"
              className="w-full bg-gradient-to-r from-pink-600 to-pink-700 hover:from-pink-700 hover:to-pink-800 text-white"
            >
              Create Game
            </Button>

            <Button
              onClick={() => handleCreateGame(true)}
              disabled={!selectedIntensity || !playerName.trim()}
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
        <div className="space-y-6">
          <Card className="p-8 space-y-6">
            <div className="text-center">
              <p className="text-lg text-gray-700 dark:text-gray-300 mb-2">
                Welcome, <span className="font-semibold text-pink-600">{playerName}</span>!
              </p>
              <p className="text-gray-600 dark:text-gray-400 mb-4">Your Game Code</p>
              <div className="text-5xl font-bold tracking-wider text-pink-600 font-mono">{gameCode}</div>
            </div>

            <div className="space-y-3">
              <Button
                onClick={() => handleCopy("code")}
                variant="outline"
                className="w-full flex items-center justify-center gap-2"
              >
                {copied === "code" ? <Check size={18} /> : <Copy size={18} />}
                {copied === "code" ? "Copied!" : "Copy Code"}
              </Button>

              <Button
                onClick={() => handleCopy("link")}
                variant="outline"
                className="w-full flex items-center justify-center gap-2"
              >
                {copied === "link" ? <Check size={18} /> : <Link2 size={18} />}
                {copied === "link" ? "Copied!" : "Copy Join Link"}
              </Button>

              {typeof navigator !== "undefined" && navigator.share && (
                <Button
                  onClick={() =>
                    navigator.share({
                      title: "Join my Truth or Dare game!",
                      text: `${playerName} invites you to play Truth or Dare! Code: ${gameCode}`,
                      url: shareUrl,
                    })
                  }
                  variant="outline"
                  className="w-full flex items-center justify-center gap-2"
                >
                  <Share2 size={18} />
                  Share
                </Button>
              )}
            </div>

            <p className="text-sm text-center text-gray-600 dark:text-gray-400">
              Share this code or link with your partner to start playing!
            </p>
          </Card>

          <Button
            onClick={handleStartGame}
            size="lg"
            className="w-full bg-gradient-to-r from-pink-600 to-pink-700 hover:from-pink-700 hover:to-pink-800 text-white"
          >
            Enter Game Lobby
          </Button>
        </div>
      )}
    </div>
  )
}
