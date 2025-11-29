"use client"

import type React from "react"
import { useState, useEffect, useRef } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { getRandomQuestion, type Question } from "@/lib/questions-data"
import type { GameState, PlayerRole, TurnRecord } from "@/lib/p2p-types"
import {
  ArrowLeft,
  Heart,
  Flame,
  Send,
  Camera,
  SkipForward,
  Sparkles,
  Check,
  X,
  ImageIcon,
  MessageCircle,
  Circle,
  ChevronDown,
  ChevronUp,
} from "lucide-react"

interface P2PGamePlayProps {
  gameState: GameState
  role: PlayerRole
  playerName: string
  partnerName: string
  partnerOnline: boolean
  isTestMode: boolean
  onSubmitAnswer: (turn: TurnRecord) => void
  onConfirmResponse: () => void
  onRejectResponse: () => void
  onSendChat: (message: string) => void
  onBack: () => void
}

export default function P2PGamePlay({
  gameState,
  role,
  playerName,
  partnerName,
  partnerOnline,
  isTestMode,
  onSubmitAnswer,
  onConfirmResponse,
  onRejectResponse,
  onSendChat,
  onBack,
}: P2PGamePlayProps) {
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null)
  const [response, setResponse] = useState("")
  const [photoData, setPhotoData] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [chatInput, setChatInput] = useState("")
  const [showChat, setShowChat] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const chatEndRef = useRef<HTMLDivElement>(null)

  const isMyTurn = gameState.currentTurn === role || isTestMode
  const isReviewing = gameState.phase === "reviewing"
  const lastTurn = gameState.turnHistory[gameState.turnHistory.length - 1]
  const chatMessages = gameState.chatMessages || []
  const unreadCount = chatMessages.filter((m) => m.senderRole !== role).length

  // Auto-scroll chat
  useEffect(() => {
    if (showChat && chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" })
    }
  }, [chatMessages, showChat])

  // Load a new question when it's my turn
  useEffect(() => {
    if (isMyTurn && gameState.phase === "playing" && !currentQuestion) {
      const question = getRandomQuestion(gameState.intensityLevel)
      setCurrentQuestion(question)
    }
  }, [isMyTurn, gameState.phase, gameState.intensityLevel, currentQuestion])

  const handleSkipQuestion = () => {
    const question = getRandomQuestion(gameState.intensityLevel)
    setCurrentQuestion(question)
    setResponse("")
    setPhotoData(null)
  }

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        setPhotoData(event.target?.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = () => {
    if (!currentQuestion || (!response.trim() && !photoData)) return

    setLoading(true)

    const turn: TurnRecord = {
      id: `turn-${Date.now()}`,
      playerRole: role,
      questionText: currentQuestion.question_text,
      isTruth: currentQuestion.is_truth,
      response: response.trim(),
      photoData: photoData || undefined,
      status: "pending",
      timestamp: Date.now(),
    }

    onSubmitAnswer(turn)
    setCurrentQuestion(null)
    setResponse("")
    setPhotoData(null)
    setLoading(false)
  }

  const handleSendChat = () => {
    if (!chatInput.trim()) return
    onSendChat(chatInput)
    setChatInput("")
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-white dark:from-slate-950 dark:via-slate-900 dark:to-slate-800 p-4 pb-8">
      <div className="max-w-lg mx-auto space-y-4">
        {/* Header with partner status */}
        <div className="flex items-center justify-between">
          <button
            onClick={onBack}
            className="flex items-center gap-1 text-pink-600 hover:text-pink-700 dark:text-pink-400 text-sm font-medium"
          >
            <ArrowLeft size={16} />
            Exit
          </button>

          <div className="text-center">
            <p className="text-xs text-gray-500 dark:text-gray-400">Code: {gameState.gameCode}</p>
            <div className="flex items-center gap-1 text-xs">
              <span className="capitalize text-gray-600 dark:text-gray-300">
                {gameState.intensityLevel.replace("_", " ")}
              </span>
              {gameState.intensityLevel === "hot" || gameState.intensityLevel === "very_hot" ? (
                <Flame className="w-3 h-3 text-orange-500" />
              ) : (
                <Heart className="w-3 h-3 text-pink-500" />
              )}
            </div>
          </div>

          <div className="text-right">
            {isTestMode ? (
              <span className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded">
                Test Mode
              </span>
            ) : (
              <button onClick={() => setShowChat(!showChat)} className="relative p-1">
                <MessageCircle size={20} className="text-pink-600" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Partner Status Bar */}
        <Card className="p-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="relative">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-400 to-purple-500 flex items-center justify-center text-white font-bold">
                {partnerName.charAt(0).toUpperCase()}
              </div>
              <Circle
                size={12}
                className={`absolute -bottom-0.5 -right-0.5 ${partnerOnline ? "fill-green-500 text-green-500" : "fill-gray-400 text-gray-400"}`}
              />
            </div>
            <div>
              <p className="font-medium text-gray-900 dark:text-white text-sm">{partnerName}</p>
              <p className={`text-xs ${partnerOnline ? "text-green-600" : "text-gray-500"}`}>
                {partnerOnline ? "Online" : "Offline"}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500">You</p>
            <p className="font-medium text-pink-600 text-sm">{playerName}</p>
          </div>
        </Card>

        {/* Chat Panel */}
        {showChat && (
          <Card className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <MessageCircle size={16} />
                Chat with {partnerName}
              </h3>
              <button onClick={() => setShowChat(false)}>
                <ChevronUp size={20} className="text-gray-500" />
              </button>
            </div>

            <div className="h-48 overflow-y-auto space-y-2 bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
              {chatMessages.length === 0 ? (
                <p className="text-center text-gray-500 text-sm py-8">No messages yet. Say hi!</p>
              ) : (
                chatMessages.map((msg) => (
                  <div key={msg.id} className={`flex ${msg.senderRole === role ? "justify-end" : "justify-start"}`}>
                    <div
                      className={`max-w-[80%] rounded-lg px-3 py-2 ${
                        msg.senderRole === role
                          ? "bg-pink-600 text-white"
                          : "bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      }`}
                    >
                      <p className="text-xs opacity-70 mb-0.5">{msg.senderName}</p>
                      <p className="text-sm">{msg.text}</p>
                    </div>
                  </div>
                ))
              )}
              <div ref={chatEndRef} />
            </div>

            <div className="flex gap-2">
              <Input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendChat()}
                placeholder="Type a message..."
                className="flex-1"
              />
              <Button onClick={handleSendChat} size="icon" className="bg-pink-600 hover:bg-pink-700">
                <Send size={16} />
              </Button>
            </div>
          </Card>
        )}

        {/* Collapsed chat toggle */}
        {!showChat && chatMessages.length > 0 && (
          <button
            onClick={() => setShowChat(true)}
            className="w-full text-center text-sm text-pink-600 flex items-center justify-center gap-1"
          >
            <ChevronDown size={16} />
            Show chat ({chatMessages.length} messages)
          </button>
        )}

        {/* Turn Indicator */}
        <Card
          className={`p-4 text-center ${isMyTurn ? "bg-pink-50 dark:bg-pink-900/20 border-pink-200 dark:border-pink-800" : "bg-gray-50 dark:bg-gray-800/50"}`}
        >
          <p className={`font-semibold ${isMyTurn ? "text-pink-600" : "text-gray-600 dark:text-gray-400"}`}>
            {isReviewing
              ? lastTurn?.playerRole === role
                ? `Waiting for ${partnerName}'s review...`
                : `Review ${partnerName}'s answer!`
              : isMyTurn
                ? "Your Turn!"
                : `${partnerName}'s Turn...`}
          </p>
        </Card>

        {/* Question Display - When it's my turn to answer */}
        {!isReviewing && isMyTurn && currentQuestion && (
          <Card className="p-6 space-y-4">
            <div className="text-center">
              <span
                className={`inline-block px-3 py-1 rounded-full text-sm font-medium mb-3 ${
                  currentQuestion.is_truth
                    ? "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300"
                    : "bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300"
                }`}
              >
                {currentQuestion.is_truth ? "Truth" : "Dare"}
              </span>
              <p className="text-xl font-medium text-gray-900 dark:text-white">{currentQuestion.question_text}</p>
            </div>

            <div className="space-y-3">
              <textarea
                value={response}
                onChange={(e) => setResponse(e.target.value)}
                placeholder={
                  currentQuestion.is_truth ? "Type your honest answer..." : "Describe how you completed the dare..."
                }
                className="w-full p-3 border border-gray-200 dark:border-gray-700 rounded-lg resize-none h-24 focus:outline-none focus:ring-2 focus:ring-pink-500 dark:bg-gray-800 dark:text-white"
              />

              {/* Photo Upload */}
              <div>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handlePhotoSelect}
                  ref={fileInputRef}
                  className="hidden"
                />

                {photoData ? (
                  <div className="relative">
                    <img
                      src={photoData || "/placeholder.svg"}
                      alt="Selected"
                      className="w-full h-48 object-cover rounded-lg"
                    />
                    <button
                      onClick={() => setPhotoData(null)}
                      className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <Button
                    onClick={() => fileInputRef.current?.click()}
                    variant="outline"
                    className="w-full flex items-center justify-center gap-2"
                  >
                    <Camera size={18} />
                    Add Photo Proof
                  </Button>
                )}
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={handleSkipQuestion}
                  variant="outline"
                  className="flex-1 flex items-center justify-center gap-2 bg-transparent"
                >
                  <SkipForward size={18} />
                  Skip
                </Button>
                <Button
                  onClick={handleSubmit}
                  disabled={!response.trim() && !photoData}
                  className="flex-1 bg-gradient-to-r from-pink-600 to-pink-700 hover:from-pink-700 hover:to-pink-800 text-white flex items-center justify-center gap-2"
                >
                  <Send size={18} />
                  Submit
                </Button>
              </div>
            </div>
          </Card>
        )}

        {/* Waiting for Partner */}
        {!isReviewing && !isMyTurn && (
          <Card className="p-8 text-center space-y-4">
            <div className="flex justify-center">
              <div className="relative">
                <Heart className="w-16 h-16 text-pink-300 dark:text-pink-700" />
                <Sparkles className="w-6 h-6 text-yellow-500 absolute -top-1 -right-1 animate-pulse" />
              </div>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{partnerName} is answering...</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Get ready to review their response!</p>
            </div>
            <div className="flex gap-1 justify-center">
              <div className="w-2 h-2 bg-pink-600 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
              <div className="w-2 h-2 bg-pink-600 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
              <div className="w-2 h-2 bg-pink-600 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
            </div>
          </Card>
        )}

        {/* Review Mode */}
        {isReviewing && lastTurn && (
          <Card className="p-6 space-y-4">
            <div className="text-center">
              <span
                className={`inline-block px-3 py-1 rounded-full text-sm font-medium mb-3 ${
                  lastTurn.isTruth
                    ? "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300"
                    : "bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300"
                }`}
              >
                {lastTurn.isTruth ? "Truth" : "Dare"}
              </span>
              <p className="text-lg text-gray-700 dark:text-gray-300 mb-4">{lastTurn.questionText}</p>
            </div>

            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                {lastTurn.playerRole === role ? "Your Answer:" : `${partnerName}'s Answer:`}
              </p>
              {lastTurn.response && <p className="text-gray-900 dark:text-white">{lastTurn.response}</p>}
              {lastTurn.photoData && (
                <img
                  src={lastTurn.photoData || "/placeholder.svg"}
                  alt="Response"
                  className="mt-3 w-full max-h-64 object-contain rounded-lg"
                />
              )}
            </div>

            {/* Show confirm/reject only to the reviewer */}
            {lastTurn.playerRole !== role || isTestMode ? (
              <div className="flex gap-3">
                <Button
                  onClick={onRejectResponse}
                  variant="outline"
                  className="flex-1 flex items-center justify-center gap-2 border-red-300 text-red-600 hover:bg-red-50 dark:border-red-700 dark:text-red-400 bg-transparent"
                >
                  <X size={18} />
                  Try Again
                </Button>
                <Button
                  onClick={onConfirmResponse}
                  className="flex-1 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white flex items-center justify-center gap-2"
                >
                  <Check size={18} />
                  Accept
                </Button>
              </div>
            ) : (
              <p className="text-center text-sm text-gray-500 dark:text-gray-400">
                Waiting for {partnerName} to review...
              </p>
            )}
          </Card>
        )}

        {/* Game History */}
        {gameState.turnHistory.length > 0 && (
          <Card className="p-4">
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
              Game History ({gameState.turnHistory.length} turns)
            </h3>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {gameState.turnHistory
                .slice()
                .reverse()
                .map((turn) => (
                  <div key={turn.id} className="flex items-start gap-2 text-sm p-2 bg-gray-50 dark:bg-gray-800 rounded">
                    <span
                      className={`shrink-0 px-2 py-0.5 rounded text-xs ${
                        turn.isTruth ? "bg-blue-100 text-blue-700" : "bg-orange-100 text-orange-700"
                      }`}
                    >
                      {turn.isTruth ? "T" : "D"}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-pink-600 font-medium">
                        {turn.playerRole === role ? playerName : partnerName}
                      </p>
                      <p className="text-gray-600 dark:text-gray-400 truncate">{turn.questionText}</p>
                      {turn.photoData && <ImageIcon className="w-4 h-4 text-gray-400 inline ml-1" />}
                    </div>
                  </div>
                ))}
            </div>
          </Card>
        )}
      </div>
    </main>
  )
}
