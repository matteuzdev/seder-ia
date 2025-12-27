"use client"

import { OpportunityKanban } from "@/components/sales/opportunity-kanban"
import { TrendingUp } from "lucide-react"

export default function SalesPage() {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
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

      <div className="overflow-x-auto pb-4">
        <OpportunityKanban />
      </div>
    </div>
  )
}
