"use client"

import { useState } from "react"
import { Sidebar } from "@/components/sidebar"
import { useClients } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Plus,
  Search,
  Building2,
  Mail,
  Phone,
  Stethoscope,
  AlertCircle,
  MoreVertical,
  Pencil,
  Trash2,
} from "lucide-react"

export default function ClientsPage() {
  const { clients, addClient, updateClient, deleteClient } = useClients()
  const [searchQuery, setSearchQuery] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editingClient, setEditingClient] = useState<string | null>(null)
  const [newClient, setNewClient] = useState({
    name: "",
    contact: "",
    email: "",
    specialty: "",
    size: "",
    pains: [] as string[],
    potentialSolutions: [] as string[],
    painsInput: "",
  })

  const filteredClients = clients.filter(
    (client) =>
      client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      client.specialty.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const handleAddClient = () => {
    if (!newClient.name || !newClient.email) return

    addClient({
      name: newClient.name,
      contact: newClient.contact,
      email: newClient.email,
      specialty: newClient.specialty,
      size: newClient.size,
      pains: newClient.painsInput.split("\n").filter((p) => p.trim()),
      potentialSolutions: [],
    })

    resetForm()
    setIsDialogOpen(false)
  }

  const handleEditClient = () => {
    if (!editingClient || !newClient.name || !newClient.email) return

    updateClient(editingClient, {
      name: newClient.name,
      contact: newClient.contact,
      email: newClient.email,
      specialty: newClient.specialty,
      size: newClient.size,
      pains: newClient.painsInput.split("\n").filter((p) => p.trim()),
    })

    resetForm()
    setEditingClient(null)
    setIsEditDialogOpen(false)
  }

  const handleDeleteClient = (id: string) => {
    if (confirm("Tem certeza que deseja excluir este cliente?")) {
      deleteClient(id)
    }
  }

  const resetForm = () => {
    setNewClient({
      name: "",
      contact: "",
      email: "",
      specialty: "",
      size: "",
      pains: [],
      potentialSolutions: [],
      painsInput: "",
    })
  }

  const openEditDialog = (clientId: string) => {
    const client = clients.find((c) => c.id === clientId)
    if (!client) return

    setEditingClient(clientId)
    setNewClient({
      name: client.name,
      contact: client.contact,
      email: client.email,
      specialty: client.specialty,
      size: client.size,
      pains: client.pains,
      potentialSolutions: client.potentialSolutions,
      painsInput: client.pains.join("\n"),
    })
    setIsEditDialogOpen(true)
  }

  // Form component to reuse
  const ClientForm = ({ isEdit = false }: { isEdit?: boolean }) => (
    <div className="grid gap-4 py-4">
      <div className="grid gap-2">
        <Label htmlFor="name">Nome da Clínica</Label>
        <Input
          id="name"
          placeholder="Ex: Clínica Sorriso Perfeito"
          value={newClient.name}
          onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="contact">Contato Principal</Label>
          <Input
            id="contact"
            placeholder="Ex: Dr. Carlos Silva"
            value={newClient.contact}
            onChange={(e) => setNewClient({ ...newClient, contact: e.target.value })}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="email@clinica.com.br"
            value={newClient.email}
            onChange={(e) => setNewClient({ ...newClient, email: e.target.value })}
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="specialty">Especialidade</Label>
          <Select
            value={newClient.specialty}
            onValueChange={(value) => setNewClient({ ...newClient, specialty: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecione" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Odontologia">Odontologia</SelectItem>
              <SelectItem value="Clínica Geral">Clínica Geral</SelectItem>
              <SelectItem value="Pediatria">Pediatria</SelectItem>
              <SelectItem value="Cardiologia">Cardiologia</SelectItem>
              <SelectItem value="Dermatologia">Dermatologia</SelectItem>
              <SelectItem value="Ortopedia">Ortopedia</SelectItem>
              <SelectItem value="Outro">Outro</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="size">Tamanho</Label>
          <Select value={newClient.size} onValueChange={(value) => setNewClient({ ...newClient, size: value })}>
            <SelectTrigger>
              <SelectValue placeholder="Selecione" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Pequeno (1-4 profissionais)">Pequeno (1-4)</SelectItem>
              <SelectItem value="Médio (5-10 profissionais)">Médio (5-10)</SelectItem>
              <SelectItem value="Grande (10+ profissionais)">Grande (10+)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="pains">Dores do Cliente (uma por linha)</Label>
        <Textarea
          id="pains"
          placeholder="Ex: Recepcionista sobrecarregada&#10;Agendamento ineficiente&#10;Falta de follow-up"
          value={newClient.painsInput}
          onChange={(e) => setNewClient({ ...newClient, painsInput: e.target.value })}
          rows={4}
        />
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />

      <main className="pl-64">
        {/* Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/95 px-8 backdrop-blur">
          <div>
            <h1 className="text-xl font-bold text-foreground">Clientes</h1>
            <p className="text-sm text-muted-foreground">Gerencie seus clientes do setor de saúde</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2 neon-glow">
                <Plus className="h-4 w-4" />
                Novo Cliente
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Adicionar Novo Cliente</DialogTitle>
                <DialogDescription>Cadastre uma nova clínica médica ou odontológica</DialogDescription>
              </DialogHeader>
              <ClientForm />
              <DialogFooter>
                <Button variant="ghost" onClick={() => setIsDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button onClick={handleAddClient} className="neon-glow">
                  Adicionar Cliente
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </header>

        {/* Content */}
        <div className="p-8">
          {/* Search */}
          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar clientes por nome ou especialidade..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Clients Grid */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredClients.map((client) => (
              <div
                key={client.id}
                className="group rounded-2xl border border-border bg-card p-6 transition-all hover:border-primary/50 hover:neon-glow"
              >
                <div className="flex items-start justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                    <Building2 className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="bg-secondary">
                      <Stethoscope className="mr-1 h-3 w-3" />
                      {client.specialty}
                    </Badge>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => openEditDialog(client.id)}>
                          <Pencil className="h-4 w-4 mr-2" />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleDeleteClient(client.id)}
                          className="text-neon-red focus:text-neon-red"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Excluir
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>

                <h3 className="mt-4 text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
                  {client.name}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">{client.contact}</p>

                <div className="mt-4 space-y-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Mail className="h-4 w-4" />
                    <span className="truncate">{client.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Phone className="h-4 w-4" />
                    <span>{client.size}</span>
                  </div>
                </div>

                {client.pains.length > 0 && (
                  <div className="mt-4 border-t border-border pt-4">
                    <div className="flex items-center gap-2 text-sm font-medium text-neon-orange">
                      <AlertCircle className="h-4 w-4" />
                      Dores Identificadas
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {client.pains.slice(0, 3).map((pain, i) => (
                        <Badge
                          key={i}
                          variant="outline"
                          className="text-xs bg-neon-orange/10 text-neon-orange border-neon-orange/30"
                        >
                          {pain}
                        </Badge>
                      ))}
                      {client.pains.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{client.pains.length - 3}
                        </Badge>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {filteredClients.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Building2 className="h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-semibold text-foreground">Nenhum cliente encontrado</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {searchQuery ? "Tente uma busca diferente" : "Comece adicionando seu primeiro cliente"}
              </p>
            </div>
          )}
        </div>
      </main>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Editar Cliente</DialogTitle>
            <DialogDescription>Atualize as informações do cliente</DialogDescription>
          </DialogHeader>
          <ClientForm isEdit />
          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => {
                setIsEditDialogOpen(false)
                resetForm()
              }}
            >
              Cancelar
            </Button>
            <Button onClick={handleEditClient} className="neon-glow">
              Salvar Alterações
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
