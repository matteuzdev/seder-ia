"use client"

import { useState } from "react"
import { Sidebar } from "@/components/sidebar"
import { GlobalPomodoroWidget } from "@/components/global-pomodoro-widget"
import { useEmailTemplates, useEmailSequences, useEmailLogs, useClients } from "@/lib/store"
import { EmailTemplateEditor } from "@/components/communications/email-template-editor"
import { EmailSequenceEditor } from "@/components/communications/email-sequence-editor"
import { SendEmailDialog } from "@/components/communications/send-email-dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import {
  Mail,
  Plus,
  FileText,
  Zap,
  History,
  Send,
  Pencil,
  Trash2,
  Eye,
  CheckCircle,
  Clock,
  AlertCircle,
} from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { ptBR } from "date-fns/locale"
import type { EmailTemplate, EmailSequence } from "@/lib/store"

const categoryColors = {
  welcome: "bg-neon-green/20 text-neon-green",
  proposal: "bg-neon-cyan/20 text-neon-cyan",
  update: "bg-neon-purple/20 text-neon-purple",
  followup: "bg-neon-orange/20 text-neon-orange",
  custom: "bg-muted text-muted-foreground",
}

const categoryLabels = {
  welcome: "Boas-vindas",
  proposal: "Proposta",
  update: "Atualização",
  followup: "Follow-up",
  custom: "Personalizado",
}

const statusIcons = {
  queued: Clock,
  sent: Send,
  delivered: CheckCircle,
  opened: Eye,
  clicked: CheckCircle,
  bounced: AlertCircle,
  failed: AlertCircle,
}

const statusColors = {
  queued: "text-muted-foreground",
  sent: "text-neon-cyan",
  delivered: "text-neon-green",
  opened: "text-neon-purple",
  clicked: "text-neon-green",
  bounced: "text-neon-orange",
  failed: "text-destructive",
}

export default function CommunicationsPage() {
  const { templates, addTemplate, updateTemplate, deleteTemplate } = useEmailTemplates()
  const { sequences, addSequence, updateSequence, deleteSequence } = useEmailSequences()
  const { logs } = useEmailLogs()
  const { clients } = useClients()

  const [activeTab, setActiveTab] = useState("templates")
  const [isTemplateEditorOpen, setIsTemplateEditorOpen] = useState(false)
  const [isSequenceEditorOpen, setIsSequenceEditorOpen] = useState(false)
  const [isSendDialogOpen, setIsSendDialogOpen] = useState(false)
  const [editingTemplate, setEditingTemplate] = useState<EmailTemplate | undefined>()
  const [editingSequence, setEditingSequence] = useState<EmailSequence | undefined>()
  const [previewTemplate, setPreviewTemplate] = useState<EmailTemplate | null>(null)

  const handleSaveTemplate = (template: Omit<EmailTemplate, "id" | "createdAt" | "updatedAt">) => {
    if (editingTemplate) {
      updateTemplate(editingTemplate.id, template)
    } else {
      addTemplate(template)
    }
    setIsTemplateEditorOpen(false)
    setEditingTemplate(undefined)
  }

  const handleSaveSequence = (sequence: Omit<EmailSequence, "id" | "createdAt">) => {
    if (editingSequence) {
      updateSequence(editingSequence.id, sequence)
    } else {
      addSequence(sequence)
    }
    setIsSequenceEditorOpen(false)
    setEditingSequence(undefined)
  }

  const openEditTemplate = (template: EmailTemplate) => {
    setEditingTemplate(template)
    setIsTemplateEditorOpen(true)
  }

  const openEditSequence = (sequence: EmailSequence) => {
    setEditingSequence(sequence)
    setIsSequenceEditorOpen(true)
  }

  const getClientName = (clientId: string) => {
    return clients.find((c) => c.id === clientId)?.name || "Cliente"
  }

  const getTemplateName = (templateId?: string) => {
    if (!templateId) return "Template"
    return templates.find((t) => t.id === templateId)?.name || "Template"
  }

  // Stats
  const totalSent = logs.length
  const totalOpened = logs.filter((l) => l.openedAt).length
  const openRate = totalSent > 0 ? Math.round((totalOpened / totalSent) * 100) : 0

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <GlobalPomodoroWidget />

      <main className="pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/95 px-8 backdrop-blur">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-neon-purple/10">
              <Mail className="h-5 w-5 text-neon-purple" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Comunicação</h1>
              <p className="text-sm text-muted-foreground">Emails, sequências e histórico</p>
            </div>
          </div>

          <Button onClick={() => setIsSendDialogOpen(true)} className="gap-2 neon-glow">
            <Send className="h-4 w-4" />
            Enviar Email
          </Button>
        </header>

        <div className="p-8">
          {/* Stats */}
          <div className="grid gap-4 md:grid-cols-4 mb-8">
            <div className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-neon-cyan/10">
                  <FileText className="h-5 w-5 text-neon-cyan" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{templates.length}</p>
                  <p className="text-xs text-muted-foreground">Templates</p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-neon-purple/10">
                  <Zap className="h-5 w-5 text-neon-purple" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{sequences.filter((s) => s.isActive).length}</p>
                  <p className="text-xs text-muted-foreground">Sequências Ativas</p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-neon-green/10">
                  <Send className="h-5 w-5 text-neon-green" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{totalSent}</p>
                  <p className="text-xs text-muted-foreground">Emails Enviados</p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-neon-orange/10">
                  <Eye className="h-5 w-5 text-neon-orange" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{openRate}%</p>
                  <p className="text-xs text-muted-foreground">Taxa de Abertura</p>
                </div>
              </div>
            </div>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="bg-card border border-border">
              <TabsTrigger value="templates" className="gap-2">
                <FileText className="h-4 w-4" />
                Templates
              </TabsTrigger>
              <TabsTrigger value="sequences" className="gap-2">
                <Zap className="h-4 w-4" />
                Sequências
              </TabsTrigger>
              <TabsTrigger value="history" className="gap-2">
                <History className="h-4 w-4" />
                Histórico
              </TabsTrigger>
            </TabsList>

            {/* Templates Tab */}
            <TabsContent value="templates" className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-semibold">Templates de Email</h2>
                <Button
                  onClick={() => {
                    setEditingTemplate(undefined)
                    setIsTemplateEditorOpen(true)
                  }}
                  className="gap-2 neon-glow"
                >
                  <Plus className="h-4 w-4" />
                  Novo Template
                </Button>
              </div>

              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {templates.map((template) => (
                  <div
                    key={template.id}
                    className="rounded-xl border border-border bg-card p-4 hover:border-primary/50 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <Badge className={categoryColors[template.category]}>{categoryLabels[template.category]}</Badge>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => setPreviewTemplate(template)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => openEditTemplate(template)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive"
                          onClick={() => deleteTemplate(template.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    <h3 className="font-semibold text-foreground mb-1">{template.name}</h3>
                    <p className="text-sm text-muted-foreground mb-2 line-clamp-1">{template.subject}</p>
                    <p className="text-xs text-muted-foreground line-clamp-2">{template.body}</p>

                    {template.variables.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-3">
                        {template.variables.slice(0, 3).map((v) => (
                          <Badge key={v} variant="outline" className="text-xs">
                            {`{{${v}}}`}
                          </Badge>
                        ))}
                        {template.variables.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{template.variables.length - 3}
                          </Badge>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </TabsContent>

            {/* Sequences Tab */}
            <TabsContent value="sequences" className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-semibold">Sequências Automáticas</h2>
                <Button
                  onClick={() => {
                    setEditingSequence(undefined)
                    setIsSequenceEditorOpen(true)
                  }}
                  className="gap-2 neon-glow"
                >
                  <Plus className="h-4 w-4" />
                  Nova Sequência
                </Button>
              </div>

              <div className="space-y-4">
                {sequences.map((sequence) => (
                  <div
                    key={sequence.id}
                    className="rounded-xl border border-border bg-card p-4 hover:border-primary/50 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold text-foreground">{sequence.name}</h3>
                          <Badge variant={sequence.isActive ? "default" : "secondary"}>
                            {sequence.isActive ? "Ativa" : "Inativa"}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">{sequence.description}</p>

                        <div className="flex items-center gap-4 text-sm">
                          <div className="flex items-center gap-2">
                            <Zap className="h-4 w-4 text-neon-purple" />
                            <span className="text-muted-foreground">
                              Gatilho: <span className="text-foreground font-medium">{sequence.trigger}</span>
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Mail className="h-4 w-4 text-neon-cyan" />
                            <span className="text-muted-foreground">{sequence.steps.length} email(s)</span>
                          </div>
                        </div>

                        {/* Steps visualization */}
                        <div className="flex items-center gap-2 mt-4">
                          {sequence.steps.map((step, index) => (
                            <div key={step.id} className="flex items-center">
                              <div className="flex items-center gap-1 rounded-lg bg-background/50 px-2 py-1">
                                <Mail className="h-3 w-3 text-primary" />
                                <span className="text-xs">{getTemplateName(step.templateId)}</span>
                              </div>
                              {index < sequence.steps.length - 1 && (
                                <div className="flex items-center gap-1 px-2 text-muted-foreground">
                                  <Clock className="h-3 w-3" />
                                  <span className="text-xs">
                                    {step.delayDays > 0 && `${step.delayDays}d`}
                                    {step.delayDays > 0 && step.delayHours > 0 && " "}
                                    {step.delayHours > 0 && `${step.delayHours}h`}
                                  </span>
                                  <span className="text-xs">→</span>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Switch
                          checked={sequence.isActive}
                          onCheckedChange={(checked) => updateSequence(sequence.id, { isActive: checked })}
                        />
                        <Button variant="ghost" size="icon" onClick={() => openEditSequence(sequence)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive"
                          onClick={() => deleteSequence(sequence.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}

                {sequences.length === 0 && (
                  <div className="rounded-xl border border-dashed border-border p-12 text-center">
                    <Zap className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-semibold text-foreground mb-2">Nenhuma sequência criada</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Crie sequências automáticas para nutrir seus leads
                    </p>
                    <Button onClick={() => setIsSequenceEditorOpen(true)} className="gap-2 neon-glow">
                      <Plus className="h-4 w-4" />
                      Criar Primeira Sequência
                    </Button>
                  </div>
                )}
              </div>
            </TabsContent>

            {/* History Tab */}
            <TabsContent value="history" className="space-y-6">
              <h2 className="text-lg font-semibold">Histórico de Envios</h2>

              {logs.length > 0 ? (
                <div className="rounded-xl border border-border bg-card overflow-hidden">
                  <table className="w-full">
                    <thead className="border-b border-border bg-background/50">
                      <tr>
                        <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Destinatário</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Assunto</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Status</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Enviado</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {logs
                        .sort((a, b) => new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime())
                        .map((log) => {
                          const StatusIcon = statusIcons[log.status]
                          return (
                            <tr key={log.id} className="hover:bg-background/50">
                              <td className="px-4 py-3">
                                <div>
                                  <p className="text-sm font-medium text-foreground">
                                    {getClientName(log.recipientId)}
                                  </p>
                                  <p className="text-xs text-muted-foreground">{log.recipientEmail}</p>
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                <p className="text-sm text-foreground line-clamp-1">{log.subject}</p>
                              </td>
                              <td className="px-4 py-3">
                                <div className={`flex items-center gap-2 ${statusColors[log.status]}`}>
                                  <StatusIcon className="h-4 w-4" />
                                  <span className="text-sm capitalize">{log.status}</span>
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                <p className="text-sm text-muted-foreground">
                                  {formatDistanceToNow(new Date(log.sentAt), {
                                    addSuffix: true,
                                    locale: ptBR,
                                  })}
                                </p>
                              </td>
                            </tr>
                          )
                        })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-border p-12 text-center">
                  <History className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">Nenhum email enviado ainda</h3>
                  <p className="text-sm text-muted-foreground">Os envios aparecerão aqui quando você disparar emails</p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>

      {/* Template Editor Dialog */}
      <Dialog open={isTemplateEditorOpen} onOpenChange={setIsTemplateEditorOpen}>
        <DialogContent className="max-w-3xl bg-card border-border max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingTemplate ? "Editar Template" : "Novo Template de Email"}</DialogTitle>
          </DialogHeader>
          <EmailTemplateEditor
            template={editingTemplate}
            onSave={handleSaveTemplate}
            onCancel={() => {
              setIsTemplateEditorOpen(false)
              setEditingTemplate(undefined)
            }}
          />
        </DialogContent>
      </Dialog>

      {/* Sequence Editor Dialog */}
      <Dialog open={isSequenceEditorOpen} onOpenChange={setIsSequenceEditorOpen}>
        <DialogContent className="max-w-3xl bg-card border-border max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingSequence ? "Editar Sequência" : "Nova Sequência Automática"}</DialogTitle>
          </DialogHeader>
          <EmailSequenceEditor
            sequence={editingSequence}
            templates={templates}
            onSave={handleSaveSequence}
            onCancel={() => {
              setIsSequenceEditorOpen(false)
              setEditingSequence(undefined)
            }}
          />
        </DialogContent>
      </Dialog>

      {/* Send Email Dialog */}
      <SendEmailDialog open={isSendDialogOpen} onOpenChange={setIsSendDialogOpen} />

      {/* Template Preview Dialog */}
      <Dialog open={!!previewTemplate} onOpenChange={() => setPreviewTemplate(null)}>
        <DialogContent className="max-w-2xl bg-card border-border">
          <DialogHeader>
            <DialogTitle>{previewTemplate?.name}</DialogTitle>
          </DialogHeader>
          {previewTemplate && (
            <div className="space-y-4">
              <div className="rounded-lg bg-background/50 p-4">
                <p className="text-xs text-muted-foreground mb-1">Assunto:</p>
                <p className="font-semibold">{previewTemplate.subject}</p>
              </div>
              <div className="rounded-lg bg-background/50 p-4">
                <p className="text-xs text-muted-foreground mb-2">Corpo:</p>
                <div className="whitespace-pre-wrap text-sm">{previewTemplate.body}</div>
              </div>
              {previewTemplate.variables.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {previewTemplate.variables.map((v) => (
                    <Badge key={v} variant="outline">
                      {`{{${v}}}`}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
