"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Upload, X } from "lucide-react"

interface ResponseFormProps {
  question: any
  response: string
  onResponseChange: (text: string) => void
  photo: File | null
  onPhotoChange: (photo: File | null) => void
  onSubmit: () => void
  loading: boolean
}

export default function ResponseForm({
  question,
  response,
  onResponseChange,
  photo,
  onPhotoChange,
  onSubmit,
  loading,
}: ResponseFormProps) {
  const [uploading, setUploading] = useState(false)
  const [photoPreview, setPhotoPreview] = useState<string>("")

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    try {
      const reader = new FileReader()
      reader.onload = (event) => {
        setPhotoPreview(event.target?.result as string)
        onPhotoChange(file)
      }
      reader.readAsDataURL(file)
    } catch (error) {
      console.error("Error uploading photo:", error)
      alert("Failed to upload photo")
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="space-y-4">
      {question.is_truth ? (
        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Your Answer</label>
          <textarea
            value={response}
            onChange={(e) => onResponseChange(e.target.value)}
            placeholder="Type your honest answer..."
            className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:border-pink-600 dark:bg-gray-800 dark:text-white resize-none"
            rows={4}
          />
        </div>
      ) : (
        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Complete the Dare</label>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Upload a photo to prove you completed it</p>
        </div>
      )}

      <div>
        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
          Upload Photo {!question.is_truth && "(Required)"}
        </label>
        <div className="flex gap-3">
          <label className="flex-1">
            <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-4 text-center cursor-pointer hover:border-pink-600 transition-colors">
              <Upload className="w-5 h-5 mx-auto text-gray-400 mb-2" />
              <p className="text-sm text-gray-600 dark:text-gray-400">Choose Photo</p>
            </div>
            <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" disabled={uploading} />
          </label>

          {photoPreview && (
            <div className="relative">
              <img
                src={photoPreview || "/placeholder.svg"}
                alt="Preview"
                className="w-20 h-20 rounded-lg object-cover"
              />
              <button
                onClick={() => {
                  onPhotoChange(null)
                  setPhotoPreview("")
                }}
                className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full p-1"
              >
                <X size={16} />
              </button>
            </div>
          )}
        </div>
      </div>

      <Button
        onClick={onSubmit}
        disabled={
          (!response.trim() && !photo) ||
          (question.is_truth && !response.trim()) ||
          (!question.is_truth && !photo) ||
          loading ||
          uploading
        }
        size="lg"
        className="w-full bg-gradient-to-r from-pink-600 to-pink-700 hover:from-pink-700 hover:to-pink-800 text-white"
      >
        {loading ? "Submitting..." : "Submit Response"}
      </Button>
    </div>
  )
}
