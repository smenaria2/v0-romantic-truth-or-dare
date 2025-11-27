"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import GameSetup from "@/components/game-setup"
import JoinGame from "@/components/join-game"

export default function Home() {
  const [screen, setScreen] = useState<"menu" | "create" | "join">("menu")

  return (
    <main className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-white dark:from-slate-950 dark:via-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {screen === "menu" && (
          <div className="space-y-6 text-center">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent mb-2">
                Romantic Truth or Dare
              </h1>
              <p className="text-gray-600 dark:text-gray-400">Connect with your partner and have fun</p>
            </div>

            <Card className="p-8 space-y-4">
              <Button
                onClick={() => setScreen("create")}
                size="lg"
                className="w-full bg-gradient-to-r from-pink-600 to-pink-700 hover:from-pink-700 hover:to-pink-800 text-white"
              >
                Create New Game
              </Button>
              <Button onClick={() => setScreen("join")} variant="outline" size="lg" className="w-full">
                Join Game
              </Button>
            </Card>

            <div className="text-sm text-gray-500 dark:text-gray-400">
              <p>Play together on separate devices</p>
              <p>Choose your intensity level</p>
              <p>Answer questions and complete dares</p>
            </div>
          </div>
        )}

        {screen === "create" && <GameSetup onBack={() => setScreen("menu")} />}

        {screen === "join" && <JoinGame onBack={() => setScreen("menu")} />}
      </div>
    </main>
  )
}
