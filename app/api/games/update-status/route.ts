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

    const { gameId, status } = await request.json()

    const { data: game, error } = await supabase
      .from("games")
      .update({ game_status: status })
      .eq("id", gameId)
      .eq("player1_id", user.id)
      .select()
      .single()

    if (error) throw error

    return NextResponse.json(game)
  } catch (error) {
    console.error("Error updating game status:", error)
    return NextResponse.json({ error: "Failed to update game" }, { status: 500 })
  }
}
