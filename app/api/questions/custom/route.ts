import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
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

    const { gameId, questionText, isTruth } = await request.json()

    const { data: game } = await supabase.from("games").select("intensity_level").eq("id", gameId).single()

    const { data: turn, error } = await supabase
      .from("turns")
      .insert({
        game_id: gameId,
        player_id: user.id,
        is_truth: isTruth,
        question_text: questionText,
        is_custom: true,
        turn_number: 1,
        status: "pending",
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json(turn)
  } catch (error) {
    console.error("Error creating custom question:", error)
    return NextResponse.json({ error: "Failed to create question" }, { status: 500 })
  }
}
