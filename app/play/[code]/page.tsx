"use client"

import { useEffect, useState, useCallback, useRef } from "react"
import { useParams, useRouter } from "next/navigation"
import { usePeerConnection } from "@/hooks/use-peer-connection"
import type { GameState, P2PMessage, PlayerRole, TurnRecord } from "@/lib/p2p-types"
import { Card } from "@/components/ui/card"
import P2PWaitingRoom from "@/components/p2p-waiting-room"
import P2PGamePlay from "@/components/p2p-game-play"
import { ArrowLeft } from "lucide-react"

export default function PlayPage() {
  const params = useParams()
  const router = useRouter()
  const gameCode = (params.code as string).toUpperCase()

  const [role, setRole] = useState<PlayerRole | null>(null)
  const [gameState, setGameState] = useState<GameState | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [connectionError, setConnectionError] = useState<string | null>(null)
  const [isTestMode, setIsTestMode] = useState(false)
  const initializedRef = useRef(false)

  // Load game config from localStorage
  useEffect(() => {
    if (initializedRef.current) return
    initializedRef.current = true

    const stored = localStorage.getItem(`game-${gameCode}`)
    if (stored) {
      const config = JSON.parse(stored)
      setRole(config.role || "guest")
      setIsTestMode(config.isTestMode || false)

      if (config.role === "host") {
        // Initialize game state for host
        setGameState({
          gameCode,
          intensityLevel: config.intensityLevel || "friendly",
          currentTurn: "host",
          phase: config.isTestMode ? "playing" : "waiting",
          turnHistory: [],
          isTestMode: config.isTestMode || false,
        })

        // In test mode, automatically set connected
        if (config.isTestMode) {
          setIsConnected(true)
        }
      }
    } else {
      // No stored config, treat as guest
      setRole("guest")
    }
  }, [gameCode])

  const handleMessage = useCallback((message: P2PMessage) => {
    console.log("[v0] Received P2P message:", message.type)

    switch (message.type) {
      case "game-state":
        setGameState(message.payload)
        break
      case "partner-connected":
        // Guest connected, update game state
        setGameState((prev) => (prev ? { ...prev, phase: "playing" } : prev))
        break
      case "answer-submitted":
        setGameState((prev) => {
          if (!prev) return prev
          const newHistory = [...prev.turnHistory, message.payload]
          return { ...prev, turnHistory: newHistory, phase: "reviewing" }
        })
        break
      case "response-confirmed":
        setGameState((prev) => {
          if (!prev) return prev
          // Switch turns
          const newTurn: PlayerRole = prev.currentTurn === "host" ? "guest" : "host"
          return { ...prev, currentTurn: newTurn, phase: "playing" }
        })
        break
      case "response-rejected":
        setGameState((prev) => (prev ? { ...prev, phase: "playing" } : prev))
        break
      case "new-question":
        setGameState((prev) => (prev ? { ...prev, phase: "playing" } : prev))
        break
      case "ping":
        sendMessage({ type: "pong", payload: {} })
        break
    }
  }, [])

  const handleConnectionChange = useCallback(
    (connected: boolean) => {
      setIsConnected(connected)
      if (connected && role === "host" && gameState) {
        // Send game state to newly connected guest
        sendMessage({ type: "game-state", payload: { ...gameState, phase: "playing" } })
      }
    },
    [role, gameState],
  )

  const {
    isConnected: peerConnected,
    error,
    sendMessage,
  } = usePeerConnection({
    gameCode,
    role: role || "guest",
    onMessage: handleMessage,
    onConnectionChange: handleConnectionChange,
  })

  // Update connection status
  useEffect(() => {
    if (!isTestMode) {
      setIsConnected(peerConnected)
    }
    if (error) {
      setConnectionError(error)
    }
  }, [peerConnected, error, isTestMode])

  // Handle game state updates and sync
  const updateGameState = useCallback(
    (newState: Partial<GameState>) => {
      setGameState((prev) => {
        if (!prev) return prev
        const updated = { ...prev, ...newState }
        // Sync to partner
        if (!isTestMode) {
          sendMessage({ type: "game-state", payload: updated })
        }
        return updated
      })
    },
    [isTestMode, sendMessage],
  )

  const handleSubmitAnswer = useCallback(
    (turn: TurnRecord) => {
      const updatedTurn = { ...turn, status: "answered" as const }

      if (isTestMode) {
        // In test mode, handle locally
        setGameState((prev) => {
          if (!prev) return prev
          return {
            ...prev,
            turnHistory: [...prev.turnHistory, updatedTurn],
            phase: "reviewing",
          }
        })
      } else {
        sendMessage({ type: "answer-submitted", payload: updatedTurn })
        setGameState((prev) => {
          if (!prev) return prev
          return {
            ...prev,
            turnHistory: [...prev.turnHistory, updatedTurn],
            phase: "reviewing",
          }
        })
      }
    },
    [isTestMode, sendMessage],
  )

  const handleConfirmResponse = useCallback(() => {
    if (isTestMode) {
      setGameState((prev) => {
        if (!prev) return prev
        const newTurn: PlayerRole = prev.currentTurn === "host" ? "guest" : "host"
        return { ...prev, currentTurn: newTurn, phase: "playing" }
      })
    } else {
      sendMessage({ type: "response-confirmed", payload: {} })
      setGameState((prev) => {
        if (!prev) return prev
        const newTurn: PlayerRole = prev.currentTurn === "host" ? "guest" : "host"
        return { ...prev, currentTurn: newTurn, phase: "playing" }
      })
    }
  }, [isTestMode, sendMessage])

  const handleRejectResponse = useCallback(() => {
    if (isTestMode) {
      setGameState((prev) => (prev ? { ...prev, phase: "playing" } : prev))
    } else {
      sendMessage({ type: "response-rejected", payload: {} })
      setGameState((prev) => (prev ? { ...prev, phase: "playing" } : prev))
    }
  }, [isTestMode, sendMessage])

  // Loading state
  if (!role) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-white dark:from-slate-950 dark:via-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin inline-block mb-4">
            <div className="h-8 w-8 border-4 border-pink-600 border-t-transparent rounded-full"></div>
          </div>
          <p className="text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </main>
    )
  }

  // Waiting room (host waiting for guest, or guest waiting to connect)
  if (!isConnected && !isTestMode) {
    return <P2PWaitingRoom gameCode={gameCode} role={role} error={connectionError} onBack={() => router.push("/")} />
  }

  // Game playing
  if (gameState && (isConnected || isTestMode)) {
    return (
      <P2PGamePlay
        gameState={gameState}
        role={role}
        isTestMode={isTestMode}
        onSubmitAnswer={handleSubmitAnswer}
        onConfirmResponse={handleConfirmResponse}
        onRejectResponse={handleRejectResponse}
        onBack={() => router.push("/")}
      />
    )
  }

  // Fallback loading
  return (
    <main className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-white dark:from-slate-950 dark:via-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-4">
        <button
          onClick={() => router.push("/")}
          className="flex items-center gap-2 text-pink-600 hover:text-pink-700 dark:text-pink-400 font-medium"
        >
          <ArrowLeft size={20} />
          Back
        </button>
        <Card className="p-8 text-center">
          <p className="text-gray-600 dark:text-gray-400">Connecting to game...</p>
          {connectionError && <p className="text-red-500 mt-2 text-sm">{connectionError}</p>}
        </Card>
      </div>
    </main>
  )
}
