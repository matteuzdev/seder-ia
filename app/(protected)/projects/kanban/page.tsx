"use client"

import { Sidebar } from "@/components/sidebar"
import { ProjectKanban } from "@/components/projects/project-kanban"
import { Button } from "@/components/ui/button"
import { Columns3, List } from "lucide-react"
import Link from "next/link"

export default function ProjectsKanbanPage() {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />

      <main className="pl-64">
        {/* Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/95 px-8 backdrop-blur">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Columns3 className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Kanban de Projetos</h1>
              <p className="text-sm text-muted-foreground">Arraste os projetos entre as fases do pipeline</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/projects">
              <Button variant="ghost" size="sm" className="gap-2">
                <List className="h-4 w-4" />
                Lista
              </Button>
            </Link>
            <Button variant="secondary" size="sm" className="gap-2">
              <Columns3 className="h-4 w-4" />
              Kanban
            </Button>
          </div>
        </header>

        {/* Content */}
        <div className="p-8">
          <ProjectKanban />
        </div>
      </main>
    </div>
  )
}
