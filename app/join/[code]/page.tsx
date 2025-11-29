"use client"

import { useEffect } from "react"
import { useRouter, useParams } from "next/navigation"

export default function DirectJoinPage() {
  const router = useRouter()
  const params = useParams()
  const code = (params?.code as string)?.toUpperCase()

  useEffect(() => {
    if (code) {
      // Store as guest and redirect to play page
      localStorage.setItem(
        `game-${code}`,
        JSON.stringify({
          gameCode: code,
          role: "guest",
          joinedAt: Date.now(),
        }),
      )
      router.push(`/play/${code}`)
    }
  }, [code, router])

  return (
    <main className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-white dark:from-slate-950 dark:via-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
      <div className="text-center">
        <div className="animate-spin inline-block mb-4">
          <div className="h-8 w-8 border-4 border-pink-600 border-t-transparent rounded-full"></div>
        </div>
        <p className="text-gray-600 dark:text-gray-400">Joining game...</p>
      </div>
    </main>
  )
}
