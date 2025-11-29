"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

interface JoinGameP2PProps {
  onBack: () => void
}

export default function JoinGameP2P({ onBack }: JoinGameP2PProps) {
  const [gameCode, setGameCode] = useState("")
  const [error, setError] = useState("")
  const router = useRouter()

  const handleJoin = () => {
    const code = gameCode.toUpperCase().trim()
    if (code.length !== 6) {
      setError("Please enter a valid 6-character code")
      return
    }

    // Store role as guest
    localStorage.setItem(
      `game-${code}`,
      JSON.stringify({
        gameCode: code,
        role: "guest",
        joinedAt: Date.now(),
      }),
    )

    router.push(`/play/${code}`)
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

      <div>
        <h2 className="text-2xl font-bold mb-2">Join a Game</h2>
        <p className="text-gray-600 dark:text-gray-400">Enter the code your partner shared</p>
      </div>

      <div className="space-y-3">
        <input
          type="text"
          placeholder="Enter code (e.g., ABC123)"
          value={gameCode}
          onChange={(e) => {
            setGameCode(e.target.value.toUpperCase())
            setError("")
          }}
          className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-lg text-center text-2xl tracking-widest font-bold font-mono focus:outline-none focus:border-pink-600 dark:bg-gray-800 dark:text-white uppercase"
          maxLength={6}
        />

        {error && <p className="text-red-600 text-sm text-center">{error}</p>}

        <Button
          onClick={handleJoin}
          disabled={gameCode.length !== 6}
          size="lg"
          className="w-full bg-gradient-to-r from-pink-600 to-pink-700 hover:from-pink-700 hover:to-pink-800 text-white"
        >
          Join Game
        </Button>
      </div>
    </div>
  )
}
