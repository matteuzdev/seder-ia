"use client"

import { Sidebar } from "@/components/sidebar"
import { OpportunityKanban } from "@/components/sales/opportunity-kanban"
import { TrendingUp } from "lucide-react"

export default function SalesPage() {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />

      <main className="pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/95 px-8 backdrop-blur">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-neon-green/10">
              <TrendingUp className="h-5 w-5 text-neon-green" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Pipeline de Vendas</h1>
              <p className="text-sm text-muted-foreground">Gerencie suas oportunidades comerciais</p>
            </div>
          </div>
        </header>

        <div className="p-8">
          <OpportunityKanban />
        </div>
      </main>
    </div>
  )
}
