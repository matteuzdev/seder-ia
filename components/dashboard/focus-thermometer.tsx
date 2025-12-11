"use client"

import { useState } from "react"
import useSWR from "swr"
import { cn } from "@/lib/utils"
import { Flame, Zap, AlertTriangle, Skull, Settings } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { useFocusTasks, useGlobalPomodoro } from "@/lib/store"

interface DashboardSettings {
  id: string
  daily_focus_goal: number
  daily_pomodoro_goal: number
  work_duration: number
  short_break_duration: number
  long_break_duration: number
}

const focusLevels = {
  total: {
    label: "Foco Total",
    icon: Flame,
    color: "text-neon-green",
    bgColor: "bg-neon-green",
    glow: "neon-glow-green",
  },
  good: {
    label: "Bom Ritmo",
    icon: Zap,
    color: "text-neon-cyan",
    bgColor: "bg-neon-cyan",
    glow: "neon-glow",
  },
  distracted: {
    label: "Distraído",
    icon: AlertTriangle,
    color: "text-neon-orange",
    bgColor: "bg-neon-orange",
    glow: "neon-glow-orange",
  },
  "at-risk": {
    label: "Em Risco",
    icon: Skull,
    color: "text-neon-red",
    bgColor: "bg-neon-red",
    glow: "",
  },
}

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export function FocusThermometer() {
  const [showSettings, setShowSettings] = useState(false)
  const [newSettings, setNewSettings] = useState({
    daily_pomodoro_goal: "",
    work_duration: "",
    short_break_duration: "",
    long_break_duration: "",
  })

  const { tasks } = useFocusTasks()
  const { pomodoroState } = useGlobalPomodoro()

  const { data: settings, mutate: mutateSettings } = useSWR<DashboardSettings>("/api/dashboard-settings", fetcher, {
    fallbackData: {
      id: "",
      daily_focus_goal: 8,
      daily_pomodoro_goal: 8,
      work_duration: 25,
      short_break_duration: 5,
      long_break_duration: 15,
    },
  })

  // Calculate focus stats from real data
  const tasksCompleted = tasks?.filter((t) => t.status === "done").length || 0
  const totalTasks = tasks?.length || 0
  const pomodorosToday = pomodoroState?.pomodorosCompleted || 0
  const pomodoroGoal = settings?.daily_pomodoro_goal || 8

  // Calculate percentage based on pomodoros completed vs goal
  const percentage = pomodoroGoal > 0 ? Math.round((pomodorosToday / pomodoroGoal) * 100) : 0

  // Determine focus level
  let level: "total" | "good" | "distracted" | "at-risk" = "at-risk"
  if (percentage >= 80) level = "total"
  else if (percentage >= 50) level = "good"
  else if (percentage >= 25) level = "distracted"

  const config = focusLevels[level]
  const Icon = config.icon

  const handleUpdateSettings = async () => {
    const updates: Record<string, number> = {}

    if (newSettings.daily_pomodoro_goal) {
      updates.daily_pomodoro_goal = Number.parseInt(newSettings.daily_pomodoro_goal)
    }
    if (newSettings.work_duration) {
      updates.work_duration = Number.parseInt(newSettings.work_duration)
    }
    if (newSettings.short_break_duration) {
      updates.short_break_duration = Number.parseInt(newSettings.short_break_duration)
    }
    if (newSettings.long_break_duration) {
      updates.long_break_duration = Number.parseInt(newSettings.long_break_duration)
    }

    if (Object.keys(updates).length === 0) return

    await fetch("/api/dashboard-settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    })
    mutateSettings()
    setShowSettings(false)
    setNewSettings({
      daily_pomodoro_goal: "",
      work_duration: "",
      short_break_duration: "",
      long_break_duration: "",
    })
  }

  return (
    <div className={cn("rounded-2xl border border-border bg-card p-6", config.glow)}>
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-sm font-medium text-muted-foreground">Termômetro de Foco</h3>
          <p className={cn("mt-1 text-2xl font-bold", config.color)}>{config.label}</p>
        </div>
        <div className="flex items-center gap-2">
          <Dialog open={showSettings} onOpenChange={setShowSettings}>
            <DialogTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <Settings className="h-4 w-4" />
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border">
              <DialogHeader>
                <DialogTitle>Configurar Foco</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div>
                  <Label>Meta de Pomodoros por Dia</Label>
                  <Input
                    type="number"
                    value={newSettings.daily_pomodoro_goal}
                    onChange={(e) => setNewSettings((prev) => ({ ...prev, daily_pomodoro_goal: e.target.value }))}
                    placeholder={pomodoroGoal.toString()}
                    className="mt-1"
                  />
                  <p className="text-xs text-muted-foreground mt-1">Meta atual: {pomodoroGoal} pomodoros</p>
                </div>
                <div>
                  <Label>Duração do Pomodoro (minutos)</Label>
                  <Input
                    type="number"
                    value={newSettings.work_duration}
                    onChange={(e) => setNewSettings((prev) => ({ ...prev, work_duration: e.target.value }))}
                    placeholder={settings?.work_duration?.toString() || "25"}
                    className="mt-1"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Pausa Curta (min)</Label>
                    <Input
                      type="number"
                      value={newSettings.short_break_duration}
                      onChange={(e) => setNewSettings((prev) => ({ ...prev, short_break_duration: e.target.value }))}
                      placeholder={settings?.short_break_duration?.toString() || "5"}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>Pausa Longa (min)</Label>
                    <Input
                      type="number"
                      value={newSettings.long_break_duration}
                      onChange={(e) => setNewSettings((prev) => ({ ...prev, long_break_duration: e.target.value }))}
                      placeholder={settings?.long_break_duration?.toString() || "15"}
                      className="mt-1"
                    />
                  </div>
                </div>
                <Button onClick={handleUpdateSettings} className="w-full">
                  Salvar Configurações
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          <div
            className={cn("flex h-12 w-12 items-center justify-center rounded-full", config.bgColor, "bg-opacity-20")}
          >
            <Icon className={cn("h-6 w-6", config.color)} />
          </div>
        </div>
      </div>

      {/* Thermometer Visual */}
      <div className="mt-6">
        <div className="relative h-4 w-full overflow-hidden rounded-full bg-secondary">
          <div
            className={cn("absolute left-0 top-0 h-full rounded-full transition-all duration-500", config.bgColor)}
            style={{ width: `${Math.min(100, Math.max(10, percentage))}%` }}
          />
          {/* Markers */}
          <div className="absolute inset-0 flex justify-between px-1">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="h-full w-px bg-background/30" />
            ))}
          </div>
        </div>
        <div className="mt-2 flex justify-between text-xs text-muted-foreground">
          <span>0%</span>
          <span>50%</span>
          <span>100%</span>
        </div>
      </div>

      {/* Stats - now using real data */}
      <div className="mt-4 grid grid-cols-3 gap-3">
        <div className="rounded-lg bg-secondary p-3 text-center">
          <p className="text-xl font-bold text-foreground">{pomodorosToday}</p>
          <p className="text-xs text-muted-foreground">Pomodoros</p>
        </div>
        <div className="rounded-lg bg-secondary p-3 text-center">
          <p className="text-xl font-bold text-foreground">{tasksCompleted}</p>
          <p className="text-xs text-muted-foreground">Tarefas Feitas</p>
        </div>
        <div className="rounded-lg bg-secondary p-3 text-center">
          <p className="text-xl font-bold text-foreground">{totalTasks}</p>
          <p className="text-xs text-muted-foreground">Total Tarefas</p>
        </div>
      </div>
    </div>
  )
}
