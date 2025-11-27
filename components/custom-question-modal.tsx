"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { X, Wand2 } from "lucide-react"

interface CustomQuestionModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (question: string, isTruth: boolean) => void
  intensityLevel?: string
}

export default function CustomQuestionModal({ isOpen, onClose, onSubmit, intensityLevel }: CustomQuestionModalProps) {
  const [question, setQuestion] = useState("")
  const [isTruth, setIsTruth] = useState(true)
  const [loading, setLoading] = useState(false)
  const [aiLoading, setAiLoading] = useState(false)

  const handleSubmit = async () => {
    if (!question.trim()) return

    setLoading(true)
    try {
      await onSubmit(question, isTruth)
      setQuestion("")
      setIsTruth(true)
      onClose()
    } finally {
      setLoading(false)
    }
  }

  const handleAIGenerate = async () => {
    if (!intensityLevel) return

    setAiLoading(true)
    try {
      const response = await fetch("/api/questions/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ intensityLevel, isTruth }),
      })

      if (!response.ok) throw new Error("Failed to generate question")

      const data = await response.json()
      setQuestion(data.question_text)
    } catch (error) {
      console.error("Error generating question:", error)
      alert("Failed to generate question. Please try again.")
    } finally {
      setAiLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-md space-y-4 p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Create Custom Question</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
            <X size={20} />
          </button>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium mb-2">Question Type</label>
            <div className="flex gap-3">
              <button
                onClick={() => setIsTruth(true)}
                className={`flex-1 py-2 px-3 rounded-lg border-2 transition-all ${
                  isTruth ? "border-blue-600 bg-blue-50 dark:bg-blue-900/20" : "border-gray-200 dark:border-gray-700"
                }`}
              >
                Truth
              </button>
              <button
                onClick={() => setIsTruth(false)}
                className={`flex-1 py-2 px-3 rounded-lg border-2 transition-all ${
                  !isTruth ? "border-red-600 bg-red-50 dark:bg-red-900/20" : "border-gray-200 dark:border-gray-700"
                }`}
              >
                Dare
              </button>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium">Your Question</label>
              {intensityLevel && (
                <button
                  onClick={handleAIGenerate}
                  disabled={aiLoading}
                  className="text-xs text-pink-600 hover:text-pink-700 dark:text-pink-400 dark:hover:text-pink-300 flex items-center gap-1 font-medium"
                >
                  <Wand2 size={14} />
                  {aiLoading ? "Generating..." : "AI Generate"}
                </button>
              )}
            </div>
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Enter your custom question..."
              className="w-full px-3 py-2 border-2 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:border-pink-600 dark:bg-gray-800 dark:text-white resize-none"
              rows={3}
            />
          </div>
        </div>

        <div className="flex gap-3">
          <Button onClick={onClose} variant="outline" className="flex-1 bg-transparent">
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!question.trim() || loading}
            className="flex-1 bg-gradient-to-r from-pink-600 to-pink-700 hover:from-pink-700 hover:to-pink-800 text-white"
          >
            {loading ? "Creating..." : "Create"}
          </Button>
        </div>
      </Card>
    </div>
  )
}
