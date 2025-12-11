"use client"

import type React from "react"

import { usePathname } from "next/navigation"
import { Sidebar } from "@/components/sidebar"
import { GlobalPomodoroWidget } from "@/components/global-pomodoro-widget"

interface AppShellProps {
  children: React.ReactNode
}

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname()

  // Public routes that don't show sidebar or pomodoro
  const isPublicRoute = pathname.startsWith("/auth") || pathname.startsWith("/form") || pathname.startsWith("/invite")

  if (isPublicRoute) {
    return <>{children}</>
  }

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 ml-64 p-6">{children}</main>
      <GlobalPomodoroWidget />
    </div>
  )
}
