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
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground capitalize">{today}</p>
        </div>
        <div className="flex items-center gap-3">
          <NotificationsDropdown />
          <CalendarDropdown />
          <UserMenu />
        </div>
      </div>

      {/* Dashboard Content */}
      <div className="flex flex-col gap-6">
        {/* Top Row - Large Cards */}
        <div className="grid gap-6 lg:grid-cols-2">
          <FocusThermometer />
          <RevenueGoal />
        </div>

        {/* Middle Row */}
        <div className="grid gap-6 lg:grid-cols-1 xl:grid-cols-3">
          <div className="xl:col-span-2">
            <CriticalActions />
          </div>
          <RecentWins />
        </div>

        {/* Bottom Row */}
        <div>
          <ProjectOverview />
        </div>
      </div>

      {/* Deviation Alert */}
      <DeviationAlert />
    </div>
  )
}
