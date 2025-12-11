"use client"

import type React from "react"

import { useState } from "react"
import { useProjects, useClients, type Project } from "@/lib/store"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Calendar, Building2, GripVertical } from "lucide-react"
import { cn } from "@/lib/utils"
import Link from "next/link"

const phases: { id: Project["phase"]; label: string; color: string }[] = [
  { id: "discovery", label: "Descoberta", color: "border-neon-purple/50 bg-neon-purple/5" },
  { id: "proposal", label: "Proposta", color: "border-neon-cyan/50 bg-neon-cyan/5" },
  { id: "development", label: "Desenvolvimento", color: "border-neon-green/50 bg-neon-green/5" },
  { id: "implementation", label: "Implementação", color: "border-neon-orange/50 bg-neon-orange/5" },
  { id: "post-sale", label: "Pós-Venda", color: "border-muted bg-muted/5" },
]

const phaseColors = {
  discovery: "bg-neon-purple text-neon-purple",
  proposal: "bg-neon-cyan text-neon-cyan",
  development: "bg-neon-green text-neon-green",
  implementation: "bg-neon-orange text-neon-orange",
  "post-sale": "bg-muted-foreground text-muted-foreground",
}

export function ProjectKanban() {
  const { projects, updateProjectPhase } = useProjects()
  const { clients } = useClients()
  const [draggedProject, setDraggedProject] = useState<string | null>(null)

  const handleDragStart = (projectId: string) => {
    setDraggedProject(projectId)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = (phaseId: Project["phase"]) => {
    if (draggedProject) {
      updateProjectPhase(draggedProject, phaseId)
      setDraggedProject(null)
    }
  }

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {phases.map((phase) => {
        const phaseProjects = projects.filter((p) => p.phase === phase.id)

        return (
          <div
            key={phase.id}
            onDragOver={handleDragOver}
            onDrop={() => handleDrop(phase.id)}
            className={cn("min-h-[400px] w-72 shrink-0 rounded-2xl border-2 p-4 transition-all", phase.color)}
          >
            {/* Column Header */}
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className={cn("h-3 w-3 rounded-full", phaseColors[phase.id].split(" ")[0])} />
                <span className="font-semibold text-foreground">{phase.label}</span>
              </div>
              <Badge variant="secondary" className="text-xs">
                {phaseProjects.length}
              </Badge>
            </div>

            {/* Cards */}
            <div className="space-y-3">
              {phaseProjects.map((project) => {
                const client = clients.find((c) => c.id === project.clientId)
                const totalTasks = project.deliverables.reduce((acc, d) => acc + d.tasks.length, 0)
                const completedTasks = project.deliverables.reduce(
                  (acc, d) => acc + d.tasks.filter((t) => t.status === "done").length,
                  0,
                )

                return (
                  <div
                    key={project.id}
                    draggable
                    onDragStart={() => handleDragStart(project.id)}
                    className={cn(
                      "group cursor-grab rounded-xl border border-border bg-card p-4 transition-all hover:border-primary/30 hover:shadow-lg active:cursor-grabbing",
                      draggedProject === project.id && "opacity-50 rotate-2 scale-105",
                    )}
                  >
                    {/* Drag Handle */}
                    <div className="mb-3 flex items-center justify-between">
                      <GripVertical className="h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                      <Badge variant="outline" className="text-xs">
                        {project.serviceType.split(" ")[0]}
                      </Badge>
                    </div>

                    {/* Project Name */}
                    <Link href={`/projects/${project.id}`} className="block">
                      <h4 className="font-semibold text-foreground transition-colors hover:text-primary">
                        {project.name}
                      </h4>
                    </Link>

                    {/* Client */}
                    {client && (
                      <div className="mt-2 flex items-center gap-1 text-sm text-muted-foreground">
                        <Building2 className="h-3 w-3" />
                        <span>{client.name}</span>
                      </div>
                    )}

                    {/* Progress */}
                    <div className="mt-4">
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Progresso</span>
                        <span className={cn("font-medium", phaseColors[phase.id].split(" ")[1])}>
                          {project.progress}%
                        </span>
                      </div>
                      <Progress value={project.progress} className="h-2" />
                    </div>

                    {/* Stats */}
                    <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <span>
                          {completedTasks}/{totalTasks} tarefas
                        </span>
                      </div>
                      {project.deadline && (
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          <span>{new Date(project.deadline).toLocaleDateString("pt-BR")}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>

            {phaseProjects.length === 0 && (
              <div className="flex h-32 items-center justify-center rounded-xl border-2 border-dashed border-border">
                <p className="text-sm text-muted-foreground">Arraste projetos aqui</p>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
