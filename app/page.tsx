"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import GameSetupP2P from "@/components/game-setup-p2p"
import JoinGameP2P from "@/components/join-game-p2p"
import { Heart, Shield, Zap } from "lucide-react"

export default function Home() {
  const [screen, setScreen] = useState<"menu" | "create" | "join">("menu")

  return (
    <main className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-white dark:from-slate-950 dark:via-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {screen === "menu" && (
          <div className="space-y-6 text-center">
            <div className="space-y-2">
              <div className="flex justify-center">
                <Heart className="w-16 h-16 text-pink-500 animate-pulse" />
              </div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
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

            {/* Features */}
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                <Shield className="w-4 h-4 text-green-500" />
                <span>100% Private P2P</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                <Zap className="w-4 h-4 text-yellow-500" />
                <span>No Account Needed</span>
              </div>
            </div>

            <p className="text-xs text-gray-500 dark:text-gray-500">
              All data stays between you and your partner. Nothing is stored on any server.
            </p>
          </div>
        )}

        {screen === "create" && <GameSetupP2P onBack={() => setScreen("menu")} />}
        {screen === "join" && <JoinGameP2P onBack={() => setScreen("menu")} />}
      </div>
    </main>
  )
}
