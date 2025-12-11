import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

// Public endpoint to get form template by slug
export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const supabase = await createClient()
  const { slug } = await params

  const { data, error } = await supabase
    .from("briefing_templates")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .single()

  if (error || !data) {
    return NextResponse.json({ error: "Form not found" }, { status: 404 })
  }

  return NextResponse.json({ success: true, data })
}
