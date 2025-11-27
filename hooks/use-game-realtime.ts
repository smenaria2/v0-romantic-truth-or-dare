"use client"

import { useEffect } from "react"
import { createClient } from "@/lib/supabase-client"

export function useGameRealtime(gameId: string, onUpdate: () => void) {
  const supabase = createClient()

  useEffect(() => {
    if (!gameId) return

    // Subscribe to game status changes
    const gameSubscription = supabase
      .channel(`game-${gameId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "games",
          filter: `id=eq.${gameId}`,
        },
        (payload) => {
          onUpdate()
        },
      )
      .subscribe()

    // Subscribe to turn changes
    const turnsSubscription = supabase
      .channel(`turns-${gameId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "turns",
          filter: `game_id=eq.${gameId}`,
        },
        (payload) => {
          onUpdate()
        },
      )
      .subscribe()

    return () => {
      supabase.removeChannel(gameSubscription)
      supabase.removeChannel(turnsSubscription)
    }
  }, [gameId, onUpdate, supabase])
}
