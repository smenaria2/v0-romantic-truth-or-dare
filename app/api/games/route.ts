import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { type NextRequest, NextResponse } from "next/server"
import { generateGameCode, generateGuestSessionId } from "@/lib/game-utils"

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
    const { intensityLevel, isTestMode } = await request.json()

    if (!intensityLevel) {
      return NextResponse.json({ error: "Intensity level required" }, { status: 400 })
    }

    const supabase = await getServerClient()
    const gameCode = generateGameCode()
    const guestSessionId = generateGuestSessionId()

    const player2Id = isTestMode ? guestSessionId : null

    const { data: game, error } = await supabase
      .from("games")
      .insert({
        game_code: gameCode,
        created_by: guestSessionId,
        player1_id: guestSessionId,
        player2_id: player2Id,
        intensity_level: intensityLevel,
        current_turn: "1",
        game_status: isTestMode ? "active" : "waiting",
      })
      .select()
      .single()

    if (error) {
      console.error("[v0] Database error:", error.message)
      return NextResponse.json({ error: "Failed to create game" }, { status: 500 })
    }

    return NextResponse.json({
      ...game,
      isTestMode,
    })
  } catch (error) {
    console.error("[v0] Error creating game:", error)
    return NextResponse.json({ error: "Failed to create game" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const supabase = await getServerClient()
    const gameCode = request.nextUrl.searchParams.get("code")

    if (!gameCode) {
      return NextResponse.json({ error: "Game code required" }, { status: 400 })
    }

    const { data: game, error } = await supabase.from("games").select("*").eq("game_code", gameCode).single()

    if (error) {
      console.error("[v0] Error fetching game:", error.message)
      return NextResponse.json({ error: "Game not found" }, { status: 404 })
    }

    return NextResponse.json(game)
  } catch (error) {
    console.error("[v0] Error fetching game:", error)
    return NextResponse.json({ error: "Failed to fetch game" }, { status: 500 })
  }
}
