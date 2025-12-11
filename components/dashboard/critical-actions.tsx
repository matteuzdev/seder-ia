"use client"

import { useFocusTasks, useClients, useProjects } from "@/lib/store"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { AlertCircle, ArrowRight, Sparkles } from "lucide-react"
import confetti from "canvas-confetti"

const priorityColors = {
  critical: "bg-neon-red/20 text-neon-red border-neon-red/30",
  high: "bg-neon-orange/20 text-neon-orange border-neon-orange/30",
  medium: "bg-neon-cyan/20 text-neon-cyan border-neon-cyan/30",
  low: "bg-muted text-muted-foreground border-border",
}

export function CriticalActions() {
  const { tasks, updateTask } = useFocusTasks()
  const { clients } = useClients()
  const { projects } = useProjects()

  const criticalTasks =
    tasks
      ?.filter((t) => t.status !== "done" && (t.priority === "critical" || t.priority === "high"))
      .map((t) => ({
        ...t,
        clientName: clients?.find((c) => c.id === t.clientId)?.name || "",
        projectName: projects?.find((p) => p.id === t.projectId)?.name || "",
      }))
      .slice(0, 5) || []

  const handleToggle = (taskId: string, currentStatus: string) => {
    const newStatus = currentStatus === "done" ? "todo" : "done"
    updateTask(taskId, { status: newStatus, completedAt: newStatus === "done" ? new Date() : undefined })

    if (newStatus === "done") {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 },
        colors: ["#00ffc8", "#00d4ff", "#a855f7"],
      })
    }
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="flex items-center gap-2">
        <AlertCircle className="h-5 w-5 text-neon-orange" />
        <h3 className="text-lg font-semibold text-foreground">Próximas Ações Críticas</h3>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">Tarefas prioritárias para manter o foco</p>

      <div className="mt-6 space-y-3">
        {criticalTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-neon-green/20">
              <Sparkles className="h-6 w-6 text-neon-green" />
            </div>
            <p className="mt-3 text-sm font-medium text-foreground">Tudo em dia!</p>
            <p className="text-xs text-muted-foreground">Adicione tarefas críticas na Zona de Foco</p>
          </div>
        ) : (
          criticalTasks.map((task) => (
            <div
              key={task.id}
              className={cn(
                "group flex items-start gap-3 rounded-lg border bg-secondary/50 p-4 transition-all hover:bg-secondary",
                task.status === "done" && "opacity-50",
              )}
            >
              <Checkbox
                checked={task.status === "done"}
                onCheckedChange={() => handleToggle(task.id, task.status)}
                className="mt-1"
              />
              <div className="flex-1 min-w-0">
                <p className={cn("font-medium text-foreground", task.status === "done" && "line-through")}>
                  {task.title}
                </p>
                {(task.clientName || task.projectName) && (
                  <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                    {task.clientName && <span className="truncate">{task.clientName}</span>}
                    {task.clientName && task.projectName && <ArrowRight className="h-3 w-3" />}
                    {task.projectName && <span className="truncate">{task.projectName}</span>}
                  </div>
                )}
              </div>
              <Badge variant="outline" className={priorityColors[task.priority]}>
                {task.priority === "critical" ? "Crítico" : "Alta"}
              </Badge>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
