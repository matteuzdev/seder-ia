import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json()
  const { event, payload } = body

  // Get all active webhooks for this event
  const { data: webhooks, error } = await supabase
    .from("webhooks")
    .select("*")
    .eq("is_active", true)
    .contains("events", [event])

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  const results = await Promise.allSettled(
    (webhooks || []).map(async (webhook) => {
      const response = await fetch(webhook.url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(webhook.secret && { "X-Webhook-Secret": webhook.secret }),
        },
        body: JSON.stringify({
          event,
          payload,
          timestamp: new Date().toISOString(),
        }),
      })

      // Update last triggered
      await supabase.from("webhooks").update({ last_triggered: new Date().toISOString() }).eq("id", webhook.id)

      return { webhookId: webhook.id, status: response.status }
    }),
  )

  return NextResponse.json({ success: true, results })
}
