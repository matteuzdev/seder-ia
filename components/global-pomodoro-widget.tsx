"use client"

import { useEffect, useState } from "react"
import { useGlobalPomodoro } from "@/lib/store"
import { Play, Pause, RotateCcw, Brain, Coffee, X, ChevronUp, ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const TIMER_CONFIGS = {
  work: { label: "Foco", icon: Brain, color: "text-neon-cyan" },
  "short-break": { label: "Pausa Curta", icon: Coffee, color: "text-neon-green" },
  "long-break": { label: "Pausa Longa", icon: Coffee, color: "text-neon-purple" },
}

export function GlobalPomodoroWidget() {
  const { pomodoro, startPomodoro, pausePomodoro, resetPomodoro, completePomodoro, tick } = useGlobalPomodoro()
  const [currentTime, setCurrentTime] = useState(new Date())
  const [isMinimized, setIsMinimized] = useState(false)
  const [isVisible, setIsVisible] = useState(true)

  const config = TIMER_CONFIGS[pomodoro.timerType]

  // Update current time every second
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  // Pomodoro timer tick
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null

    if (pomodoro.isRunning && pomodoro.timeLeft > 0) {
      interval = setInterval(() => {
        tick()
      }, 1000)
    } else if (pomodoro.isRunning && pomodoro.timeLeft === 0) {
      completePomodoro()
      // Play notification sound or show alert
      if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
        new Notification("Pomodoro Completo!", {
          body: pomodoro.timerType === "work" ? "Hora de uma pausa!" : "Hora de voltar ao foco!",
        })
      }
    }

    return () => {
      if (interval) clearInterval(interval)
    }
  }, [pomodoro.isRunning, pomodoro.timeLeft, tick, completePomodoro, pomodoro.timerType])

  // Request notification permission
  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "default") {
      Notification.requestPermission()
    }
  }, [])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("pt-BR", {
      weekday: "short",
      day: "2-digit",
      month: "short",
    })
  }

  const formatClock = (date: Date) => {
    return date.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  if (!isVisible) {
    return (
      <Button
        onClick={() => setIsVisible(true)}
        className="fixed bottom-6 right-6 z-50 h-12 w-12 rounded-full bg-card border border-border shadow-lg neon-glow"
        size="icon"
      >
        <Brain className="h-5 w-5 text-neon-cyan" />
      </Button>
    )
  }

  const progress =
    (((TIMER_CONFIGS[pomodoro.timerType]
      ? pomodoro.timerType === "work"
        ? 25 * 60
        : pomodoro.timerType === "short-break"
          ? 5 * 60
          : 15 * 60
      : 25 * 60) -
      pomodoro.timeLeft) /
      (pomodoro.timerType === "work" ? 25 * 60 : pomodoro.timerType === "short-break" ? 5 * 60 : 15 * 60)) *
    100

  return (
    <div
      className={cn(
        "fixed bottom-6 right-6 z-50 rounded-2xl border border-border bg-card/95 backdrop-blur-lg shadow-2xl transition-all duration-300",
        isMinimized ? "w-48" : "w-72",
      )}
    >
      {/* Header with date/time */}
      <div className="flex items-center justify-between border-b border-border p-3">
        <div className="flex items-center gap-2">
          <div
            className={cn(
              "h-2 w-2 rounded-full",
              pomodoro.isRunning ? "bg-neon-green animate-pulse" : "bg-muted-foreground",
            )}
          />
          <span className="text-xs font-medium text-muted-foreground">{formatDate(currentTime)}</span>
        </div>
        <span className="text-sm font-bold text-foreground tabular-nums">{formatClock(currentTime)}</span>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setIsMinimized(!isMinimized)}>
            {isMinimized ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          </Button>
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setIsVisible(false)}>
            <X className="h-3 w-3" />
          </Button>
        </div>
      </div>

      {/* Timer content */}
      <div className={cn("p-3 transition-all", isMinimized && "py-2")}>
        {isMinimized ? (
          // Minimized view
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <config.icon className={cn("h-4 w-4", config.color)} />
              <span className={cn("text-lg font-bold tabular-nums", config.color)}>
                {formatTime(pomodoro.timeLeft)}
              </span>
            </div>
            <Button
              size="icon"
              variant="ghost"
              className="h-8 w-8"
              onClick={() =>
                pomodoro.isRunning ? pausePomodoro() : startPomodoro(pomodoro.activeTaskId, pomodoro.activeTaskTitle)
              }
            >
              {pomodoro.isRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
            </Button>
          </div>
        ) : (
          // Expanded view
          <>
            {/* Progress bar */}
            <div className="mb-3 h-1.5 w-full rounded-full bg-muted/30 overflow-hidden">
              <div
                className={cn(
                  "h-full rounded-full transition-all duration-1000",
                  pomodoro.timerType === "work"
                    ? "bg-neon-cyan"
                    : pomodoro.timerType === "short-break"
                      ? "bg-neon-green"
                      : "bg-neon-purple",
                )}
                style={{ width: `${progress}%` }}
              />
            </div>

            {/* Timer display */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <config.icon className={cn("h-5 w-5", config.color)} />
                <span className="text-sm text-muted-foreground">{config.label}</span>
              </div>
              <span className={cn("text-2xl font-bold tabular-nums", config.color)}>
                {formatTime(pomodoro.timeLeft)}
              </span>
            </div>

            {/* Active task */}
            {pomodoro.activeTaskTitle && (
              <div className="mb-3 rounded-lg bg-muted/30 p-2">
                <p className="text-xs text-muted-foreground">Trabalhando em:</p>
                <p className="text-sm font-medium text-foreground truncate">{pomodoro.activeTaskTitle}</p>
              </div>
            )}

            {/* Controls */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className={cn(
                      "h-2 w-2 rounded-full border transition-all",
                      i < pomodoro.pomodorosCompleted % 4
                        ? "border-neon-cyan bg-neon-cyan"
                        : "border-muted-foreground/30 bg-transparent",
                    )}
                  />
                ))}
                <span className="ml-2 text-xs text-muted-foreground">{pomodoro.pomodorosCompleted} hoje</span>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={resetPomodoro}>
                  <RotateCcw className="h-4 w-4" />
                </Button>
                <Button
                  size="icon"
                  className={cn(
                    "h-10 w-10 rounded-full",
                    pomodoro.isRunning ? "bg-neon-orange hover:bg-neon-orange/80" : "neon-glow",
                  )}
                  onClick={() =>
                    pomodoro.isRunning
                      ? pausePomodoro()
                      : startPomodoro(pomodoro.activeTaskId, pomodoro.activeTaskTitle)
                  }
                >
                  {pomodoro.isRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
