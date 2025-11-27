"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Check, X } from "lucide-react"

interface ResponseReviewProps {
  turn: any
  onConfirm: () => void
  onReject: () => void
}

export default function ResponseReview({ turn, onConfirm, onReject }: ResponseReviewProps) {
  const [loading, setLoading] = useState(false)

  const handleConfirm = async () => {
    setLoading(true)
    try {
      await onConfirm()
    } finally {
      setLoading(false)
    }
  }

  const handleReject = async () => {
    setLoading(true)
    try {
      await onReject()
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="p-6 space-y-4">
      <h3 className="text-lg font-semibold">Partner's Response</h3>

      {turn.response_text && (
        <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
          <p className="text-gray-900 dark:text-white">{turn.response_text}</p>
        </div>
      )}

      {turn.photo_url && (
        <div>
          <img
            src={turn.photo_url || "/placeholder.svg"}
            alt="Response"
            className="w-full max-h-96 object-contain rounded-lg"
          />
        </div>
      )}

      <div className="flex gap-3">
        <Button
          onClick={handleConfirm}
          disabled={loading}
          className="flex-1 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white"
        >
          <Check className="w-4 h-4 mr-2" />
          Accept
        </Button>
        <Button onClick={handleReject} disabled={loading} variant="outline" className="flex-1 bg-transparent">
          <X className="w-4 h-4 mr-2" />
          Reject
        </Button>
      </div>
    </Card>
  )
}
