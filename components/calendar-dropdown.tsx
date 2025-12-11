"use client"

import { useState } from "react"
import { useProjects, useOpportunities } from "@/lib/store"
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

export function CalendarDropdown() {
  const { projects } = useProjects()
  const { opportunities } = useOpportunities()
  const [currentDate, setCurrentDate] = useState(new Date())

  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate()
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay()
  const today = new Date()

  // Get events for the month
  const getEventsForDay = (day: number) => {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day)
    const events: { type: "deadline" | "action"; title: string }[] = []

    // Check project deadlines
    projects.forEach((p) => {
      if (p.deadline) {
        const deadline = new Date(p.deadline)
        if (
          deadline.getDate() === day &&
          deadline.getMonth() === currentDate.getMonth() &&
          deadline.getFullYear() === currentDate.getFullYear()
        ) {
          events.push({ type: "deadline", title: p.name })
        }
      }
    })

    // Check opportunity next actions
    opportunities.forEach((o) => {
      if (o.nextActionDate) {
        const actionDate = new Date(o.nextActionDate)
        if (
          actionDate.getDate() === day &&
          actionDate.getMonth() === currentDate.getMonth() &&
          actionDate.getFullYear() === currentDate.getFullYear()
        ) {
          events.push({ type: "action", title: o.title })
        }
      }
    })

    return events
  }

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))
  }

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))
  }

  const monthName = currentDate.toLocaleDateString("pt-BR", { month: "long", year: "numeric" })

  // Get upcoming events for list view
  const upcomingEvents = [...projects, ...opportunities]
    .filter((item) => {
      const date = "deadline" in item ? item.deadline : item.nextActionDate
      if (!date) return false
      const eventDate = new Date(date)
      return eventDate >= today
    })
    .sort((a, b) => {
      const dateA = new Date("deadline" in a ? a.deadline! : a.nextActionDate!)
      const dateB = new Date("deadline" in b ? b.deadline! : b.nextActionDate!)
      return dateA.getTime() - dateB.getTime()
    })
    .slice(0, 5)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <Calendar className="h-5 w-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="flex items-center justify-between">
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={previousMonth}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="capitalize">{monthName}</span>
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={nextMonth}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        {/* Mini Calendar */}
        <div className="p-2">
          <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground mb-1">
            {["D", "S", "T", "Q", "Q", "S", "S"].map((d, i) => (
              <div key={i} className="p-1">
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: firstDayOfMonth }).map((_, i) => (
              <div key={`empty-${i}`} className="p-1" />
            ))}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1
              const events = getEventsForDay(day)
              const isToday =
                day === today.getDate() &&
                currentDate.getMonth() === today.getMonth() &&
                currentDate.getFullYear() === today.getFullYear()

              return (
                <div
                  key={day}
                  className={cn(
                    "relative p-1 text-center text-xs rounded transition-colors",
                    isToday && "bg-neon-cyan text-background font-bold",
                    events.length > 0 && !isToday && "bg-muted/50",
                  )}
                >
                  {day}
                  {events.length > 0 && (
                    <div className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 flex gap-0.5">
                      {events.slice(0, 2).map((e, idx) => (
                        <div
                          key={idx}
                          className={cn(
                            "h-1 w-1 rounded-full",
                            e.type === "deadline" ? "bg-neon-orange" : "bg-neon-green",
                          )}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        <DropdownMenuSeparator />

        {/* Upcoming Events */}
        <div className="p-2">
          <p className="text-xs font-medium text-muted-foreground mb-2">Próximos Eventos</p>
          {upcomingEvents.length === 0 ? (
            <p className="text-xs text-muted-foreground/70 text-center py-2">Nenhum evento próximo</p>
          ) : (
            <div className="space-y-2">
              {upcomingEvents.map((item) => {
                const isProject = "deadline" in item
                const date = new Date(isProject ? item.deadline! : item.nextActionDate!)
                return (
                  <div key={item.id} className="flex items-start gap-2">
                    <div
                      className={cn(
                        "h-2 w-2 rounded-full mt-1.5 shrink-0",
                        isProject ? "bg-neon-orange" : "bg-neon-green",
                      )}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-foreground truncate">{item.name || item.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {date.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })}
                        {!isProject && item.nextAction && ` - ${item.nextAction}`}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
