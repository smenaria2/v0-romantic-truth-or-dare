"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useParams } from "next/navigation"

export default function DirectJoinPage() {
  const router = useRouter()
  const params = useParams()
  const code = params?.code as string

  useEffect(() => {
    if (code) {
      // Redirect to game page with the code
      router.push(`/game/${code}`)
    }
  }, [code, router])

  return (
    <main className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-white dark:from-slate-950 dark:via-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
      <div className="text-center">
        <p className="text-gray-600 dark:text-gray-400">Loading game...</p>
      </div>
    </main>
  )
}
