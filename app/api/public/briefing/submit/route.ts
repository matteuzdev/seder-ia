import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

// Create a public Supabase client (no auth required)
const getPublicClient = () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    return null
  }

  return createClient(supabaseUrl, supabaseAnonKey)
}

// Public endpoint to submit form response - NO AUTH REQUIRED
export async function POST(request: NextRequest) {
  const supabase = getPublicClient()

  if (!supabase) {
    return NextResponse.json(
      {
        error: "Database not configured",
        fallback: true,
      },
      { status: 503 },
    )
  }

  try {
    const body = await request.json()
    const { templateId, templateName, data: formData, contactEmail, contactName } = body

    if (!templateId || !formData) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Insert the response
    const { data, error } = await supabase
      .from("briefing_responses")
      .insert({
        template_id: templateId,
        data: {
          ...formData,
          _meta: {
            submittedAt: new Date().toISOString(),
            templateName,
            contactEmail,
            contactName,
          },
        },
        status: "new",
      })
      .select()
      .single()

    if (error) {
      console.error("[v0] Error saving response:", error)
      return NextResponse.json({ error: "Failed to save response" }, { status: 500 })
    }

    // TODO: Trigger webhooks for briefing_submitted event

    return NextResponse.json({
      success: true,
      message: "Response submitted successfully",
      id: data.id,
    })
  } catch (err) {
    console.error("[v0] Error processing submission:", err)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
