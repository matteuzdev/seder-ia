"use client"

import { useState } from "react"
import { Sidebar } from "@/components/sidebar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Palette, Bell, Clock, Shield, Save, Users } from "lucide-react"
import { TeamManagement } from "@/components/settings/team-management"

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("general")

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />

      <main className="pl-64">
        {/* Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/95 px-8 backdrop-blur">
          <div>
            <h1 className="text-xl font-bold text-foreground">Configurações</h1>
            <p className="text-sm text-muted-foreground">Personalize seu sistema AI-Focus Health</p>
          </div>
          {activeTab === "general" && (
            <Button className="gap-2 bg-cyan-600 hover:bg-cyan-700">
              <Save className="h-4 w-4" />
              Salvar Alterações
            </Button>
          )}
        </header>

        {/* Content */}
        <div className="p-8">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="bg-card/50 border border-border/50">
              <TabsTrigger
                value="general"
                className="data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400"
              >
                <Palette className="mr-2 h-4 w-4" />
                Geral
              </TabsTrigger>
              <TabsTrigger
                value="notifications"
                className="data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400"
              >
                <Bell className="mr-2 h-4 w-4" />
                Notificações
              </TabsTrigger>
              <TabsTrigger
                value="focus"
                className="data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400"
              >
                <Clock className="mr-2 h-4 w-4" />
                Foco
              </TabsTrigger>
              <TabsTrigger
                value="team"
                className="data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400"
              >
                <Users className="mr-2 h-4 w-4" />
                Equipe
              </TabsTrigger>
              <TabsTrigger
                value="data"
                className="data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400"
              >
                <Shield className="mr-2 h-4 w-4" />
                Dados
              </TabsTrigger>
            </TabsList>

            {/* General Settings Tab */}
            <TabsContent value="general" className="max-w-3xl">
              <section className="rounded-2xl border border-border bg-card/50 p-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-500/20">
                    <Palette className="h-5 w-5 text-cyan-400" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-foreground">Tema Visual</h2>
                    <p className="text-sm text-muted-foreground">Personalize as cores e aparência</p>
                  </div>
                </div>

                <div className="mt-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Modo Escuro</Label>
                      <p className="text-sm text-muted-foreground">Sempre ativado para melhor foco</p>
                    </div>
                    <Switch defaultChecked disabled />
                  </div>

                  <div className="grid gap-2">
                    <Label>Cor de Destaque</Label>
                    <Select defaultValue="cyan">
                      <SelectTrigger className="w-48 bg-background/50">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="cyan">Ciano (Padrão)</SelectItem>
                        <SelectItem value="green">Verde</SelectItem>
                        <SelectItem value="purple">Roxo</SelectItem>
                        <SelectItem value="orange">Laranja</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Efeitos Neon</Label>
                      <p className="text-sm text-muted-foreground">Brilho nos elementos interativos</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                </div>
              </section>
            </TabsContent>

            {/* Notifications Tab */}
            <TabsContent value="notifications" className="max-w-3xl">
              <section className="rounded-2xl border border-border bg-card/50 p-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-500/20">
                    <Bell className="h-5 w-5 text-orange-400" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-foreground">Notificações</h2>
                    <p className="text-sm text-muted-foreground">Configure alertas e lembretes</p>
                  </div>
                </div>

                <div className="mt-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Alerta de Desvio de Foco</Label>
                      <p className="text-sm text-muted-foreground">Avisar quando detectar distração</p>
                    </div>
                    <Switch defaultChecked />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Lembrete de Tarefas</Label>
                      <p className="text-sm text-muted-foreground">Notificar sobre prazos próximos</p>
                    </div>
                    <Switch defaultChecked />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Celebração de Conquistas</Label>
                      <p className="text-sm text-muted-foreground">Mostrar animações ao completar tarefas</p>
                    </div>
                    <Switch defaultChecked />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Notificações Push</Label>
                      <p className="text-sm text-muted-foreground">Receber notificações no navegador</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                </div>
              </section>
            </TabsContent>

            {/* Focus Tab */}
            <TabsContent value="focus" className="max-w-3xl">
              <section className="rounded-2xl border border-border bg-card/50 p-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/20">
                    <Clock className="h-5 w-5 text-green-400" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-foreground">Configurações de Foco</h2>
                    <p className="text-sm text-muted-foreground">Ajuste os parâmetros do termômetro de foco</p>
                  </div>
                </div>

                <div className="mt-6 space-y-4">
                  <div className="grid gap-2">
                    <Label>Tempo para Alerta de Desvio (minutos)</Label>
                    <Input type="number" defaultValue="30" className="w-32 bg-background/50" />
                  </div>

                  <div className="grid gap-2">
                    <Label>Meta de Tarefas Diárias</Label>
                    <Input type="number" defaultValue="5" className="w-32 bg-background/50" />
                  </div>

                  <div className="grid gap-2">
                    <Label>Duração do Pomodoro (minutos)</Label>
                    <Input type="number" defaultValue="25" className="w-32 bg-background/50" />
                  </div>

                  <div className="grid gap-2">
                    <Label>Horário de Trabalho</Label>
                    <div className="flex items-center gap-2">
                      <Input type="time" defaultValue="09:00" className="w-32 bg-background/50" />
                      <span className="text-muted-foreground">até</span>
                      <Input type="time" defaultValue="18:00" className="w-32 bg-background/50" />
                    </div>
                  </div>
                </div>
              </section>
            </TabsContent>

            {/* Team Tab */}
            <TabsContent value="team">
              <TeamManagement />
            </TabsContent>

            {/* Data Tab */}
            <TabsContent value="data" className="max-w-3xl">
              <section className="rounded-2xl border border-border bg-card/50 p-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-500/20">
                    <Shield className="h-5 w-5 text-purple-400" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-foreground">Dados e Privacidade</h2>
                    <p className="text-sm text-muted-foreground">Gerencie seus dados</p>
                  </div>
                </div>

                <div className="mt-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Backup Automático</Label>
                      <p className="text-sm text-muted-foreground">Salvar dados automaticamente</p>
                    </div>
                    <Switch defaultChecked />
                  </div>

                  <Separator className="my-4" />

                  <div className="flex gap-3">
                    <Button variant="outline" className="bg-transparent">
                      Exportar Dados
                    </Button>
                    <Button
                      variant="outline"
                      className="text-red-400 border-red-500/50 hover:bg-red-500/10 bg-transparent"
                    >
                      Limpar Dados
                    </Button>
                  </div>
                </div>
              </section>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  )
}
