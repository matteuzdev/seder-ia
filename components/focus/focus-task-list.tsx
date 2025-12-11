"use client"

import { useState } from "react"
import { useFocusTasks, useClients, useProjects, useServices, type FocusTask } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, GripVertical, Clock, Zap, CheckCircle2, Circle, PlayCircle } from "lucide-react"
import { cn } from "@/lib/utils"

interface FocusTaskListProps {
  onSelectTask: (task: FocusTask) => void
  selectedTaskId?: string
}

const priorityConfig = {
  low: { label: "Baixa", color: "text-muted-foreground", bg: "bg-muted" },
  medium: { label: "Média", color: "text-neon-cyan", bg: "bg-neon-cyan/10" },
  high: { label: "Alta", color: "text-neon-orange", bg: "bg-neon-orange/10" },
  critical: { label: "Crítica", color: "text-red-500", bg: "bg-red-500/10" },
}

const statusConfig = {
  backlog: { label: "Backlog", icon: Circle },
  todo: { label: "A Fazer", icon: Circle },
  "in-progress": { label: "Em Progresso", icon: PlayCircle },
  done: { label: "Concluído", icon: CheckCircle2 },
}

export function FocusTaskList({ onSelectTask, selectedTaskId }: FocusTaskListProps) {
  const { tasks, addTask, updateTaskStatus, deleteTask } = useFocusTasks()
  const { clients } = useClients()
  const { projects } = useProjects()
  const { services } = useServices()

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [newTask, setNewTask] = useState({
    title: "",
    priority: "medium" as FocusTask["priority"],
    status: "todo" as FocusTask["status"],
    clientId: "",
    projectId: "",
    serviceId: "",
    pomodorosEstimated: 2,
  })

  const handleAddTask = () => {
    if (!newTask.title) return
    addTask({
      title: newTask.title,
      priority: newTask.priority,
      status: newTask.status,
      clientId: newTask.clientId || undefined,
      projectId: newTask.projectId || undefined,
      serviceId: newTask.serviceId || undefined,
      pomodorosEstimated: newTask.pomodorosEstimated,
    })
    setNewTask({
      title: "",
      priority: "medium",
      status: "todo",
      clientId: "",
      projectId: "",
      serviceId: "",
      pomodorosEstimated: 2,
    })
    setIsDialogOpen(false)
  }

  const activeTasks = tasks.filter((t) => t.status !== "done")
  const doneTasks = tasks.filter((t) => t.status === "done")

  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-foreground">Tarefas de Foco</h3>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-2 neon-glow">
              <Plus className="h-4 w-4" />
              Nova
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nova Tarefa de Foco</DialogTitle>
              <DialogDescription>Adicione uma tarefa para sua sessão de foco</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="title">Título da Tarefa</Label>
                <Input
                  id="title"
                  placeholder="Ex: Revisar proposta do cliente"
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>Prioridade</Label>
                  <Select
                    value={newTask.priority}
                    onValueChange={(value: FocusTask["priority"]) => setNewTask({ ...newTask, priority: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Baixa</SelectItem>
                      <SelectItem value="medium">Média</SelectItem>
                      <SelectItem value="high">Alta</SelectItem>
                      <SelectItem value="critical">Crítica</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label>Pomodoros Estimados</Label>
                  <Select
                    value={newTask.pomodorosEstimated.toString()}
                    onValueChange={(value) => setNewTask({ ...newTask, pomodorosEstimated: Number.parseInt(value) })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[1, 2, 3, 4, 5, 6, 8].map((n) => (
                        <SelectItem key={n} value={n.toString()}>
                          {n} pomodoro{n > 1 ? "s" : ""}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid gap-2">
                <Label>Cliente (opcional)</Label>
                <Select value={newTask.clientId} onValueChange={(value) => setNewTask({ ...newTask, clientId: value })}>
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
              <div className="grid gap-2">
                <Label>Projeto (opcional)</Label>
                <Select
                  value={newTask.projectId}
                  onValueChange={(value) => setNewTask({ ...newTask, projectId: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um projeto" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Nenhum</SelectItem>
                    {projects.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label>Serviço (opcional)</Label>
                <Select
                  value={newTask.serviceId}
                  onValueChange={(value) => setNewTask({ ...newTask, serviceId: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um serviço" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Nenhum</SelectItem>
                    {services.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setIsDialogOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={handleAddTask} className="neon-glow">
                Adicionar
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Active Tasks */}
      <div className="space-y-2">
        {activeTasks.map((task) => {
          const priority = priorityConfig[task.priority]
          const status = statusConfig[task.status]
          const client = clients.find((c) => c.id === task.clientId)
          const project = projects.find((p) => p.id === task.projectId)

          return (
            <div
              key={task.id}
              onClick={() => onSelectTask(task)}
              className={cn(
                "group flex cursor-pointer items-center gap-3 rounded-lg border border-transparent p-3 transition-all hover:bg-muted/50",
                selectedTaskId === task.id && "border-primary bg-primary/5 neon-glow",
              )}
            >
              <GripVertical className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100" />
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  updateTaskStatus(task.id, task.status === "done" ? "todo" : "done")
                }}
                className="shrink-0"
              >
                <status.icon
                  className={cn(
                    "h-5 w-5 transition-colors",
                    task.status === "in-progress" ? "text-neon-cyan" : "text-muted-foreground hover:text-primary",
                  )}
                />
              </button>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-foreground">{task.title}</p>
                <div className="mt-1 flex items-center gap-2">
                  {client && <span className="text-xs text-muted-foreground">{client.name}</span>}
                  {project && (
                    <>
                      {client && <span className="text-xs text-muted-foreground">•</span>}
                      <span className="text-xs text-muted-foreground">{project.name}</span>
                    </>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  {task.pomodorosCompleted}/{task.pomodorosEstimated}
                </div>
                <Badge variant="outline" className={cn("text-xs", priority.bg, priority.color)}>
                  {priority.label}
                </Badge>
              </div>
            </div>
          )
        })}
      </div>

      {/* Completed Tasks */}
      {doneTasks.length > 0 && (
        <div className="mt-6">
          <p className="mb-2 text-sm font-medium text-muted-foreground">Concluídas ({doneTasks.length})</p>
          <div className="space-y-1">
            {doneTasks.slice(0, 3).map((task) => (
              <div key={task.id} className="flex items-center gap-3 rounded-lg p-2 opacity-60">
                <CheckCircle2 className="h-4 w-4 text-neon-green" />
                <span className="flex-1 truncate text-sm line-through">{task.title}</span>
                <Zap className="h-3 w-3 text-neon-green" />
              </div>
            ))}
          </div>
        </div>
      )}

      {tasks.length === 0 && (
        <div className="py-8 text-center">
          <p className="text-sm text-muted-foreground">Nenhuma tarefa ainda. Adicione sua primeira tarefa!</p>
        </div>
      )}
    </div>
  )
}
