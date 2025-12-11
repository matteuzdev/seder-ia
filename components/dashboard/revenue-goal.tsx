"use client"

import { useState } from "react"
import useSWR from "swr"
import { TrendingUp, Target, Settings, Plus, Trash2, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { useOpportunities, useProjects } from "@/lib/store"

interface DashboardSettings {
  id: string
  monthly_revenue_goal: number
  current_revenue: number
  currency: string
}

interface RevenueEntry {
  id: string
  description: string
  amount: number
  source: string
  date: string
}

const LOCAL_STORAGE_KEY = "dashboard_settings"
const LOCAL_REVENUE_KEY = "revenue_entries"

const getLocalSettings = (): DashboardSettings => {
  if (typeof window === "undefined")
    return { id: "local", monthly_revenue_goal: 15000, current_revenue: 0, currency: "BRL" }
  const stored = localStorage.getItem(LOCAL_STORAGE_KEY)
  if (stored) return JSON.parse(stored)
  return { id: "local", monthly_revenue_goal: 15000, current_revenue: 0, currency: "BRL" }
}

const getLocalEntries = (): RevenueEntry[] => {
  if (typeof window === "undefined") return []
  const stored = localStorage.getItem(LOCAL_REVENUE_KEY)
  if (stored) return JSON.parse(stored)
  return []
}

const fetcher = async (url: string) => {
  const res = await fetch(url)
  if (!res.ok) throw new Error("Not authenticated")
  return res.json()
}

export function RevenueGoal() {
  const [showSettings, setShowSettings] = useState(false)
  const [showAddRevenue, setShowAddRevenue] = useState(false)
  const [newGoal, setNewGoal] = useState("")
  const [newEntry, setNewEntry] = useState({ description: "", amount: "" })
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null)

  // Local state fallback
  const [localSettings, setLocalSettings] = useState<DashboardSettings>(getLocalSettings)
  const [localEntries, setLocalEntries] = useState<RevenueEntry[]>(getLocalEntries)

  const { opportunities } = useOpportunities()
  const { projects } = useProjects()

  const {
    data: settings,
    mutate: mutateSettings,
    error: settingsError,
  } = useSWR<DashboardSettings>("/api/dashboard-settings", fetcher, {
    onError: () => setIsAuthenticated(false),
    onSuccess: () => setIsAuthenticated(true),
  })

  const {
    data: entries = [],
    mutate: mutateEntries,
    error: entriesError,
  } = useSWR<RevenueEntry[]>("/api/revenue-entries", fetcher, { onError: () => {}, onSuccess: () => {} })

  // Use local storage when not authenticated
  const effectiveSettings = isAuthenticated === false ? localSettings : settings || localSettings
  const effectiveEntries = isAuthenticated === false ? localEntries : entries.length > 0 ? entries : localEntries

  // Calculate current revenue from entries
  const currentRevenue = effectiveEntries?.reduce((sum, e) => sum + Number(e.amount), 0) || 0
  const monthlyGoal = effectiveSettings?.monthly_revenue_goal || 15000
  const percentage = monthlyGoal > 0 ? Math.round((currentRevenue / monthlyGoal) * 100) : 0

  // Count active projects and proposals
  const activeProjects = projects?.filter((p) => p.phase === "development" || p.phase === "implementation").length || 0
  const proposals = opportunities?.filter((o) => o.stage === "proposal" || o.stage === "negotiation").length || 0
  const closedWon = opportunities?.filter((o) => o.stage === "closed-won").length || 0

  const handleUpdateGoal = async () => {
    const goal = Number.parseFloat(newGoal)
    if (isNaN(goal) || goal <= 0) return

    if (isAuthenticated === false) {
      const newSettings = { ...localSettings, monthly_revenue_goal: goal }
      setLocalSettings(newSettings)
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(newSettings))
    } else {
      await fetch("/api/dashboard-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ monthly_revenue_goal: goal }),
      })
      mutateSettings()
    }
    setShowSettings(false)
    setNewGoal("")
  }

  const handleAddRevenue = async () => {
    const amount = Number.parseFloat(newEntry.amount)
    if (isNaN(amount) || amount <= 0 || !newEntry.description) return

    if (isAuthenticated === false) {
      const newRevenueEntry: RevenueEntry = {
        id: crypto.randomUUID(),
        description: newEntry.description,
        amount,
        source: "other",
        date: new Date().toISOString(),
      }
      const newEntries = [...localEntries, newRevenueEntry]
      setLocalEntries(newEntries)
      localStorage.setItem(LOCAL_REVENUE_KEY, JSON.stringify(newEntries))
    } else {
      await fetch("/api/revenue-entries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          description: newEntry.description,
          amount,
          source: "other",
        }),
      })
      mutateEntries()
    }
    setShowAddRevenue(false)
    setNewEntry({ description: "", amount: "" })
  }

  const handleDeleteEntry = async (id: string) => {
    if (isAuthenticated === false) {
      const newEntries = localEntries.filter((e) => e.id !== id)
      setLocalEntries(newEntries)
      localStorage.setItem(LOCAL_REVENUE_KEY, JSON.stringify(newEntries))
    } else {
      await fetch(`/api/revenue-entries?id=${id}`, { method: "DELETE" })
      mutateEntries()
    }
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-6 neon-glow">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Target className="h-5 w-5 text-primary" />
          <h3 className="text-lg font-semibold text-foreground">Meta de Faturamento</h3>
        </div>
        <div className="flex gap-2">
          <Dialog open={showAddRevenue} onOpenChange={setShowAddRevenue}>
            <DialogTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <Plus className="h-4 w-4" />
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border">
              <DialogHeader>
                <DialogTitle>Adicionar Receita</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                {isAuthenticated === false && (
                  <div className="flex items-center gap-2 text-xs text-neon-orange bg-neon-orange/10 rounded-lg p-2">
                    <AlertCircle className="h-3 w-3" />
                    Dados salvos localmente. Faça login para sincronizar.
                  </div>
                )}
                <div>
                  <Label>Descrição</Label>
                  <Input
                    value={newEntry.description}
                    onChange={(e) => setNewEntry((prev) => ({ ...prev, description: e.target.value }))}
                    placeholder="Ex: Projeto Chatbot Cliente X"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Valor (R$)</Label>
                  <Input
                    type="number"
                    value={newEntry.amount}
                    onChange={(e) => setNewEntry((prev) => ({ ...prev, amount: e.target.value }))}
                    placeholder="5000"
                    className="mt-1"
                  />
                </div>
                <Button onClick={handleAddRevenue} className="w-full">
                  Adicionar
                </Button>

                {/* Recent entries */}
                {effectiveEntries && effectiveEntries.length > 0 && (
                  <div className="mt-4 border-t border-border pt-4">
                    <p className="text-sm font-medium text-muted-foreground mb-2">Receitas deste mês:</p>
                    <div className="space-y-2 max-h-40 overflow-auto">
                      {effectiveEntries.map((entry) => (
                        <div
                          key={entry.id}
                          className="flex items-center justify-between text-sm bg-secondary/50 rounded-lg p-2"
                        >
                          <div>
                            <p className="font-medium truncate max-w-[200px]">{entry.description}</p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(entry.date).toLocaleDateString("pt-BR")}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-neon-green font-medium">
                              R$ {Number(entry.amount).toLocaleString("pt-BR")}
                            </span>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 text-muted-foreground hover:text-neon-red"
                              onClick={() => handleDeleteEntry(entry.id)}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={showSettings} onOpenChange={setShowSettings}>
            <DialogTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <Settings className="h-4 w-4" />
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border">
              <DialogHeader>
                <DialogTitle>Configurar Meta Mensal</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                {isAuthenticated === false && (
                  <div className="flex items-center gap-2 text-xs text-neon-orange bg-neon-orange/10 rounded-lg p-2">
                    <AlertCircle className="h-3 w-3" />
                    Dados salvos localmente. Faça login para sincronizar.
                  </div>
                )}
                <div>
                  <Label>Meta de Faturamento (R$)</Label>
                  <Input
                    type="number"
                    value={newGoal}
                    onChange={(e) => setNewGoal(e.target.value)}
                    placeholder={monthlyGoal.toString()}
                    className="mt-1"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Meta atual: R$ {monthlyGoal.toLocaleString("pt-BR")}
                  </p>
                </div>
                <Button onClick={handleUpdateGoal} className="w-full">
                  Salvar Meta
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="mt-6 flex items-end justify-between">
        <div>
          <p className="text-4xl font-bold text-primary neon-text">R$ {currentRevenue.toLocaleString("pt-BR")}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            de R$ {monthlyGoal.toLocaleString("pt-BR")} (meta mensal)
          </p>
        </div>
        {percentage > 0 && (
          <div className="flex items-center gap-1 text-neon-green">
            <TrendingUp className="h-4 w-4" />
            <span className="text-sm font-medium">{percentage}%</span>
          </div>
        )}
      </div>

      {/* Visual Progress */}
      <div className="mt-6">
        <div className="relative h-6 w-full overflow-hidden rounded-full bg-secondary">
          <div
            className="absolute left-0 top-0 h-full rounded-full bg-gradient-to-r from-primary to-neon-cyan transition-all duration-500"
            style={{ width: `${Math.min(100, percentage)}%` }}
          />
        </div>
        <div className="mt-2 flex justify-between text-xs text-muted-foreground">
          <span>{percentage}% da meta</span>
          <span>Faltam R$ {Math.max(0, monthlyGoal - currentRevenue).toLocaleString("pt-BR")}</span>
        </div>
      </div>

      {/* Quick Stats - now using real data */}
      <div className="mt-6 grid grid-cols-3 gap-3">
        <div className="rounded-lg bg-secondary p-3 text-center">
          <p className="text-2xl font-bold text-foreground">{activeProjects}</p>
          <p className="text-xs text-muted-foreground">Projetos Ativos</p>
        </div>
        <div className="rounded-lg bg-secondary p-3 text-center">
          <p className="text-2xl font-bold text-foreground">{proposals}</p>
          <p className="text-xs text-muted-foreground">Propostas</p>
        </div>
        <div className="rounded-lg bg-secondary p-3 text-center">
          <p className="text-2xl font-bold text-neon-green">{closedWon}</p>
          <p className="text-xs text-muted-foreground">Ganhos</p>
        </div>
      </div>
    </div>
  )
}
