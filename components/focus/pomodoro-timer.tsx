"use client"

import { useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Play, Pause, RotateCcw, Coffee, Brain } from "lucide-react"
import { cn } from "@/lib/utils"

interface PomodoroTimerProps {
  onComplete?: (type: "work" | "short-break" | "long-break") => void
  activeTaskTitle?: string
}

const TIMER_CONFIGS = {
  work: { duration: 25 * 60, label: "Foco", icon: Brain, color: "text-neon-cyan" },
  "short-break": { duration: 5 * 60, label: "Pausa Curta", icon: Coffee, color: "text-neon-green" },
  "long-break": { duration: 15 * 60, label: "Pausa Longa", icon: Coffee, color: "text-neon-purple" },
}

export function PomodoroTimer({ onComplete, activeTaskTitle }: PomodoroTimerProps) {
  const [timerType, setTimerType] = useState<"work" | "short-break" | "long-break">("work")
  const [timeLeft, setTimeLeft] = useState(TIMER_CONFIGS.work.duration)
  const [isRunning, setIsRunning] = useState(false)
  const [pomodorosCompleted, setPomodorosCompleted] = useState(0)

  const config = TIMER_CONFIGS[timerType]

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const progress = ((config.duration - timeLeft) / config.duration) * 100

  const handleComplete = useCallback(() => {
    setIsRunning(false)
    onComplete?.(timerType)

    if (timerType === "work") {
      const newCount = pomodorosCompleted + 1
      setPomodorosCompleted(newCount)
      // After 4 pomodoros, suggest a long break
      if (newCount % 4 === 0) {
        setTimerType("long-break")
        setTimeLeft(TIMER_CONFIGS["long-break"].duration)
      } else {
        setTimerType("short-break")
        setTimeLeft(TIMER_CONFIGS["short-break"].duration)
      }
    } else {
      setTimerType("work")
      setTimeLeft(TIMER_CONFIGS.work.duration)
    }
  }, [timerType, pomodorosCompleted, onComplete])

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null

    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1)
      }, 1000)
    } else if (timeLeft === 0) {
      handleComplete()
    }

    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isRunning, timeLeft, handleComplete])

  const toggleTimer = () => setIsRunning(!isRunning)

  const resetTimer = () => {
    setIsRunning(false)
    setTimeLeft(config.duration)
  }

  const switchMode = (mode: "work" | "short-break" | "long-break") => {
    setIsRunning(false)
    setTimerType(mode)
    setTimeLeft(TIMER_CONFIGS[mode].duration)
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="mb-6 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-foreground">Pomodoro Timer</h3>
        <div className="flex items-center gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className={cn(
                "h-3 w-3 rounded-full border-2 transition-all",
                i < pomodorosCompleted % 4
                  ? "border-neon-cyan bg-neon-cyan"
                  : "border-muted-foreground/30 bg-transparent",
              )}
            />
          ))}
        </div>
      </div>

      {/* Mode Selector */}
      <div className="mb-6 flex gap-2">
        {(["work", "short-break", "long-break"] as const).map((mode) => (
          <Button
            key={mode}
            variant={timerType === mode ? "default" : "ghost"}
            size="sm"
            onClick={() => switchMode(mode)}
            className={cn(timerType === mode && "neon-glow")}
          >
            {TIMER_CONFIGS[mode].label}
          </Button>
        ))}
      </div>

      {/* Timer Display */}
      <div className="relative mb-6">
        <div className="flex flex-col items-center justify-center">
          {/* Circular Progress */}
          <div className="relative h-48 w-48">
            <svg className="h-48 w-48 -rotate-90 transform">
              <circle
                cx="96"
                cy="96"
                r="88"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                className="text-muted/20"
              />
              <circle
                cx="96"
                cy="96"
                r="88"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                strokeDasharray={2 * Math.PI * 88}
                strokeDashoffset={2 * Math.PI * 88 * (1 - progress / 100)}
                strokeLinecap="round"
                className={cn("transition-all duration-1000", config.color)}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <config.icon className={cn("mb-2 h-8 w-8", config.color)} />
              <span className={cn("text-4xl font-bold tabular-nums", config.color)}>{formatTime(timeLeft)}</span>
              <span className="mt-1 text-sm text-muted-foreground">{config.label}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Active Task */}
      {activeTaskTitle && (
        <div className="mb-6 rounded-lg bg-muted/50 p-3 text-center">
          <p className="text-xs text-muted-foreground">Trabalhando em:</p>
          <p className="font-medium text-foreground">{activeTaskTitle}</p>
        </div>
      )}

      {/* Controls */}
      <div className="flex items-center justify-center gap-4">
        <Button variant="ghost" size="icon" onClick={resetTimer} className="h-12 w-12 rounded-full">
          <RotateCcw className="h-5 w-5" />
        </Button>
        <Button
          size="icon"
          onClick={toggleTimer}
          className={cn(
            "h-16 w-16 rounded-full text-lg neon-glow",
            isRunning && "bg-neon-orange hover:bg-neon-orange/80",
          )}
        >
          {isRunning ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6 ml-1" />}
        </Button>
        <div className="h-12 w-12" /> {/* Spacer for symmetry */}
      </div>

      {/* Stats */}
      <div className="mt-6 flex justify-center gap-6 text-center">
        <div>
          <p className="text-2xl font-bold text-neon-cyan">{pomodorosCompleted}</p>
          <p className="text-xs text-muted-foreground">Pomodoros Hoje</p>
        </div>
        <div>
          <p className="text-2xl font-bold text-neon-green">{pomodorosCompleted * 25}min</p>
          <p className="text-xs text-muted-foreground">Tempo Focado</p>
        </div>
      </div>
    </div>
  )
}
