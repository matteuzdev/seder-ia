"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Send, Users } from "lucide-react"
import { useEmailTemplates, useClients, sendEmail } from "@/lib/store"

interface SendEmailDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function SendEmailDialog({ open, onOpenChange }: SendEmailDialogProps) {
  const { templates } = useEmailTemplates()
  const { clients } = useClients()

  const [selectedTemplate, setSelectedTemplate] = useState("")
  const [selectedClients, setSelectedClients] = useState<string[]>([])
  const [variables, setVariables] = useState<Record<string, string>>({})
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)

  const template = templates.find((t) => t.id === selectedTemplate)

  const toggleClient = (clientId: string) => {
    setSelectedClients((prev) => (prev.includes(clientId) ? prev.filter((id) => id !== clientId) : [...prev, clientId]))
  }

  const selectAllClients = () => {
    if (selectedClients.length === clients.length) {
      setSelectedClients([])
    } else {
      setSelectedClients(clients.map((c) => c.id))
    }
  }

  const handleSend = async () => {
    if (!template || selectedClients.length === 0) return

    setSending(true)

    // Simulate sending emails
    for (const clientId of selectedClients) {
      const client = clients.find((c) => c.id === clientId)
      if (client) {
        sendEmail(template.id, client.id, client.email, {
          client_name: client.name,
          client_email: client.email,
          ...variables,
        })
      }
    }

    setTimeout(() => {
      setSending(false)
      setSent(true)
      setTimeout(() => {
        onOpenChange(false)
        setSent(false)
        setSelectedTemplate("")
        setSelectedClients([])
        setVariables({})
      }, 1500)
    }, 1000)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl bg-card border-border">
        <DialogHeader>
          <DialogTitle>Enviar Email</DialogTitle>
        </DialogHeader>

        {sent ? (
          <div className="py-12 text-center">
            <div className="mx-auto w-16 h-16 rounded-full bg-neon-green/20 flex items-center justify-center mb-4">
              <Send className="h-8 w-8 text-neon-green" />
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-2">Emails Enviados!</h3>
            <p className="text-muted-foreground">{selectedClients.length} email(s) foram enviados com sucesso.</p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Template de Email</Label>
              <Select value={selectedTemplate} onValueChange={setSelectedTemplate}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um template..." />
                </SelectTrigger>
                <SelectContent>
                  {templates.map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {template && (
              <div className="rounded-lg bg-background/50 p-4 space-y-2">
                <p className="text-sm font-medium">Assunto: {template.subject}</p>
                <p className="text-xs text-muted-foreground line-clamp-2">{template.body}</p>
                {template.variables.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {template.variables.map((v) => (
                      <Badge key={v} variant="outline" className="text-xs">
                        {`{{${v}}}`}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            )}

            {template && template.variables.filter((v) => !["client_name", "client_email"].includes(v)).length > 0 && (
              <div className="space-y-3">
                <Label>Variáveis Customizadas</Label>
                <div className="grid gap-3 md:grid-cols-2">
                  {template.variables
                    .filter((v) => !["client_name", "client_email"].includes(v))
                    .map((v) => (
                      <div key={v} className="space-y-1">
                        <Label className="text-xs">{`{{${v}}}`}</Label>
                        <Input
                          value={variables[v] || ""}
                          onChange={(e) => setVariables({ ...variables, [v]: e.target.value })}
                          placeholder={`Valor para ${v}`}
                        />
                      </div>
                    ))}
                </div>
              </div>
            )}

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Destinatários</Label>
                <Button variant="ghost" size="sm" onClick={selectAllClients} className="gap-2">
                  <Users className="h-4 w-4" />
                  {selectedClients.length === clients.length ? "Desmarcar Todos" : "Selecionar Todos"}
                </Button>
              </div>
              <div className="max-h-48 overflow-y-auto rounded-lg border border-border p-2 space-y-1">
                {clients.map((client) => (
                  <label
                    key={client.id}
                    className="flex items-center gap-3 rounded-lg p-2 cursor-pointer hover:bg-background/50"
                  >
                    <Checkbox
                      checked={selectedClients.includes(client.id)}
                      onCheckedChange={() => toggleClient(client.id)}
                    />
                    <div className="flex-1">
                      <p className="text-sm font-medium">{client.name}</p>
                      <p className="text-xs text-muted-foreground">{client.email}</p>
                    </div>
                  </label>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                {selectedClients.length} de {clients.length} clientes selecionados
              </p>
            </div>

            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
              <Button
                onClick={handleSend}
                disabled={!selectedTemplate || selectedClients.length === 0 || sending}
                className="gap-2 neon-glow"
              >
                {sending ? (
                  <>Enviando...</>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Enviar ({selectedClients.length})
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
