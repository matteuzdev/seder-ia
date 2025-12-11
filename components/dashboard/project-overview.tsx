"use client"

import { useProjects, useClients } from "@/lib/store"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import Link from "next/link"
import { ArrowRight, FolderOpen } from "lucide-react"

const phaseLabels = {
  discovery: { label: "Descoberta", color: "bg-neon-purple/20 text-neon-purple border-neon-purple/30" },
  proposal: { label: "Proposta", color: "bg-neon-cyan/20 text-neon-cyan border-neon-cyan/30" },
  development: { label: "Desenvolvimento", color: "bg-neon-green/20 text-neon-green border-neon-green/30" },
  implementation: { label: "Implementação", color: "bg-neon-orange/20 text-neon-orange border-neon-orange/30" },
  "post-sale": { label: "Pós-Venda", color: "bg-muted text-muted-foreground border-border" },
}

export function ProjectOverview() {
  const { projects } = useProjects()
  const { clients } = useClients()

  const activeProjects = projects.filter((p) => p.phase !== "post-sale").slice(0, 4)

  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FolderOpen className="h-5 w-5 text-primary" />
          <h3 className="text-lg font-semibold text-foreground">Projetos em Andamento</h3>
        </div>
        <Link href="/projects" className="flex items-center gap-1 text-sm text-primary hover:underline">
          Ver todos <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-6 space-y-4">
        {activeProjects.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <p className="text-sm text-muted-foreground">Nenhum projeto ativo</p>
          </div>
        ) : (
          activeProjects.map((project) => {
            const client = clients.find((c) => c.id === project.clientId)
            const phase = phaseLabels[project.phase]

            return (
              <Link
                key={project.id}
                href={`/projects/${project.id}`}
                className="group block rounded-lg border border-border bg-secondary/50 p-4 transition-all hover:bg-secondary hover:border-primary/50"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-foreground truncate group-hover:text-primary transition-colors">
                      {project.name}
                    </h4>
                    <p className="mt-1 text-sm text-muted-foreground truncate">
                      {client?.name || "Cliente não encontrado"}
                    </p>
                  </div>
                  <Badge variant="outline" className={phase.color}>
                    {phase.label}
                  </Badge>
                </div>

                <div className="mt-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Progresso</span>
                    <span className="font-medium text-primary">{project.progress}%</span>
                  </div>
                  <Progress value={project.progress} className="mt-2 h-2" />
                </div>
              </Link>
            )
          })
        )}
      </div>
    </div>
  )
}
