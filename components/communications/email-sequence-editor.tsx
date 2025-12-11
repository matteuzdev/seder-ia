"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Plus, Trash2, Mail, Clock } from "lucide-react"
import type { EmailSequence, EmailSequenceStep, EmailTemplate } from "@/lib/store"

interface EmailSequenceEditorProps {
  sequence?: EmailSequence
  templates: EmailTemplate[]
  onSave: (sequence: Omit<EmailSequence, "id" | "createdAt">) => void
  onCancel: () => void
}

const availableTriggers = [
  { id: "briefing.submitted", label: "Novo Briefing Enviado" },
  { id: "opportunity.created", label: "Nova Oportunidade Criada" },
  { id: "opportunity.stage_changed", label: "Oportunidade Mudou de Estágio" },
  { id: "project.created", label: "Novo Projeto Criado" },
  { id: "project.completed", label: "Projeto Concluído" },
  { id: "client.created", label: "Novo Cliente Criado" },
]

export function EmailSequenceEditor({ sequence, templates, onSave, onCancel }: EmailSequenceEditorProps) {
  const [name, setName] = useState(sequence?.name || "")
  const [description, setDescription] = useState(sequence?.description || "")
  const [trigger, setTrigger] = useState(sequence?.trigger || "")
  const [isActive, setIsActive] = useState(sequence?.isActive ?? true)
  const [steps, setSteps] = useState<EmailSequenceStep[]>(sequence?.steps || [])

  const addStep = () => {
    const newStep: EmailSequenceStep = {
      id: `step-${Date.now()}`,
      templateId: "",
      delayDays: 0,
      delayHours: 0,
    }
    setSteps([...steps, newStep])
  }

  const updateStep = (index: number, updates: Partial<EmailSequenceStep>) => {
    const updated = [...steps]
    updated[index] = { ...updated[index], ...updates }
    setSteps(updated)
  }

  const removeStep = (index: number) => {
    setSteps(steps.filter((_, i) => i !== index))
  }

  const handleSave = () => {
    if (name && trigger && steps.length > 0) {
      onSave({ name, description, trigger, isActive, steps })
    }
  }

  const getTemplateName = (templateId: string) => {
    return templates.find((t) => t.id === templateId)?.name || "Selecione..."
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label>Nome da Sequência</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Onboarding Novo Lead" />
        </div>
        <div className="space-y-2">
          <Label>Gatilho</Label>
          <Select value={trigger} onValueChange={setTrigger}>
            <SelectTrigger>
              <SelectValue placeholder="Quando iniciar..." />
            </SelectTrigger>
            <SelectContent>
              {availableTriggers.map((t) => (
                <SelectItem key={t.id} value={t.id}>
                  {t.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label>Descrição</Label>
        <Textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Descreva o objetivo desta sequência..."
          rows={2}
        />
      </div>

      <div className="flex items-center gap-3">
        <Switch checked={isActive} onCheckedChange={setIsActive} />
        <Label>Sequência ativa</Label>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Label className="text-base">Etapas da Sequência</Label>
          <Button variant="outline" size="sm" onClick={addStep} className="gap-2 bg-transparent">
            <Plus className="h-4 w-4" />
            Adicionar Etapa
          </Button>
        </div>

        {steps.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border p-8 text-center">
            <Mail className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">
              Nenhuma etapa adicionada. Clique em "Adicionar Etapa" para começar.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-start gap-3 rounded-lg border border-border bg-card p-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold text-sm">
                  {index + 1}
                </div>

                <div className="flex-1 space-y-3">
                  <div className="grid gap-3 md:grid-cols-3">
                    <div className="md:col-span-2">
                      <Label className="text-xs">Template de Email</Label>
                      <Select value={step.templateId} onValueChange={(v) => updateStep(index, { templateId: v })}>
                        <SelectTrigger className="mt-1">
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

                    <div className="flex gap-2">
                      <div className="flex-1">
                        <Label className="text-xs">Dias</Label>
                        <Input
                          type="number"
                          min={0}
                          value={step.delayDays}
                          onChange={(e) => updateStep(index, { delayDays: Number.parseInt(e.target.value) || 0 })}
                          className="mt-1"
                        />
                      </div>
                      <div className="flex-1">
                        <Label className="text-xs">Horas</Label>
                        <Input
                          type="number"
                          min={0}
                          max={23}
                          value={step.delayHours}
                          onChange={(e) => updateStep(index, { delayHours: Number.parseInt(e.target.value) || 0 })}
                          className="mt-1"
                        />
                      </div>
                    </div>
                  </div>

                  {(step.delayDays > 0 || step.delayHours > 0) && (
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      <span>
                        Enviado {step.delayDays > 0 && `${step.delayDays} dia(s)`}
                        {step.delayDays > 0 && step.delayHours > 0 && " e "}
                        {step.delayHours > 0 && `${step.delayHours} hora(s)`} após{" "}
                        {index === 0 ? "o gatilho" : "a etapa anterior"}
                      </span>
                    </div>
                  )}
                </div>

                <Button variant="ghost" size="icon" className="text-destructive" onClick={() => removeStep(index)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button onClick={handleSave} className="neon-glow">
          Salvar Sequência
        </Button>
      </div>
    </div>
  )
}
