"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"

export default function GameWaiting({ gameCode, game }: any) {
  const router = useRouter()

  const handleStartGame = async () => {
    try {
      const response = await fetch(`/api/games?code=${gameCode}`)
      const updatedGame = await response.json()

      if (!updatedGame.player2_id) {
        alert("Waiting for your partner to join")
        return
      }

      // Update game status to active
      // This would normally be a separate API call
      router.refresh()
    } catch (error) {
      console.error("Error starting game:", error)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-white dark:from-slate-950 dark:via-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-pink-600 mb-2">Let's Play!</h1>
          <p className="text-gray-600 dark:text-gray-400">Waiting for your partner...</p>
        </div>

        <Card className="p-8 space-y-6">
          <div className="text-center">
            <p className="text-gray-600 dark:text-gray-400 mb-2">Game Code</p>
            <div className="text-4xl font-bold tracking-wider text-pink-600">{gameCode}</div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-pink-600 flex items-center justify-center text-white font-bold">
                1
              </div>
              <div>
                <p className="font-semibold text-gray-900 dark:text-white">You</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Ready to play</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center text-gray-600 dark:text-gray-300 font-bold">
                2
              </div>
              <div>
                <p className="font-semibold text-gray-900 dark:text-white">Your Partner</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {game?.player2_id ? "Joined!" : "Waiting to join..."}
                </p>
              </div>
            </div>
          </div>

          {game?.player2_id && (
            <Button
              onClick={handleStartGame}
              size="lg"
              className="w-full bg-gradient-to-r from-pink-600 to-pink-700 hover:from-pink-700 hover:to-pink-800 text-white"
            >
              Start Game
            </Button>
          )}
        </Card>
      </div>
    </main>
  )
}
