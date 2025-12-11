"use client"

import { useState } from "react"
import { Sidebar } from "@/components/sidebar"
import { useServices, type Service } from "@/lib/store"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Bot, Settings2, Globe, Zap, CheckCircle2, Code2, Plus, MoreVertical, Pencil, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"

const categoryIcons = {
  "ai-agents": Bot,
  "custom-systems": Settings2,
  websites: Globe,
  automations: Zap,
}

const categoryColors = {
  "ai-agents": "bg-neon-cyan/10 text-neon-cyan border-neon-cyan/30",
  "custom-systems": "bg-neon-purple/10 text-neon-purple border-neon-purple/30",
  websites: "bg-neon-green/10 text-neon-green border-neon-green/30",
  automations: "bg-neon-orange/10 text-neon-orange border-neon-orange/30",
}

const categoryLabels = {
  "ai-agents": "Agentes IA",
  "custom-systems": "Sistemas Personalizados",
  websites: "Websites",
  automations: "Automações",
}

export default function ServicesPage() {
  const { services, addService, updateService, deleteService } = useServices()
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [editingService, setEditingService] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "ai-agents" as Service["category"],
    problemsInput: "",
    technologiesInput: "",
  })

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      category: "ai-agents",
      problemsInput: "",
      technologiesInput: "",
    })
  }

  const handleAdd = () => {
    if (!formData.name) return
    addService({
      name: formData.name,
      description: formData.description,
      category: formData.category,
      problems: formData.problemsInput.split("\n").filter((p) => p.trim()),
      technologies: formData.technologiesInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    })
    resetForm()
    setIsAddOpen(false)
  }

  const handleEdit = () => {
    if (!editingService || !formData.name) return
    updateService(editingService, {
      name: formData.name,
      description: formData.description,
      category: formData.category,
      problems: formData.problemsInput.split("\n").filter((p) => p.trim()),
      technologies: formData.technologiesInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    })
    resetForm()
    setEditingService(null)
    setIsEditOpen(false)
  }

  const handleDelete = (id: string) => {
    if (confirm("Tem certeza que deseja excluir este serviço?")) {
      deleteService(id)
    }
  }

  const openEditDialog = (serviceId: string) => {
    const service = services.find((s) => s.id === serviceId)
    if (!service) return

    setEditingService(serviceId)
    setFormData({
      name: service.name,
      description: service.description,
      category: service.category,
      problemsInput: service.problems.join("\n"),
      technologiesInput: service.technologies.join(", "),
    })
    setIsEditOpen(true)
  }

  const ServiceForm = () => (
    <div className="space-y-4 pt-4">
      <div>
        <Label>Nome do Serviço</Label>
        <Input
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="Ex: Chatbot com IA para Atendimento"
          className="mt-1"
        />
      </div>
      <div>
        <Label>Descrição</Label>
        <Textarea
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Descreva o serviço..."
          className="mt-1"
        />
      </div>
      <div>
        <Label>Categoria</Label>
        <Select
          value={formData.category}
          onValueChange={(v: Service["category"]) => setFormData({ ...formData, category: v })}
        >
          <SelectTrigger className="mt-1">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ai-agents">Agentes IA</SelectItem>
            <SelectItem value="custom-systems">Sistemas Personalizados</SelectItem>
            <SelectItem value="websites">Websites</SelectItem>
            <SelectItem value="automations">Automações</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label>Problemas que Resolve (um por linha)</Label>
        <Textarea
          value={formData.problemsInput}
          onChange={(e) => setFormData({ ...formData, problemsInput: e.target.value })}
          placeholder="Ex: Recepcionista sobrecarregada&#10;Atendimento fora do horário&#10;Perda de leads"
          className="mt-1"
          rows={4}
        />
      </div>
      <div>
        <Label>Tecnologias (separadas por vírgula)</Label>
        <Input
          value={formData.technologiesInput}
          onChange={(e) => setFormData({ ...formData, technologiesInput: e.target.value })}
          placeholder="Ex: OpenAI, n8n, WhatsApp API"
          className="mt-1"
        />
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />

      <main className="pl-64">
        {/* Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/95 px-8 backdrop-blur">
          <div>
            <h1 className="text-xl font-bold text-foreground">Catálogo de Serviços</h1>
            <p className="text-sm text-muted-foreground">Seus entregáveis padronizados para o setor de saúde</p>
          </div>
          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2 neon-glow">
                <Plus className="h-4 w-4" />
                Novo Serviço
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border">
              <DialogHeader>
                <DialogTitle>Adicionar Serviço</DialogTitle>
              </DialogHeader>
              <ServiceForm />
              <DialogFooter>
                <Button variant="ghost" onClick={() => setIsAddOpen(false)}>
                  Cancelar
                </Button>
                <Button onClick={handleAdd}>Adicionar</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </header>

        {/* Content */}
        <div className="p-8">
          <div className="grid gap-6 md:grid-cols-2">
            {services.map((service) => {
              const Icon = categoryIcons[service.category]
              const colorClass = categoryColors[service.category]

              return (
                <div
                  key={service.id}
                  className="group rounded-2xl border border-border bg-card p-6 transition-all hover:border-primary/50 hover:neon-glow"
                >
                  <div className="flex items-start gap-4">
                    <div className={cn("flex h-12 w-12 items-center justify-center rounded-xl", colorClass)}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <h3 className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
                          {service.name}
                        </h3>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => openEditDialog(service.id)}>
                              <Pencil className="h-4 w-4 mr-2" />
                              Editar
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleDelete(service.id)}
                              className="text-neon-red focus:text-neon-red"
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Excluir
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                      <p className="mt-2 text-sm text-muted-foreground">{service.description}</p>
                    </div>
                  </div>

                  {/* Problems Solved */}
                  <div className="mt-6">
                    <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                      <CheckCircle2 className="h-4 w-4 text-neon-green" />
                      Problemas que Resolve
                    </div>
                    <div className="mt-3 space-y-2">
                      {service.problems.map((problem, i) => (
                        <div key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                          <span className="h-1.5 w-1.5 rounded-full bg-neon-green" />
                          {problem}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Technologies */}
                  <div className="mt-6 border-t border-border pt-4">
                    <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                      <Code2 className="h-4 w-4 text-primary" />
                      Tecnologias Utilizadas
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {service.technologies.map((tech, i) => (
                        <Badge key={i} variant="outline" className="bg-secondary">
                          {tech}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {services.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-center rounded-2xl border border-dashed border-border">
              <Bot className="h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-semibold text-foreground">Nenhum serviço cadastrado</h3>
              <p className="mt-1 text-sm text-muted-foreground">Comece adicionando seus serviços</p>
              <Button className="mt-4" onClick={() => setIsAddOpen(true)}>
                Adicionar Serviço
              </Button>
            </div>
          )}
        </div>
      </main>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="bg-card border-border">
          <DialogHeader>
            <DialogTitle>Editar Serviço</DialogTitle>
          </DialogHeader>
          <ServiceForm />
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
