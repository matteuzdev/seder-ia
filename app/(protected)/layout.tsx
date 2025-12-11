"use client"

import type React from "react"

import { GlobalPomodoroWidget } from "@/components/global-pomodoro-widget"

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      {children}
      <GlobalPomodoroWidget />
    </>
  )
}
