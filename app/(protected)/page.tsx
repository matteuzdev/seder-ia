"use client"

import { Sidebar } from "@/components/sidebar"
import { FocusThermometer } from "@/components/dashboard/focus-thermometer"
import { CriticalActions } from "@/components/dashboard/critical-actions"
import { RecentWins } from "@/components/dashboard/recent-wins"
import { ProjectOverview } from "@/components/dashboard/project-overview"
import { RevenueGoal } from "@/components/dashboard/revenue-goal"
import { DeviationAlert } from "@/components/dashboard/deviation-alert"
import { NotificationsDropdown } from "@/components/notifications-dropdown"
import { CalendarDropdown } from "@/components/calendar-dropdown"
import { UserMenu } from "@/components/user-menu"

export default function DashboardPage() {
  const today = new Date().toLocaleDateString("pt-BR", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  })

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />

      <main className="pl-64">
        {/* Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/95 px-8 backdrop-blur">
          <div>
            <h1 className="text-xl font-bold text-foreground">Dashboard</h1>
            <p className="text-sm text-muted-foreground capitalize">{today}</p>
          </div>
          <div className="flex items-center gap-3">
            <NotificationsDropdown />
            <CalendarDropdown />
            <UserMenu />
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="p-8">
          {/* Top Row - Large Cards */}
          <div className="grid gap-6 lg:grid-cols-2">
            <FocusThermometer />
            <RevenueGoal />
          </div>

          {/* Middle Row */}
          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <CriticalActions />
            </div>
            <RecentWins />
          </div>

          {/* Bottom Row */}
          <div className="mt-6">
            <ProjectOverview />
          </div>
        </div>
      </main>

      {/* Deviation Alert */}
      <DeviationAlert />
    </div>
  )
}
