"use client"

import { useState } from "react"
import { Sidebar } from "@/components/sidebar"
import { PomodoroTimer } from "@/components/focus/pomodoro-timer"
import { FocusTaskList } from "@/components/focus/focus-task-list"
import { PersonalKanban } from "@/components/focus/personal-kanban"
import { useFocusTasks, type FocusTask } from "@/lib/store"
import { Target, Sparkles } from "lucide-react"

export default function FocusPage() {
  const { incrementPomodoro } = useFocusTasks()
  const [selectedTask, setSelectedTask] = useState<FocusTask | null>(null)

  const handlePomodoroComplete = (type: "work" | "short-break" | "long-break") => {
    if (type === "work" && selectedTask) {
      incrementPomodoro(selectedTask.id)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />

      <main className="pl-64">
        {/* Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/95 px-8 backdrop-blur">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Target className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Zona de Foco</h1>
              <p className="text-sm text-muted-foreground">Pomodoro, tarefas e organização pessoal</p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-lg bg-neon-cyan/10 px-4 py-2">
            <Sparkles className="h-4 w-4 text-neon-cyan" />
            <span className="text-sm font-medium text-neon-cyan">Modo TDAH Ativado</span>
          </div>
        </header>

        {/* Content */}
        <div className="p-8">
          {/* Top Row - Pomodoro and Tasks */}
          <div className="mb-8 grid grid-cols-2 gap-6">
            <PomodoroTimer onComplete={handlePomodoroComplete} activeTaskTitle={selectedTask?.title} />
            <FocusTaskList onSelectTask={setSelectedTask} selectedTaskId={selectedTask?.id} />
          </div>

          {/* Bottom Row - Personal Kanban */}
          <PersonalKanban />
        </div>
      </main>
    </div>
  )
}
