"use client"

import { useState, useEffect } from "react"
import { useBriefingTemplates, useClients } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Eye, Trash2, UserPlus, CheckCircle, Loader2, RefreshCw } from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { ptBR } from "date-fns/locale"
import { createBrowserClient } from "@supabase/ssr"

interface BriefingResponse {
  id: string
  templateId: string
  templateName?: string
  data: Record<string, any>
  status: "new" | "reviewed" | "converted"
  submittedAt: string
  clientId?: string
}

const createSupabaseClient = () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!supabaseUrl || !supabaseKey) return null
  return createBrowserClient(supabaseUrl, supabaseKey)
}

export function BriefingResponses() {
  const [responses, setResponses] = useState<BriefingResponse[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedResponse, setSelectedResponse] = useState<string | null>(null)
  const { templates } = useBriefingTemplates()
  const { clients } = useClients()

  const loadResponses = async () => {
    setIsLoading(true)
    const supabase = createSupabaseClient()

    if (supabase) {
      try {
        const { data, error } = await supabase
          .from("briefing_responses")
          .select(`
            id,
            template_id,
            data,
            status,
            submitted_at,
            client_id,
            briefing_templates (name)
          `)
          .order("submitted_at", { ascending: false })

        if (!error && data) {
          setResponses(
            data.map((r) => ({
              id: r.id,
              templateId: r.template_id,
              templateName: (r.briefing_templates as any)?.name,
              data: r.data || {},
              status: r.status || "new",
              submittedAt: r.submitted_at,
              clientId: r.client_id,
            })),
          )
          setIsLoading(false)
          return
        }
      } catch (err) {
        console.log("[v0] Error loading responses:", err)
      }
    }

    // Fallback to localStorage
    const stored = localStorage.getItem("aifh-briefing-responses")
    if (stored) {
      setResponses(JSON.parse(stored))
    }
    setIsLoading(false)
  }

  useEffect(() => {
    loadResponses()
  }, [])

  const updateResponseStatus = async (id: string, status: string) => {
    const supabase = createSupabaseClient()

    if (supabase) {
      try {
        await supabase.from("briefing_responses").update({ status }).eq("id", id)
      } catch (err) {
        console.error("[v0] Error updating response:", err)
      }
    }

    setResponses((prev) => {
      const updated = prev.map((r) => (r.id === id ? { ...r, status: status as any } : r))
      localStorage.setItem("aifh-briefing-responses", JSON.stringify(updated))
      return updated
    })
  }

  const deleteResponse = async (id: string) => {
    if (!confirm("Tem certeza que deseja excluir esta resposta?")) return

    const supabase = createSupabaseClient()

    if (supabase) {
      try {
        await supabase.from("briefing_responses").delete().eq("id", id)
      } catch (err) {
        console.error("[v0] Error deleting response:", err)
      }
    }

    setResponses((prev) => {
      const updated = prev.filter((r) => r.id !== id)
      localStorage.setItem("aifh-briefing-responses", JSON.stringify(updated))
      return updated
    })
  }

  const response = responses.find((r) => r.id === selectedResponse)
  const template = response ? templates.find((t) => t.id === response.templateId) : null

  const statusColors = {
    new: "bg-primary/20 text-primary",
    reviewed: "bg-neon-orange/20 text-neon-orange",
    converted: "bg-neon-green/20 text-neon-green",
  }

  const statusLabels = {
    new: "Novo",
    reviewed: "Revisado",
    converted: "Convertido",
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 text-cyan-400 animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button variant="outline" size="sm" onClick={loadResponses} className="gap-2 bg-transparent">
          <RefreshCw className="h-4 w-4" />
          Atualizar
        </Button>
      </div>

      {responses.length === 0 ? (
        <div className="rounded-xl border border-border bg-card/50 p-8 text-center">
          <p className="text-muted-foreground">Nenhuma resposta de briefing ainda.</p>
          <p className="text-sm text-muted-foreground mt-1">Compartilhe os links dos formulários com seus leads!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {responses.map((resp) => {
            const tpl = templates.find((t) => t.id === resp.templateId)
            const client = resp.clientId ? clients.find((c) => c.id === resp.clientId) : null

            // Extract name from form data
            const respName =
              resp.data?.nome ||
              resp.data?.["Nome"] ||
              resp.data?.["Nome da Clínica/Empresa"] ||
              resp.data?.["Nome da Empresa"] ||
              resp.data?.["Nome completo"] ||
              resp.data?._meta?.contactName ||
              "Resposta sem nome"

            return (
              <div
                key={resp.id}
                className="rounded-xl border border-border bg-card p-4 flex items-center justify-between"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-medium text-foreground">{respName}</h4>
                    <Badge className={statusColors[resp.status]}>{statusLabels[resp.status]}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {resp.templateName || tpl?.name || "Template desconhecido"} •{" "}
                    {formatDistanceToNow(new Date(resp.submittedAt), { addSuffix: true, locale: ptBR })}
                  </p>
                  {client && <p className="text-xs text-primary">Cliente: {client.name}</p>}
                </div>

                <div className="flex items-center gap-2">
                  <Select value={resp.status} onValueChange={(v) => updateResponseStatus(resp.id, v)}>
                    <SelectTrigger className="w-32 h-8">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="new">Novo</SelectItem>
                      <SelectItem value="reviewed">Revisado</SelectItem>
                      <SelectItem value="converted">Convertido</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button variant="outline" size="sm" onClick={() => setSelectedResponse(resp.id)}>
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive"
                    onClick={() => deleteResponse(resp.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Response Detail Dialog */}
      <Dialog open={!!selectedResponse} onOpenChange={(open) => !open && setSelectedResponse(null)}>
        <DialogContent className="max-w-lg bg-card border-border">
          <DialogHeader>
            <DialogTitle>Detalhes da Resposta</DialogTitle>
          </DialogHeader>
          {response && (
            <div className="space-y-4">
              <div className="rounded-lg bg-background/50 p-4 space-y-3 max-h-[400px] overflow-y-auto">
                {Object.entries(response.data)
                  .filter(([key]) => !key.startsWith("_"))
                  .map(([key, value]) => (
                    <div key={key}>
                      <p className="text-xs text-muted-foreground">{key}</p>
                      <p className="text-sm text-foreground">
                        {Array.isArray(value) ? value.join(", ") : String(value) || "-"}
                      </p>
                    </div>
                  ))}
              </div>
              <div className="flex gap-2">
                <Button className="flex-1 gap-2">
                  <UserPlus className="h-4 w-4" />
                  Criar Cliente
                </Button>
                <Button variant="outline" className="flex-1 gap-2 bg-transparent">
                  <CheckCircle className="h-4 w-4" />
                  Criar Oportunidade
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
