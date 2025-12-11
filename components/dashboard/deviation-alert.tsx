"use client"

import { useState, useEffect } from "react"
import { AlertTriangle, X, Focus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useGlobalPomodoro, useFocusTasks } from "@/lib/store"
import Link from "next/link"

export function DeviationAlert() {
  const [show, setShow] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const [lastActivity, setLastActivity] = useState(Date.now())

  const { pomodoroState } = useGlobalPomodoro()
  const { tasks } = useFocusTasks()

  // Track activity - reset timer on task completion or pomodoro activity
  useEffect(() => {
    setLastActivity(Date.now())
    setDismissed(false)
    setShow(false)
  }, [pomodoroState?.pomodorosCompleted, tasks?.filter((t) => t.status === "done").length])

  // Check for inactivity
  useEffect(() => {
    if (dismissed) return
    if (pomodoroState?.isRunning) return // Don't show alert if pomodoro is running

    const checkInterval = setInterval(() => {
      const inactiveTime = Date.now() - lastActivity
      const inactiveMinutes = inactiveTime / 1000 / 60

      // Show alert after 15 minutes of inactivity (no pomodoro running, no tasks completed)
      if (inactiveMinutes >= 15 && !show) {
        setShow(true)
      }
    }, 60000) // Check every minute

    return () => clearInterval(checkInterval)
  }, [dismissed, lastActivity, show, pomodoroState?.isRunning])

  if (!show || dismissed) return null

  return (
    <div className="fixed bottom-24 right-6 z-50 animate-in slide-in-from-bottom-4 duration-300">
      <div className="flex max-w-sm items-start gap-4 rounded-2xl border border-neon-orange/50 bg-card p-4 shadow-lg neon-glow-orange">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-neon-orange/20">
          <AlertTriangle className="h-5 w-5 text-neon-orange" />
        </div>
        <div className="flex-1">
          <h4 className="font-semibold text-foreground">Alerta de Desvio</h4>
          <p className="mt-1 text-sm text-muted-foreground">
            Você está há um tempo sem atividade. Que tal iniciar um pomodoro?
          </p>
          <div className="mt-3 flex gap-2">
            <Button size="sm" className="gap-2" asChild>
              <Link href="/focus">
                <Focus className="h-4 w-4" />
                Ir para Foco
              </Link>
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setDismissed(true)
                setLastActivity(Date.now())
              }}
            >
              Lembrar depois
            </Button>
          </div>
        </div>
        <button onClick={() => setShow(false)} className="text-muted-foreground hover:text-foreground">
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
