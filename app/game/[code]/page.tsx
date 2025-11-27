"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { useGameRealtime } from "@/hooks/use-game-realtime"
import GamePlayEnhanced from "@/components/game-play-enhanced"
import GameWaiting from "@/components/game-waiting"

export default function GamePage() {
  const params = useParams()
  const gameCode = params.code as string
  const [game, setGame] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const loadGame = async () => {
    try {
      const response = await fetch(`/api/games?code=${gameCode}`)
      if (!response.ok) throw new Error("Failed to load game")
      const gameData = await response.json()
      setGame(gameData)
      setLoading(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load game")
      setLoading(false)
    }
  }

  useEffect(() => {
    loadGame()
  }, [gameCode])

  // Use real-time sync
  useGameRealtime(game?.id, loadGame)

  if (loading) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-white dark:from-slate-950 dark:via-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="inline-block">
            <div className="animate-spin">
              <div className="h-12 w-12 border-4 border-pink-600 border-t-transparent rounded-full"></div>
            </div>
          </div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading game...</p>
        </div>
      </main>
    )
  }

  if (error) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-white dark:from-slate-950 dark:via-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
        <div className="text-center text-red-600">{error}</div>
      </main>
    )
  }

  if (!game || game.game_status === "waiting") {
    return <GameWaiting gameCode={gameCode} game={game} />
  }

  return <GamePlayEnhanced game={game} onGameUpdate={loadGame} />
}
