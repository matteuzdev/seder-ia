"use client"

import { useState, useEffect } from "react"
import { useWebhooks, useApiKeys } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Webhook, Key, Plus, Trash2, Copy, CheckCircle, Code, ExternalLink, Zap, Check } from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { ptBR } from "date-fns/locale"

const availableEvents = [
  { id: "opportunity.created", label: "Nova Oportunidade Criada" },
  { id: "opportunity.updated", label: "Oportunidade Atualizada" },
  { id: "opportunity.stage_changed", label: "Mudança de Estágio de Oportunidade" },
  { id: "briefing.submitted", label: "Novo Briefing Enviado" },
  { id: "project.created", label: "Novo Projeto Criado" },
  { id: "project.completed", label: "Projeto Concluído" },
  { id: "client.created", label: "Novo Cliente Criado" },
  { id: "task.completed", label: "Tarefa Concluída" },
]

const apiPermissions = [
  { id: "read:clients", label: "Ler Clientes" },
  { id: "write:clients", label: "Criar/Editar Clientes" },
  { id: "read:projects", label: "Ler Projetos" },
  { id: "write:projects", label: "Criar/Editar Projetos" },
  { id: "read:opportunities", label: "Ler Oportunidades" },
  { id: "write:opportunities", label: "Criar/Editar Oportunidades" },
  { id: "read:briefings", label: "Ler Briefings" },
]

export default function AutomationsPage() {
  const { webhooks, addWebhook, updateWebhook, deleteWebhook } = useWebhooks()
  const { apiKeys, generateKey, deleteKey } = useApiKeys()

  const [isWebhookOpen, setIsWebhookOpen] = useState(false)
  const [isApiKeyOpen, setIsApiKeyOpen] = useState(false)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [baseUrl, setBaseUrl] = useState("")

  useEffect(() => {
    setBaseUrl(window.location.origin)
  }, [])

  const [newWebhook, setNewWebhook] = useState({
    name: "",
    urlSlug: "",
    events: [] as string[],
    isActive: true,
  })

  const [newApiKey, setNewApiKey] = useState({
    name: "",
    permissions: [] as string[],
  })

  const handleAddWebhook = () => {
    if (newWebhook.name && newWebhook.urlSlug && newWebhook.events.length > 0) {
      const fullUrl = newWebhook.urlSlug.startsWith("http")
        ? newWebhook.urlSlug
        : `${baseUrl}/api/webhooks/incoming/${newWebhook.urlSlug}`
      addWebhook({ ...newWebhook, url: fullUrl })
      setNewWebhook({ name: "", urlSlug: "", events: [], isActive: true })
      setIsWebhookOpen(false)
    }
  }

  const handleGenerateKey = () => {
    if (newApiKey.name && newApiKey.permissions.length > 0) {
      const key = generateKey(newApiKey.name, newApiKey.permissions)
      setCopiedKey(key.key)
      setNewApiKey({ name: "", permissions: [] })
      setIsApiKeyOpen(false)
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopiedKey(text)
    setTimeout(() => setCopiedKey(null), 2000)
  }

  const toggleWebhookEvent = (event: string) => {
    setNewWebhook((prev) => ({
      ...prev,
      events: prev.events.includes(event) ? prev.events.filter((e) => e !== event) : [...prev.events, event],
    }))
  }

  const toggleApiPermission = (perm: string) => {
    setNewApiKey((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(perm)
        ? prev.permissions.filter((p) => p !== perm)
        : [...prev.permissions, perm],
    }))
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-neon-orange/10">
            <Zap className="h-5 w-5 text-neon-orange" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">Automações</h1>
            <p className="text-sm text-muted-foreground">Webhooks, API Keys e integrações</p>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="space-y-6">
        <Tabs defaultValue="webhooks" className="space-y-6">
          <TabsList className="bg-card border border-border flex flex-wrap h-auto p-1">
            <TabsTrigger value="webhooks" className="gap-2">
              <Webhook className="h-4 w-4" />
              Webhooks
            </TabsTrigger>
            <TabsTrigger value="api" className="gap-2">
              <Key className="h-4 w-4" />
              API Keys
            </TabsTrigger>
            <TabsTrigger value="docs" className="gap-2">
              <Code className="h-4 w-4" />
              Documentação
            </TabsTrigger>
          </TabsList>

          {/* Webhooks Tab */}
          <TabsContent value="webhooks" className="space-y-6 m-0">
            <Dialog open={isWebhookOpen} onOpenChange={setIsWebhookOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2 neon-glow">
                  <Plus className="h-4 w-4" />
                  Novo Webhook
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>Criar Webhook</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Nome</Label>
                    <Input
                      value={newWebhook.name}
                      onChange={(e) => setNewWebhook({ ...newWebhook, name: e.target.value })}
                      placeholder="Ex: Notificação Make"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>URL do Webhook</Label>
                    <div className="space-y-2">
                      <div className="flex flex-col gap-2">
                        <span className="text-sm text-muted-foreground font-mono truncate">
                          {baseUrl}/api/webhooks/incoming/
                        </span>
                        <Input
                          value={newWebhook.urlSlug}
                          onChange={(e) =>
                            setNewWebhook({
                              ...newWebhook,
                              urlSlug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""),
                            })
                          }
                          placeholder="meu-webhook"
                        />
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Ou cole uma URL externa completa
                      </p>
                      <Input
                        value={newWebhook.urlSlug.startsWith("http") ? newWebhook.urlSlug : ""}
                        onChange={(e) => setNewWebhook({ ...newWebhook, urlSlug: e.target.value })}
                        placeholder="https://hook.us1.make.com/..."
                        className="text-sm"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Eventos</Label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-2">
                      {availableEvents.map((event) => (
                        <label key={event.id} className="flex items-center gap-2 cursor-pointer hover:bg-accent/50 p-2 rounded-lg border border-transparent hover:border-border transition-colors">
                          <Checkbox
                            checked={newWebhook.events.includes(event.id)}
                            onCheckedChange={() => toggleWebhookEvent(event.id)}
                          />
                          <span className="text-xs">{event.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  <Button onClick={handleAddWebhook} className="w-full">
                    Criar Webhook
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            {/* Webhooks List */}
            <div className="grid gap-4">
              {webhooks.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border bg-card/50 p-8 text-center">
                  <Webhook className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                  <h3 className="font-medium text-foreground mb-1">Nenhum webhook configurado</h3>
                  <p className="text-sm text-muted-foreground">
                    Crie um webhook para receber notificações automáticas de eventos
                  </p>
                </div>
              ) : (
                webhooks.map((wh) => (
                  <div key={wh.id} className="rounded-xl border border-border bg-card p-4">
                    <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
                      <div className="space-y-1 w-full overflow-hidden">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-foreground truncate">{wh.name}</h3>
                          <Badge variant={wh.isActive ? "default" : "secondary"}>
                            {wh.isActive ? "Ativo" : "Inativo"}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground font-mono break-all line-clamp-1">{wh.url}</p>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {wh.events.map((e) => (
                            <Badge key={e} variant="outline" className="text-[10px] h-5">
                              {availableEvents.find((ev) => ev.id === e)?.label || e}
                            </Badge>
                          ))}
                        </div>
                        {wh.lastTriggered && (
                          <p className="text-xs text-muted-foreground mt-2">
                            Último disparo:{" "}
                            {formatDistanceToNow(new Date(wh.lastTriggered), {
                              addSuffix: true,
                              locale: ptBR,
                            })}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2 ml-auto">
                        <Switch
                          checked={wh.isActive}
                          onCheckedChange={(checked) => updateWebhook(wh.id, { isActive: checked })}
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive"
                          onClick={() => deleteWebhook(wh.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </TabsContent>

          {/* API Keys Tab */}
          <TabsContent value="api" className="space-y-6 m-0">
            <Dialog open={isApiKeyOpen} onOpenChange={setIsApiKeyOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2 neon-glow">
                  <Plus className="h-4 w-4" />
                  Nova API Key
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>Gerar API Key</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Nome</Label>
                    <Input
                      value={newApiKey.name}
                      onChange={(e) => setNewApiKey({ ...newApiKey, name: e.target.value })}
                      placeholder="Ex: Integração n8n"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Permissões</Label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {apiPermissions.map((perm) => (
                        <label key={perm.id} className="flex items-center gap-2 cursor-pointer hover:bg-accent/50 p-2 rounded-lg border border-transparent hover:border-border transition-colors">
                          <Checkbox
                            checked={newApiKey.permissions.includes(perm.id)}
                            onCheckedChange={() => toggleApiPermission(perm.id)}
                          />
                          <span className="text-xs">{perm.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  <Button onClick={handleGenerateKey} className="w-full">
                    Gerar Key
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            {/* Newly Generated Key Alert */}
            {copiedKey && !copiedKey.startsWith("http") && (
              <div className="rounded-xl border border-neon-green/50 bg-neon-green/10 p-4">
                <div className="flex items-center gap-2 text-neon-green mb-2">
                  <CheckCircle className="h-5 w-5" />
                  <span className="font-semibold">API Key gerada!</span>
                </div>
                <p className="text-sm text-muted-foreground mb-2">
                  Copie esta chave agora. Ela não será mostrada novamente.
                </p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 rounded bg-background p-2 text-xs font-mono break-all">{copiedKey}</code>
                  <Button variant="outline" size="sm" onClick={() => copyToClipboard(copiedKey)}>
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}

            {/* API Keys List */}
            <div className="grid gap-4">
              {apiKeys.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border bg-card/50 p-8 text-center">
                  <Key className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                  <h3 className="font-medium text-foreground mb-1">Nenhuma API Key</h3>
                  <p className="text-sm text-muted-foreground">
                    Gere uma API Key para integrar com sistemas externos
                  </p>
                </div>
              ) : (
                apiKeys.map((key) => (
                  <div key={key.id} className="rounded-xl border border-border bg-card p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1 overflow-hidden">
                        <h3 className="font-semibold text-foreground">{key.name}</h3>
                        <p className="text-sm text-muted-foreground font-mono truncate">{key.key.substring(0, 12)}...</p>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {key.permissions.map((p) => (
                            <Badge key={p} variant="outline" className="text-[10px]">
                              {apiPermissions.find((perm) => perm.id === p)?.label || p}
                            </Badge>
                          ))}
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">
                          Criado: {formatDistanceToNow(new Date(key.createdAt), { addSuffix: true, locale: ptBR })}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive shrink-0"
                        onClick={() => deleteKey(key.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </TabsContent>

          {/* Documentation Tab */}
          <TabsContent value="docs" className="space-y-6 m-0">
            <div className="rounded-xl border border-border bg-card p-4 sm:p-6 space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-foreground mb-2">API REST</h2>
                <p className="text-sm text-muted-foreground">
                  Use a API para integrar o Seder IA com ferramentas como n8n, Make, ou Zapier.
                </p>
              </div>

              <div className="rounded-lg bg-cyan-500/10 border border-cyan-500/30 p-4">
                <Label className="text-cyan-400">URL Base da API</Label>
                <div className="flex items-center gap-2 mt-2">
                  <code className="flex-1 text-xs font-mono text-foreground truncate">{baseUrl}/api</code>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => {
                      navigator.clipboard.writeText(`${baseUrl}/api`)
                      setCopiedKey(`${baseUrl}/api`)
                      setTimeout(() => setCopiedKey(null), 2000)
                    }}
                    className="h-8 w-8 border-cyan-500/30 shrink-0"
                  >
                    {copiedKey === `${baseUrl}/api` ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-medium text-foreground">Endpoints Principais</h3>
                <div className="grid gap-3">
                  <div className="rounded-lg bg-background/50 p-3 flex flex-col gap-1 border border-border/50">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="bg-blue-500/10 text-blue-400 border-blue-500/30">GET</Badge>
                      <code className="text-xs">/api/clients</code>
                    </div>
                    <p className="text-xs text-muted-foreground">Lista todos os clientes</p>
                  </div>
                  <div className="rounded-lg bg-background/50 p-3 flex flex-col gap-1 border border-border/50">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="bg-green-500/10 text-green-400 border-green-500/30">POST</Badge>
                      <code className="text-xs">/api/opportunities</code>
                    </div>
                    <p className="text-xs text-muted-foreground">Cria nova oportunidade</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-medium text-foreground">Autenticação</h3>
                <div className="rounded-lg bg-background/50 p-4 border border-border/50">
                  <p className="text-xs text-muted-foreground mb-2">Header obrigatório:</p>
                  <code className="text-[10px] sm:text-xs text-cyan-400 break-all">Authorization: Bearer seder_sua_key</code>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <Button variant="outline" className="gap-2 bg-transparent text-xs">
                  <ExternalLink className="h-4 w-4" />
                  Documentação Completa
                </Button>
                <Button variant="outline" className="gap-2 bg-transparent text-xs">
                  <Code className="h-4 w-4" />
                  Postman Collection
                </Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
