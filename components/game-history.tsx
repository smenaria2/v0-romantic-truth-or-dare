"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { HelpCircle, Zap, CheckCircle, Clock } from "lucide-react"

interface GameHistoryProps {
  gameId: string
}

export default function GameHistory({ gameId }: GameHistoryProps) {
  const [turns, setTurns] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadTurns()
    const interval = setInterval(loadTurns, 5000)
    return () => clearInterval(interval)
  }, [gameId])

  const loadTurns = async () => {
    try {
      const response = await fetch(`/api/turns?gameId=${gameId}`)
      const data = await response.json()
      setTurns(data)
      setLoading(false)
    } catch (error) {
      console.error("Error loading turns:", error)
    }
  }

  return (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Game History</h3>
      {turns.length === 0 ? (
        <p className="text-gray-600 dark:text-gray-400">No turns yet</p>
      ) : (
        turns.map((turn, index) => (
          <Card key={turn.id} className="p-4">
            <div className="flex items-start gap-3">
              <div
                className={`p-2 rounded-lg ${turn.is_truth ? "bg-blue-100 dark:bg-blue-900" : "bg-red-100 dark:bg-red-900"}`}
              >
                {turn.is_truth ? (
                  <HelpCircle className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                ) : (
                  <Zap className="w-5 h-5 text-red-600 dark:text-red-400" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  {turn.is_truth ? "Truth" : "Dare"} #{turns.length - index}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">{turn.question_text}</p>
                {turn.response_text && (
                  <p className="text-sm text-gray-500 dark:text-gray-500 line-clamp-1 mt-1">
                    Response: {turn.response_text}
                  </p>
                )}
              </div>
              <div className="flex-shrink-0">
                {turn.status === "confirmed" && <CheckCircle className="w-5 h-5 text-green-600" />}
                {turn.status === "pending" && <Clock className="w-5 h-5 text-yellow-600" />}
              </div>
            </div>
          </Card>
        ))
      )}
    </div>
  )
}
