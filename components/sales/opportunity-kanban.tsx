"use client"

import type React from "react"

import { useState } from "react"
import { useOpportunities, useClients, type Opportunity } from "@/lib/store"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import {
  Plus,
  GripVertical,
  DollarSign,
  Percent,
  Calendar,
  Building2,
  MoreVertical,
  Pencil,
  Trash2,
} from "lucide-react"

const stages: { id: Opportunity["stage"]; label: string; color: string }[] = [
  { id: "lead", label: "Lead", color: "bg-muted-foreground/20" },
  { id: "qualified", label: "Qualificado", color: "bg-neon-purple/20" },
  { id: "proposal", label: "Proposta", color: "bg-neon-orange/20" },
  { id: "negotiation", label: "Negociação", color: "bg-primary/20" },
  { id: "closed-won", label: "Ganho", color: "bg-neon-green/20" },
  { id: "closed-lost", label: "Perdido", color: "bg-destructive/20" },
]

export function OpportunityKanban() {
  const { opportunities, addOpportunity, updateOpportunity, updateStage, deleteOpportunity, totalPipeline } =
    useOpportunities()
  const { clients } = useClients()
  const [draggedId, setDraggedId] = useState<string | null>(null)
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [editingOpp, setEditingOpp] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    title: "",
    clientId: "none",
    value: 0,
    probability: 50,
    source: "",
    notes: "",
    nextAction: "",
  })

  const handleDragStart = (e: React.DragEvent, id: string) => {
    setDraggedId(id)
    e.dataTransfer.effectAllowed = "move"
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = "move"
  }

  const handleDrop = (e: React.DragEvent, stage: Opportunity["stage"]) => {
    e.preventDefault()
    if (draggedId) {
      updateStage(draggedId, stage)
      setDraggedId(null)
    }
  }

  const resetForm = () => {
    setFormData({ title: "", clientId: "none", value: 0, probability: 50, source: "", notes: "", nextAction: "" })
  }

  const handleAdd = () => {
    if (formData.title) {
      addOpportunity({
        ...formData,
        stage: "lead",
        clientId: formData.clientId === "none" ? undefined : formData.clientId,
      })
      resetForm()
      setIsAddOpen(false)
    }
  }

  const handleEdit = () => {
    if (!editingOpp || !formData.title) return
    updateOpportunity(editingOpp, {
      title: formData.title,
      clientId: formData.clientId === "none" ? undefined : formData.clientId,
      value: formData.value,
      probability: formData.probability,
      source: formData.source,
      notes: formData.notes,
      nextAction: formData.nextAction,
    })
    resetForm()
    setEditingOpp(null)
    setIsEditOpen(false)
  }

  const handleDelete = (id: string) => {
    if (confirm("Tem certeza que deseja excluir esta oportunidade?")) {
      deleteOpportunity(id)
    }
  }

  const openEditDialog = (oppId: string) => {
    const opp = opportunities.find((o) => o.id === oppId)
    if (!opp) return

    setEditingOpp(oppId)
    setFormData({
      title: opp.title,
      clientId: opp.clientId || "none",
      value: opp.value,
      probability: opp.probability,
      source: opp.source || "",
      notes: opp.notes || "",
      nextAction: opp.nextAction || "",
    })
    setIsEditOpen(true)
  }

  const getStageValue = (stage: Opportunity["stage"]) => {
    return opportunities.filter((o) => o.stage === stage).reduce((acc, o) => acc + o.value * (o.probability / 100), 0)
  }

  const OpportunityForm = () => (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>Título</Label>
        <Input
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          placeholder="Ex: Chatbot para Clínica X"
        />
      </div>
      <div className="space-y-2">
        <Label>Cliente (opcional)</Label>
        <Select value={formData.clientId} onValueChange={(v) => setFormData({ ...formData, clientId: v })}>
          <SelectTrigger>
            <SelectValue placeholder="Selecione um cliente" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">Nenhum</SelectItem>
            {clients.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Valor (R$)</Label>
          <Input
            type="number"
            value={formData.value}
            onChange={(e) => setFormData({ ...formData, value: Number(e.target.value) })}
          />
        </div>
        <div className="space-y-2">
          <Label>Probabilidade (%)</Label>
          <Input
            type="number"
            min={0}
            max={100}
            value={formData.probability}
            onChange={(e) => setFormData({ ...formData, probability: Number(e.target.value) })}
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label>Origem</Label>
        <Input
          value={formData.source}
          onChange={(e) => setFormData({ ...formData, source: e.target.value })}
          placeholder="Ex: Indicação, LinkedIn, Site"
        />
      </div>
      <div className="space-y-2">
        <Label>Próxima Ação</Label>
        <Input
          value={formData.nextAction}
          onChange={(e) => setFormData({ ...formData, nextAction: e.target.value })}
          placeholder="Ex: Enviar proposta, Agendar reunião"
        />
      </div>
      <div className="space-y-2">
        <Label>Notas</Label>
        <Textarea
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          placeholder="Informações relevantes sobre a oportunidade"
        />
      </div>
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Pipeline Summary */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Pipeline Total</p>
          <p className="text-2xl font-bold text-primary">R$ {totalPipeline.toLocaleString("pt-BR")}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Oportunidades Ativas</p>
          <p className="text-2xl font-bold text-foreground">
            {opportunities.filter((o) => !["closed-won", "closed-lost"].includes(o.stage)).length}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Ganhos este mês</p>
          <p className="text-2xl font-bold text-neon-green">
            R${" "}
            {opportunities
              .filter((o) => o.stage === "closed-won")
              .reduce((acc, o) => acc + o.value, 0)
              .toLocaleString("pt-BR")}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Taxa de Conversão</p>
          <p className="text-2xl font-bold text-neon-orange">
            {opportunities.length > 0
              ? Math.round(
                  (opportunities.filter((o) => o.stage === "closed-won").length /
                    opportunities.filter((o) => ["closed-won", "closed-lost"].includes(o.stage)).length || 1) * 100,
                )
              : 0}
            %
          </p>
        </div>
      </div>

      {/* Add Button */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogTrigger asChild>
          <Button className="gap-2 neon-glow">
            <Plus className="h-4 w-4" />
            Nova Oportunidade
          </Button>
        </DialogTrigger>
        <DialogContent className="bg-card border-border">
          <DialogHeader>
            <DialogTitle>Nova Oportunidade</DialogTitle>
          </DialogHeader>
          <OpportunityForm />
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsAddOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleAdd}>Criar Oportunidade</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Kanban Board */}
      <div className="flex gap-4 overflow-x-auto pb-4">
        {stages.map((stage) => {
          const stageOpps = opportunities.filter((o) => o.stage === stage.id)
          const stageValue = getStageValue(stage.id)

          return (
            <div
              key={stage.id}
              className="min-w-[280px] flex-shrink-0"
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, stage.id)}
            >
              <div className={cn("rounded-t-xl p-3", stage.color)}>
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-foreground">{stage.label}</h3>
                  <Badge variant="secondary">{stageOpps.length}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">R$ {stageValue.toLocaleString("pt-BR")}</p>
              </div>

              <div className="min-h-[400px] space-y-3 rounded-b-xl border border-t-0 border-border bg-card/50 p-3">
                {stageOpps.map((opp) => {
                  const client = clients.find((c) => c.id === opp.clientId)
                  return (
                    <div
                      key={opp.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, opp.id)}
                      className={cn(
                        "cursor-grab rounded-lg border border-border bg-card p-3 transition-all hover:border-primary/50 group",
                        draggedId === opp.id && "opacity-50",
                      )}
                    >
                      <div className="flex items-start gap-2">
                        <GripVertical className="mt-0.5 h-4 w-4 flex-shrink-0 text-muted-foreground" />
                        <div className="flex-1 space-y-2">
                          <div className="flex items-start justify-between">
                            <p className="font-medium text-foreground">{opp.title}</p>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                  <MoreVertical className="h-3 w-3" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => openEditDialog(opp.id)}>
                                  <Pencil className="h-4 w-4 mr-2" />
                                  Editar
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleDelete(opp.id)}
                                  className="text-neon-red focus:text-neon-red"
                                >
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  Excluir
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                          {client && (
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Building2 className="h-3 w-3" />
                              {client.name}
                            </div>
                          )}
                          <div className="flex flex-wrap gap-2">
                            <Badge variant="outline" className="gap-1 text-xs">
                              <DollarSign className="h-3 w-3" />
                              R$ {opp.value.toLocaleString("pt-BR")}
                            </Badge>
                            <Badge variant="outline" className="gap-1 text-xs">
                              <Percent className="h-3 w-3" />
                              {opp.probability}%
                            </Badge>
                          </div>
                          {opp.nextAction && (
                            <div className="flex items-center gap-1 text-xs text-primary">
                              <Calendar className="h-3 w-3" />
                              {opp.nextAction}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="bg-card border-border">
          <DialogHeader>
            <DialogTitle>Editar Oportunidade</DialogTitle>
          </DialogHeader>
          <OpportunityForm />
          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => {
                setIsEditOpen(false)
                resetForm()
              }}
            >
              Cancelar
            </Button>
            <Button onClick={handleEdit}>Salvar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
