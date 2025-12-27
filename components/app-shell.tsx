"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { usePathname } from "next/navigation"
import { Sidebar } from "@/components/sidebar"
import { GlobalPomodoroWidget } from "@/components/global-pomodoro-widget"
import { FloatingInstallButton } from "@/components/floating-install-button"
import { Menu, Zap } from "lucide-react"

interface AppShellProps {
  children: React.ReactNode
}

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname()
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  // Close sidebar on pathname change (mobile navigation)
  useEffect(() => {
    setIsSidebarOpen(false)
  }, [pathname])

  // Public routes that don't show sidebar or pomodoro
  const isPublicRoute = pathname.startsWith("/auth") || pathname.startsWith("/form") || pathname.startsWith("/invite")

  if (isPublicRoute) {
    return <>{children}</>
  }

  return (
    <div className="flex min-h-screen bg-background">
      {/* Mobile Header */}
      <header className="fixed top-0 left-0 right-0 z-40 flex h-16 items-center justify-between border-b border-border bg-background/80 px-6 backdrop-blur-md lg:hidden">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-500/20 border border-cyan-500/30">
            <Zap className="h-6 w-6 text-cyan-400" />
          </div>
          <span className="font-bold text-foreground">Seder IA</span>
        </div>
        <button
          onClick={() => setIsSidebarOpen(true)}
          className="p-2 text-muted-foreground hover:text-foreground active:scale-95 transition-all"
        >
          <Menu className="h-6 w-6" />
        </button>
      </header>

      {/* Sidebar Overlay (Mobile) */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <Sidebar
        className={isSidebarOpen ? "translate-x-0" : "-translate-x-full"}
        onClose={() => setIsSidebarOpen(false)}
      />

      <main className="flex-1 w-full flex flex-col pt-16 lg:pt-0 lg:ml-64 p-4 md:p-6 transition-all">
        {children}
      </main>

      <FloatingInstallButton />
      <GlobalPomodoroWidget />
    </div>
  )
}
