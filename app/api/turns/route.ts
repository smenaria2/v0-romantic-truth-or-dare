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

    const { gameId, turnNumber, isTruth, questionText, responseText, photoUrl, isCustom } = await request.json()

    const { data: turn, error } = await supabase
      .from("turns")
      .insert({
        game_id: gameId,
        turn_number: turnNumber,
        player_id: user.id,
        is_truth: isTruth,
        question_text: questionText,
        response_text: responseText,
        photo_url: photoUrl,
        is_custom: isCustom,
        status: "answered",
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json(turn)
  } catch (error) {
    console.error("Error creating turn:", error)
    return NextResponse.json({ error: "Failed to create turn" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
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

    const gameId = request.nextUrl.searchParams.get("gameId")
    const { data: turns, error } = await supabase
      .from("turns")
      .select("*")
      .eq("game_id", gameId)
      .order("created_at", { ascending: false })

    if (error) throw error

    return NextResponse.json(turns)
  } catch (error) {
    console.error("Error fetching turns:", error)
    return NextResponse.json({ error: "Failed to fetch turns" }, { status: 500 })
  }
}
