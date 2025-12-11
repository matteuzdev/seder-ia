"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { X, Plus, Eye } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import type { EmailTemplate } from "@/lib/store"

interface EmailTemplateEditorProps {
  template?: EmailTemplate
  onSave: (template: Omit<EmailTemplate, "id" | "createdAt" | "updatedAt">) => void
  onCancel: () => void
}

const categoryLabels = {
  welcome: "Boas-vindas",
  proposal: "Proposta",
  update: "Atualização",
  followup: "Follow-up",
  custom: "Personalizado",
}

const commonVariables = [
  "client_name",
  "client_email",
  "project_name",
  "project_value",
  "project_status",
  "project_progress",
  "opportunity_title",
  "proposal_link",
  "next_steps",
]

export function EmailTemplateEditor({ template, onSave, onCancel }: EmailTemplateEditorProps) {
  const [name, setName] = useState(template?.name || "")
  const [subject, setSubject] = useState(template?.subject || "")
  const [body, setBody] = useState(template?.body || "")
  const [category, setCategory] = useState<EmailTemplate["category"]>(template?.category || "custom")
  const [variables, setVariables] = useState<string[]>(template?.variables || [])
  const [newVariable, setNewVariable] = useState("")
  const [showPreview, setShowPreview] = useState(false)

  const handleAddVariable = () => {
    if (newVariable && !variables.includes(newVariable)) {
      setVariables([...variables, newVariable])
      setNewVariable("")
    }
  }

  const handleRemoveVariable = (v: string) => {
    setVariables(variables.filter((x) => x !== v))
  }

  const insertVariable = (v: string) => {
    setBody(body + `{{${v}}}`)
    if (!variables.includes(v)) {
      setVariables([...variables, v])
    }
  }

  const handleSave = () => {
    if (name && subject && body) {
      onSave({ name, subject, body, category, variables })
    }
  }

  // Preview with sample data
  const previewSubject = subject
    .replace(/{{client_name}}/g, "João Silva")
    .replace(/{{project_name}}/g, "Chatbot de Atendimento")
    .replace(/{{project_value}}/g, "R$ 5.000")
    .replace(/{{project_status}}/g, "Em Desenvolvimento")
    .replace(/{{project_progress}}/g, "65")
    .replace(/{{opportunity_title}}/g, "Automação de Vendas")

  const previewBody = body
    .replace(/{{client_name}}/g, "João Silva")
    .replace(/{{client_email}}/g, "joao@email.com")
    .replace(/{{project_name}}/g, "Chatbot de Atendimento")
    .replace(/{{project_value}}/g, "R$ 5.000")
    .replace(/{{project_status}}/g, "Em Desenvolvimento")
    .replace(/{{project_progress}}/g, "65")
    .replace(/{{opportunity_title}}/g, "Automação de Vendas")
    .replace(/{{proposal_link}}/g, "https://proposta.exemplo.com/123")
    .replace(/{{next_steps}}/g, "• Finalizar integração\n• Testes finais\n• Deploy em produção")

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label>Nome do Template</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Email de Boas-vindas" />
        </div>
        <div className="space-y-2">
          <Label>Categoria</Label>
          <Select value={category} onValueChange={(v) => setCategory(v as EmailTemplate["category"])}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(categoryLabels).map(([key, label]) => (
                <SelectItem key={key} value={key}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label>Assunto</Label>
        <Input
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Ex: Olá {{client_name}}, sua proposta está pronta!"
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>Corpo do Email</Label>
          <Button variant="outline" size="sm" onClick={() => setShowPreview(true)} className="gap-2">
            <Eye className="h-4 w-4" />
            Preview
          </Button>
        </div>
        <Textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Digite o conteúdo do email..."
          rows={12}
          className="font-mono text-sm"
        />
      </div>

      <div className="space-y-2">
        <Label>Variáveis Disponíveis</Label>
        <div className="flex flex-wrap gap-2">
          {commonVariables.map((v) => (
            <Badge
              key={v}
              variant="outline"
              className="cursor-pointer hover:bg-primary/10"
              onClick={() => insertVariable(v)}
            >
              {`{{${v}}}`}
            </Badge>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Variáveis Usadas</Label>
        <div className="flex flex-wrap gap-2">
          {variables.map((v) => (
            <Badge key={v} variant="secondary" className="gap-1">
              {`{{${v}}}`}
              <button onClick={() => handleRemoveVariable(v)}>
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
        <div className="flex gap-2">
          <Input
            value={newVariable}
            onChange={(e) => setNewVariable(e.target.value.toLowerCase().replace(/\s/g, "_"))}
            placeholder="Nova variável customizada"
            className="max-w-xs"
          />
          <Button variant="outline" size="sm" onClick={handleAddVariable}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button onClick={handleSave} className="neon-glow">
          Salvar Template
        </Button>
      </div>

      {/* Preview Dialog */}
      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="max-w-2xl bg-card border-border">
          <DialogHeader>
            <DialogTitle>Preview do Email</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="rounded-lg bg-background/50 p-4">
              <p className="text-xs text-muted-foreground mb-1">Assunto:</p>
              <p className="font-semibold">{previewSubject}</p>
            </div>
            <div className="rounded-lg bg-background/50 p-4">
              <p className="text-xs text-muted-foreground mb-2">Corpo:</p>
              <div className="whitespace-pre-wrap text-sm">{previewBody}</div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
