"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Copy, Check, Link2, Share2, Wifi, WifiOff, Loader2 } from "lucide-react"
import type { PlayerRole } from "@/lib/p2p-types"

interface P2PWaitingRoomProps {
  gameCode: string
  role: PlayerRole
  playerName: string
  error: string | null
  isInitializing?: boolean
  onBack: () => void
}

export default function P2PWaitingRoom({
  gameCode,
  role,
  playerName,
  error,
  isInitializing,
  onBack,
}: P2PWaitingRoomProps) {
  const [copied, setCopied] = useState<"code" | "link" | null>(null)

  const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/join/${gameCode}` : ""

  const handleCopy = async (type: "code" | "link") => {
    const text = type === "code" ? gameCode : shareUrl
    await navigator.clipboard.writeText(text)
    setCopied(type)
    setTimeout(() => setCopied(null), 2000)
  }

  const isRetrying = error?.includes("Looking for partner")

  return (
    <main className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-white dark:from-slate-950 dark:via-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-pink-600 hover:text-pink-700 dark:text-pink-400 font-medium"
        >
          <ArrowLeft size={20} />
          Back
        </button>

        <Card className="p-8 space-y-6">
          <div className="text-center">
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
              Welcome, <span className="font-semibold text-pink-600">{playerName}</span>!
            </p>

            <div className="mb-4">
              {error && !isRetrying ? (
                <WifiOff className="w-12 h-12 text-red-500 mx-auto" />
              ) : isInitializing ? (
                <Loader2 className="w-12 h-12 text-pink-600 mx-auto animate-spin" />
              ) : (
                <div className="relative">
                  <Wifi className="w-12 h-12 text-pink-600 mx-auto animate-pulse" />
                </div>
              )}
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              {role === "host" ? "Waiting for Partner" : "Connecting..."}
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              {role === "host"
                ? "Share the code below with your partner"
                : isRetrying
                  ? "Looking for your partner's game..."
                  : "Connecting to your partner..."}
            </p>
          </div>

          {error && (
            <div
              className={`border rounded-lg p-4 ${isRetrying ? "bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800" : "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800"}`}
            >
              <p
                className={`text-sm text-center ${isRetrying ? "text-yellow-700 dark:text-yellow-400" : "text-red-600 dark:text-red-400"}`}
              >
                {error}
              </p>
              {!isRetrying && role === "guest" && (
                <p className="text-xs text-center text-gray-500 mt-2">
                  Make sure your partner has created the game and is in the waiting room.
                </p>
              )}
            </div>
          )}

          {role === "host" && (
            <>
              <div className="text-center">
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Game Code</p>
                <div className="text-4xl font-bold tracking-wider text-pink-600 font-mono">{gameCode}</div>
              </div>

              <div className="space-y-2">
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
            </>
          )}

          <div className="flex items-center gap-3 justify-center">
            <div className="flex gap-1">
              <div className="w-2 h-2 bg-pink-600 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
              <div className="w-2 h-2 bg-pink-600 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
              <div className="w-2 h-2 bg-pink-600 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
            </div>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {isInitializing
                ? "Setting up connection..."
                : role === "host"
                  ? "Listening for connection..."
                  : "Connecting to host..."}
            </span>
          </div>
        </Card>
      </div>
    </main>
  )
}
