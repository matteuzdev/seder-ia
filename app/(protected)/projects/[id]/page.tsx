"use client"

import { use, useState } from "react"
import { Sidebar } from "@/components/sidebar"
import { useProjects, useClients, useServices, type Task, type Deliverable } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"
import {
  ArrowLeft,
  Calendar,
  Clock,
  CheckCircle2,
  Circle,
  PlayCircle,
  Building2,
  Plus,
  MoreVertical,
  Pencil,
  Trash2,
} from "lucide-react"
import Link from "next/link"

const phaseLabels = {
  discovery: { label: "Descoberta", color: "bg-neon-purple/20 text-neon-purple border-neon-purple/30" },
  proposal: { label: "Proposta", color: "bg-neon-cyan/20 text-neon-cyan border-neon-cyan/30" },
  development: { label: "Desenvolvimento", color: "bg-neon-green/20 text-neon-green border-neon-green/30" },
  implementation: { label: "Implementação", color: "bg-neon-orange/20 text-neon-orange border-neon-orange/30" },
  "post-sale": { label: "Pós-Venda", color: "bg-muted text-muted-foreground border-border" },
}

const priorityColors = {
  critical: "text-neon-red",
  high: "text-neon-orange",
  medium: "text-neon-cyan",
  low: "text-muted-foreground",
}

const priorityLabels = {
  critical: "Crítico",
  high: "Alta",
  medium: "Média",
  low: "Baixa",
}

const statusIcons = {
  todo: Circle,
  "in-progress": PlayCircle,
  done: CheckCircle2,
}

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const {
    projects,
    updateTaskStatus,
    addDeliverable,
    updateDeliverable,
    deleteDeliverable,
    addTask,
    updateTask,
    deleteTask,
  } = useProjects()
  const { clients } = useClients()
  const { services } = useServices()

  const [isAddDeliverableOpen, setIsAddDeliverableOpen] = useState(false)
  const [isEditDeliverableOpen, setIsEditDeliverableOpen] = useState(false)
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false)
  const [isEditTaskOpen, setIsEditTaskOpen] = useState(false)
  const [selectedDeliverable, setSelectedDeliverable] = useState<Deliverable | null>(null)
  const [selectedTask, setSelectedTask] = useState<{ task: Task; deliverableId: string } | null>(null)

  const [newDeliverable, setNewDeliverable] = useState({ title: "", description: "" })
  const [newTask, setNewTask] = useState({ title: "", priority: "medium" as Task["priority"], deliverableId: "" })

  const project = projects.find((p) => p.id === id)
  const client = project ? clients.find((c) => c.id === project.clientId) : null

  if (!project) {
    return (
      <div className="min-h-screen bg-background">
        <Sidebar />
        <main className="pl-64 flex items-center justify-center min-h-screen">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-foreground">Projeto não encontrado</h2>
            <Link href="/projects">
              <Button className="mt-4">Voltar para Projetos</Button>
            </Link>
          </div>
        </main>
      </div>
    )
  }

  const phase = phaseLabels[project.phase]
  const totalTasks = project.deliverables.reduce((acc, d) => acc + d.tasks.length, 0)
  const completedTasks = project.deliverables.reduce(
    (acc, d) => acc + d.tasks.filter((t) => t.status === "done").length,
    0,
  )

  const handleTaskToggle = (deliverableId: string, taskId: string, currentStatus: string) => {
    const newStatus = currentStatus === "done" ? "todo" : "done"
    updateTaskStatus(project.id, deliverableId, taskId, newStatus)
  }

  const handleAddDeliverable = () => {
    if (!newDeliverable.title) return
    addDeliverable(project.id, {
      title: newDeliverable.title,
      description: newDeliverable.description,
    })
    setNewDeliverable({ title: "", description: "" })
    setIsAddDeliverableOpen(false)
  }

  const handleEditDeliverable = () => {
    if (!selectedDeliverable || !newDeliverable.title) return
    updateDeliverable(project.id, selectedDeliverable.id, {
      title: newDeliverable.title,
      description: newDeliverable.description,
    })
    setNewDeliverable({ title: "", description: "" })
    setSelectedDeliverable(null)
    setIsEditDeliverableOpen(false)
  }

  const handleDeleteDeliverable = (deliverableId: string) => {
    if (confirm("Tem certeza que deseja excluir este entregável e todas as suas tarefas?")) {
      deleteDeliverable(project.id, deliverableId)
    }
  }

  const handleAddTask = () => {
    if (!newTask.title || !newTask.deliverableId) return
    addTask(project.id, newTask.deliverableId, {
      title: newTask.title,
      priority: newTask.priority,
    })
    setNewTask({ title: "", priority: "medium", deliverableId: "" })
    setIsAddTaskOpen(false)
  }

  const handleEditTask = () => {
    if (!selectedTask || !newTask.title) return
    updateTask(project.id, selectedTask.deliverableId, selectedTask.task.id, {
      title: newTask.title,
      priority: newTask.priority,
    })
    setNewTask({ title: "", priority: "medium", deliverableId: "" })
    setSelectedTask(null)
    setIsEditTaskOpen(false)
  }

  const handleDeleteTask = (deliverableId: string, taskId: string) => {
    if (confirm("Tem certeza que deseja excluir esta tarefa?")) {
      deleteTask(project.id, deliverableId, taskId)
    }
  }

  const openEditDeliverable = (deliverable: Deliverable) => {
    setSelectedDeliverable(deliverable)
    setNewDeliverable({ title: deliverable.title, description: deliverable.description })
    setIsEditDeliverableOpen(true)
  }

  const openEditTask = (task: Task, deliverableId: string) => {
    setSelectedTask({ task, deliverableId })
    setNewTask({ title: task.title, priority: task.priority, deliverableId })
    setIsEditTaskOpen(true)
  }

  const openAddTask = (deliverableId: string) => {
    setNewTask({ title: "", priority: "medium", deliverableId })
    setIsAddTaskOpen(true)
  }

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />

      <main className="pl-64">
        {/* Header */}
        <header className="sticky top-0 z-30 border-b border-border bg-background/95 px-8 py-4 backdrop-blur">
          <Link
            href="/projects"
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar para Projetos
          </Link>

          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-foreground">{project.name}</h1>
                <Badge variant="outline" className={phase.color}>
                  {phase.label}
                </Badge>
              </div>
              <div className="mt-2 flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4" />
                  <span>{client?.name || "Cliente"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <span>Início: {new Date(project.startDate).toLocaleDateString("pt-BR")}</span>
                </div>
                {project.deadline && (
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    <span>Prazo: {new Date(project.deadline).toLocaleDateString("pt-BR")}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Progress Overview */}
          <div className="mt-6 grid grid-cols-4 gap-6">
            <div className="rounded-lg bg-card border border-border p-4">
              <p className="text-sm text-muted-foreground">Progresso Geral</p>
              <div className="mt-2 flex items-center gap-3">
                <span className="text-2xl font-bold text-primary">{project.progress}%</span>
                <Progress value={project.progress} className="flex-1 h-2" />
              </div>
            </div>
            <div className="rounded-lg bg-card border border-border p-4">
              <p className="text-sm text-muted-foreground">Entregáveis</p>
              <p className="mt-1 text-2xl font-bold text-foreground">{project.deliverables.length}</p>
            </div>
            <div className="rounded-lg bg-card border border-border p-4">
              <p className="text-sm text-muted-foreground">Tarefas</p>
              <p className="mt-1 text-2xl font-bold text-foreground">
                <span className="text-neon-green">{completedTasks}</span>/{totalTasks}
              </p>
            </div>
            <div className="rounded-lg bg-card border border-border p-4">
              <p className="text-sm text-muted-foreground">Tipo de Serviço</p>
              <p className="mt-1 text-sm font-medium text-foreground">{project.serviceType}</p>
            </div>
          </div>
        </header>

        {/* Deliverables */}
        <div className="p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-foreground">Entregáveis e Tarefas</h2>
            <Dialog open={isAddDeliverableOpen} onOpenChange={setIsAddDeliverableOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2 neon-glow">
                  <Plus className="h-4 w-4" />
                  Novo Entregável
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-card border-border">
                <DialogHeader>
                  <DialogTitle>Adicionar Entregável</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-4">
                  <div>
                    <Label>Título</Label>
                    <Input
                      value={newDeliverable.title}
                      onChange={(e) => setNewDeliverable({ ...newDeliverable, title: e.target.value })}
                      placeholder="Ex: Design e Wireframe"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>Descrição</Label>
                    <Textarea
                      value={newDeliverable.description}
                      onChange={(e) => setNewDeliverable({ ...newDeliverable, description: e.target.value })}
                      placeholder="Descreva o entregável..."
                      className="mt-1"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="ghost" onClick={() => setIsAddDeliverableOpen(false)}>
                    Cancelar
                  </Button>
                  <Button onClick={handleAddDeliverable}>Adicionar</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          <div className="space-y-6">
            {project.deliverables.map((deliverable) => (
              <div key={deliverable.id} className="rounded-2xl border border-border bg-card p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-semibold text-foreground">{deliverable.title}</h3>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start">
                          <DropdownMenuItem onClick={() => openEditDeliverable(deliverable)}>
                            <Pencil className="h-4 w-4 mr-2" />
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleDeleteDeliverable(deliverable.id)}
                            className="text-neon-red focus:text-neon-red"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Excluir
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{deliverable.description}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-primary">{deliverable.progress}%</span>
                    <div className="w-24">
                      <Progress value={deliverable.progress} className="h-2" />
                    </div>
                  </div>
                </div>

                {/* Tasks */}
                <div className="mt-6 space-y-2">
                  {deliverable.tasks.map((task) => {
                    const StatusIcon = statusIcons[task.status]
                    return (
                      <div
                        key={task.id}
                        className={cn(
                          "flex items-center gap-3 rounded-lg border border-border bg-secondary/50 p-3 transition-all group",
                          task.status === "done" && "opacity-60",
                        )}
                      >
                        <Checkbox
                          checked={task.status === "done"}
                          onCheckedChange={() => handleTaskToggle(deliverable.id, task.id, task.status)}
                        />
                        <StatusIcon
                          className={cn(
                            "h-4 w-4",
                            task.status === "done"
                              ? "text-neon-green"
                              : task.status === "in-progress"
                                ? "text-neon-cyan"
                                : "text-muted-foreground",
                          )}
                        />
                        <span
                          className={cn(
                            "flex-1 text-sm",
                            task.status === "done" && "line-through text-muted-foreground",
                          )}
                        >
                          {task.title}
                        </span>
                        <span className={cn("text-xs font-medium", priorityColors[task.priority])}>
                          {priorityLabels[task.priority]}
                        </span>
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => openEditTask(task, deliverable.id)}
                          >
                            <Pencil className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 text-neon-red hover:text-neon-red"
                            onClick={() => handleDeleteTask(deliverable.id, task.id)}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    )
                  })}

                  <Button
                    variant="ghost"
                    className="w-full justify-start gap-2 text-muted-foreground hover:text-foreground border border-dashed border-border"
                    onClick={() => openAddTask(deliverable.id)}
                  >
                    <Plus className="h-4 w-4" />
                    Adicionar tarefa
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {project.deliverables.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-center rounded-2xl border border-dashed border-border">
              <p className="text-muted-foreground">Nenhum entregável cadastrado</p>
              <Button className="mt-4" onClick={() => setIsAddDeliverableOpen(true)}>
                Adicionar Entregável
              </Button>
            </div>
          )}
        </div>
      </main>

      <Dialog open={isEditDeliverableOpen} onOpenChange={setIsEditDeliverableOpen}>
        <DialogContent className="bg-card border-border">
          <DialogHeader>
            <DialogTitle>Editar Entregável</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div>
              <Label>Título</Label>
              <Input
                value={newDeliverable.title}
                onChange={(e) => setNewDeliverable({ ...newDeliverable, title: e.target.value })}
                className="mt-1"
              />
            </div>
            <div>
              <Label>Descrição</Label>
              <Textarea
                value={newDeliverable.description}
                onChange={(e) => setNewDeliverable({ ...newDeliverable, description: e.target.value })}
                className="mt-1"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsEditDeliverableOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleEditDeliverable}>Salvar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isAddTaskOpen} onOpenChange={setIsAddTaskOpen}>
        <DialogContent className="bg-card border-border">
          <DialogHeader>
            <DialogTitle>Adicionar Tarefa</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div>
              <Label>Título</Label>
              <Input
                value={newTask.title}
                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                placeholder="Ex: Criar wireframe inicial"
                className="mt-1"
              />
            </div>
            <div>
              <Label>Prioridade</Label>
              <Select
                value={newTask.priority}
                onValueChange={(v: Task["priority"]) => setNewTask({ ...newTask, priority: v })}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Baixa</SelectItem>
                  <SelectItem value="medium">Média</SelectItem>
                  <SelectItem value="high">Alta</SelectItem>
                  <SelectItem value="critical">Crítico</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsAddTaskOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleAddTask}>Adicionar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isEditTaskOpen} onOpenChange={setIsEditTaskOpen}>
        <DialogContent className="bg-card border-border">
          <DialogHeader>
            <DialogTitle>Editar Tarefa</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div>
              <Label>Título</Label>
              <Input
                value={newTask.title}
                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                className="mt-1"
              />
            </div>
            <div>
              <Label>Prioridade</Label>
              <Select
                value={newTask.priority}
                onValueChange={(v: Task["priority"]) => setNewTask({ ...newTask, priority: v })}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Baixa</SelectItem>
                  <SelectItem value="medium">Média</SelectItem>
                  <SelectItem value="high">Alta</SelectItem>
                  <SelectItem value="critical">Crítico</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsEditTaskOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleEditTask}>Salvar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
