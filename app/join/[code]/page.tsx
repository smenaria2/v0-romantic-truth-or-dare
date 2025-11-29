"use client"

import { useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Heart, User, ArrowLeft } from "lucide-react"

export default function DirectJoinPage() {
  const router = useRouter()
  const params = useParams()
  const code = (params?.code as string)?.toUpperCase()
  const [playerName, setPlayerName] = useState("")
  const [error, setError] = useState("")

  const handleJoin = () => {
    const name = playerName.trim()
    if (!name) {
      setError("Please enter your name")
      return
    }

    localStorage.setItem(
      `game-${code}`,
      JSON.stringify({
        gameCode: code,
        role: "guest",
        playerName: name,
        joinedAt: Date.now(),
      }),
    )
    router.push(`/play/${code}`)
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-white dark:from-slate-950 dark:via-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <button
          onClick={() => router.push("/")}
          className="flex items-center gap-2 text-pink-600 hover:text-pink-700 dark:text-pink-400 font-medium"
        >
          <ArrowLeft size={20} />
          Back
        </button>

        <Card className="p-8 space-y-6">
          <div className="text-center">
            <Heart className="w-12 h-12 text-pink-600 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Join Truth or Dare</h1>
            <p className="text-gray-600 dark:text-gray-400">
              You're joining game: <span className="font-mono font-bold text-pink-600">{code}</span>
            </p>
          </div>

          <div className="space-y-4">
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
                onChange={(e) => {
                  setPlayerName(e.target.value)
                  setError("")
                }}
                onKeyDown={(e) => e.key === "Enter" && handleJoin()}
                className="text-lg"
                maxLength={20}
                autoFocus
              />
            </div>

            {error && <p className="text-red-600 text-sm text-center">{error}</p>}

            <Button
              onClick={handleJoin}
              disabled={!playerName.trim()}
              size="lg"
              className="w-full bg-gradient-to-r from-pink-600 to-pink-700 hover:from-pink-700 hover:to-pink-800 text-white"
            >
              Join Game
            </Button>
          </div>
        </Card>
      </div>
    </main>
  )
}
