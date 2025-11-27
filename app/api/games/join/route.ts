import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { type NextRequest, NextResponse } from "next/server"
import { generateGuestSessionId } from "@/lib/game-utils"

async function getServerClient() {
  const cookieStore = await cookies()
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
        } catch {
          // Ignore errors from Server Components
        }
      },
    },
  })
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await getServerClient()
    const { gameCode } = await request.json()

    if (!gameCode) {
      return NextResponse.json({ error: "Game code required" }, { status: 400 })
    }

    const { data: game, error: gameError } = await supabase.from("games").select("*").eq("game_code", gameCode).single()

    if (gameError) {
      console.error("[v0] Game not found:", gameError.message)
      return NextResponse.json({ error: "Game not found" }, { status: 404 })
    }

    if (game.player2_id) {
      return NextResponse.json({ error: "Game is full" }, { status: 400 })
    }

    const player2Id = generateGuestSessionId()

    if (game.player1_id === player2Id) {
      return NextResponse.json({ error: "Cannot join your own game" }, { status: 400 })
    }

    const { data: updatedGame, error: updateError } = await supabase
      .from("games")
      .update({
        player2_id: player2Id,
        game_status: "active",
      })
      .eq("id", game.id)
      .select()
      .single()

    if (updateError) {
      console.error("[v0] Update error:", updateError.message)
      throw updateError
    }

    return NextResponse.json(updatedGame)
  } catch (error) {
    console.error("[v0] Error joining game:", error)
    return NextResponse.json({ error: "Failed to join game" }, { status: 500 })
  }
}
