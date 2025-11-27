"use client"
import { HelpCircle, Zap } from "lucide-react"

interface QuestionDisplayProps {
  question: {
    question_text: string
    is_truth: boolean
  }
}

export default function QuestionDisplay({ question }: QuestionDisplayProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div
          className={`p-3 rounded-lg ${question.is_truth ? "bg-blue-100 dark:bg-blue-900" : "bg-red-100 dark:bg-red-900"}`}
        >
          {question.is_truth ? (
            <HelpCircle className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          ) : (
            <Zap className="w-6 h-6 text-red-600 dark:text-red-400" />
          )}
        </div>
        <div>
          <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">
            {question.is_truth ? "TRUTH" : "DARE"}
          </p>
        </div>
      </div>

      <div className="text-3xl font-bold text-gray-900 dark:text-white leading-tight">{question.question_text}</div>
    </div>
  )
}
