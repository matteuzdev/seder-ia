"use client"

import { useState } from "react"
import { Sidebar } from "@/components/sidebar"
import { useProjects, useClients } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Search, FolderKanban, Calendar, ArrowRight, Columns3, List } from "lucide-react"
import Link from "next/link"

const phaseLabels = {
  discovery: { label: "Descoberta", color: "bg-neon-purple/20 text-neon-purple border-neon-purple/30" },
  proposal: { label: "Proposta", color: "bg-neon-cyan/20 text-neon-cyan border-neon-cyan/30" },
  development: { label: "Desenvolvimento", color: "bg-neon-green/20 text-neon-green border-neon-green/30" },
  implementation: { label: "Implementação", color: "bg-neon-orange/20 text-neon-orange border-neon-orange/30" },
  "post-sale": { label: "Pós-Venda", color: "bg-muted text-muted-foreground border-border" },
}

export default function ProjectsPage() {
  const { projects, addProject } = useProjects()
  const { clients } = useClients()
  const [searchQuery, setSearchQuery] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [newProject, setNewProject] = useState({
    name: "",
    clientId: "",
    serviceType: "",
    phase: "discovery" as const,
  })

  const filteredProjects = projects.filter(
    (project) =>
      project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.serviceType.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const handleAddProject = () => {
    if (!newProject.name || !newProject.clientId) return

    addProject({
      name: newProject.name,
      clientId: newProject.clientId,
      serviceType: newProject.serviceType,
      phase: newProject.phase,
      startDate: new Date(),
    })

    setNewProject({
      name: "",
      clientId: "",
      serviceType: "",
      phase: "discovery",
    })
    setIsDialogOpen(false)
  }

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />

      <main className="pl-64">
        {/* Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/95 px-8 backdrop-blur">
          <div>
            <h1 className="text-xl font-bold text-foreground">Projetos</h1>
            <p className="text-sm text-muted-foreground">Gerencie seus projetos e entregáveis</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" className="gap-2">
                <List className="h-4 w-4" />
                Lista
              </Button>
              <Link href="/projects/kanban">
                <Button variant="ghost" size="sm" className="gap-2">
                  <Columns3 className="h-4 w-4" />
                  Kanban
                </Button>
              </Link>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2 neon-glow">
                  <Plus className="h-4 w-4" />
                  Novo Projeto
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Criar Novo Projeto</DialogTitle>
                  <DialogDescription>Configure um novo projeto para um cliente</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="projectName">Nome do Projeto</Label>
                    <Input
                      id="projectName"
                      placeholder="Ex: Chatbot WhatsApp - Clínica X"
                      value={newProject.name}
                      onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="client">Cliente</Label>
                    <Select
                      value={newProject.clientId}
                      onValueChange={(value) => setNewProject({ ...newProject, clientId: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o cliente" />
                      </SelectTrigger>
                      <SelectContent>
                        {clients.map((client) => (
                          <SelectItem key={client.id} value={client.id}>
                            {client.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="serviceType">Tipo de Serviço</Label>
                    <Select
                      value={newProject.serviceType}
                      onValueChange={(value) => setNewProject({ ...newProject, serviceType: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o serviço" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Agentes de IA para Atendimento">Agentes de IA para Atendimento</SelectItem>
                        <SelectItem value="Sistemas Personalizados">Sistemas Personalizados</SelectItem>
                        <SelectItem value="Websites e Landing Pages">Websites e Landing Pages</SelectItem>
                        <SelectItem value="Automações de Processos">Automações de Processos</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="phase">Fase Inicial</Label>
                    <Select
                      value={newProject.phase}
                      onValueChange={(value: any) => setNewProject({ ...newProject, phase: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="discovery">Descoberta</SelectItem>
                        <SelectItem value="proposal">Proposta</SelectItem>
                        <SelectItem value="development">Desenvolvimento</SelectItem>
                        <SelectItem value="implementation">Implementação</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="ghost" onClick={() => setIsDialogOpen(false)}>
                    Cancelar
                  </Button>
                  <Button onClick={handleAddProject} className="neon-glow">
                    Criar Projeto
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </header>

        {/* Content */}
        <div className="p-8">
          {/* Search */}
          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar projetos..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Projects List */}
          <div className="space-y-4">
            {filteredProjects.map((project) => {
              const client = clients.find((c) => c.id === project.clientId)
              const phase = phaseLabels[project.phase]
              const totalTasks = project.deliverables.reduce((acc, d) => acc + d.tasks.length, 0)
              const completedTasks = project.deliverables.reduce(
                (acc, d) => acc + d.tasks.filter((t) => t.status === "done").length,
                0,
              )

              return (
                <Link
                  key={project.id}
                  href={`/projects/${project.id}`}
                  className="group block rounded-2xl border border-border bg-card p-6 transition-all hover:border-primary/50 hover:neon-glow"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                        <FolderKanban className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
                          {project.name}
                        </h3>
                        <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                          <span>{client?.name || "Cliente"}</span>
                          <ArrowRight className="h-3 w-3" />
                          <span>{project.serviceType}</span>
                        </div>
                      </div>
                    </div>
                    <Badge variant="outline" className={phase.color}>
                      {phase.label}
                    </Badge>
                  </div>

                  <div className="mt-6 grid grid-cols-4 gap-6">
                    <div>
                      <p className="text-sm text-muted-foreground">Progresso</p>
                      <div className="mt-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium text-foreground">{project.progress}%</span>
                        </div>
                        <Progress value={project.progress} className="mt-1 h-2" />
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Entregáveis</p>
                      <p className="mt-1 text-xl font-semibold text-foreground">{project.deliverables.length}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Tarefas</p>
                      <p className="mt-1 text-xl font-semibold text-foreground">
                        {completedTasks}/{totalTasks}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Início</p>
                      <div className="mt-1 flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium text-foreground">
                          {new Date(project.startDate).toLocaleDateString("pt-BR")}
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>

          {filteredProjects.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <FolderKanban className="h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-semibold text-foreground">Nenhum projeto encontrado</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {searchQuery ? "Tente uma busca diferente" : "Comece criando seu primeiro projeto"}
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
