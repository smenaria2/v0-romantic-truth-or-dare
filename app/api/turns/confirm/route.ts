import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { type NextRequest, NextResponse } from "next/server"

export async function PUT(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
        },
      },
    })

    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { turnId, gameId } = await request.json()

    const { data: turn, error: turnError } = await supabase
      .from("turns")
      .update({
        status: "confirmed",
        confirmed_by: user.id,
        confirmed_at: new Date().toISOString(),
      })
      .eq("id", turnId)
      .select()
      .single()

    if (turnError) throw turnError

    // Update current turn to next player
    const { data: game } = await supabase.from("games").select("current_turn").eq("id", gameId).single()

    const nextTurn = game.current_turn === "1" ? "2" : "1"
    await supabase.from("games").update({ current_turn: nextTurn }).eq("id", gameId)

    return NextResponse.json(turn)
  } catch (error) {
    console.error("Error confirming turn:", error)
    return NextResponse.json({ error: "Failed to confirm turn" }, { status: 500 })
  }
}
