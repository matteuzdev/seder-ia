"use client"

import { useFocusTasks, useProjects } from "@/lib/store"
import { cn } from "@/lib/utils"
import { Trophy, Sparkles, Star } from "lucide-react"

export function RecentWins() {
  const { tasks } = useFocusTasks()
  const { projects } = useProjects()

  const recentWins =
    tasks
      ?.filter((t) => t.status === "done")
      .sort((a, b) => {
        const dateA = a.completedAt ? new Date(a.completedAt).getTime() : 0
        const dateB = b.completedAt ? new Date(b.completedAt).getTime() : 0
        return dateB - dateA
      })
      .map((t) => ({
        ...t,
        projectName: projects?.find((p) => p.id === t.projectId)?.name || "",
      }))
      .slice(0, 4) || []

  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="flex items-center gap-2">
        <Trophy className="h-5 w-5 text-neon-green" />
        <h3 className="text-lg font-semibold text-foreground">Vitórias Recentes</h3>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">Celebre suas conquistas!</p>

      <div className="mt-6 space-y-3">
        {recentWins.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
              <Star className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="mt-3 text-sm font-medium text-foreground">Hora de conquistar!</p>
            <p className="text-xs text-muted-foreground">Complete tarefas para ver suas vitórias aqui</p>
          </div>
        ) : (
          recentWins.map((win) => (
            <div
              key={win.id}
              className={cn(
                "group flex items-center gap-3 rounded-lg bg-neon-green/10 p-3 transition-all",
                "hover:bg-neon-green/20 neon-glow-green",
              )}
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-neon-green/20">
                <Sparkles className="h-4 w-4 text-neon-green" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{win.title}</p>
                {win.projectName && <p className="text-xs text-muted-foreground truncate">{win.projectName}</p>}
              </div>
              <span className="text-xs text-neon-green">+{win.pomodorosCompleted || 1}</span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
