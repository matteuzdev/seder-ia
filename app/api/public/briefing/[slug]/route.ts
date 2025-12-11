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

// Public endpoint to get form template by slug - NO AUTH REQUIRED
export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params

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
    const { data, error } = await supabase
      .from("briefing_templates")
      .select("id, name, description, fields, slug, is_active")
      .eq("slug", slug)
      .eq("is_active", true)
      .single()

    if (error || !data) {
      console.log("[v0] Template not found:", slug, error?.message)
      return NextResponse.json({ error: "Form not found" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      data: {
        ...data,
        isActive: data.is_active,
      },
    })
  } catch (err) {
    console.error("[v0] Error fetching template:", err)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
