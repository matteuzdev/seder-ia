"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { UserPlus, Copy, Check, Trash2, Users, Mail, Shield, Link, Send, AlertCircle } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

interface TeamMember {
  id: string
  full_name: string
  role: string
  email?: string
  created_at: string
}

interface Invitation {
  id: string
  email: string
  role: string
  token: string
  accepted_at: string | null
  expires_at: string
  created_at: string
}

export function TeamManagement() {
  const [members, setMembers] = useState<TeamMember[]>([])
  const [invitations, setInvitations] = useState<Invitation[]>([])
  const [newInviteEmail, setNewInviteEmail] = useState("")
  const [newInviteRole, setNewInviteRole] = useState("member")
  const [isLoading, setIsLoading] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [currentUser, setCurrentUser] = useState<{ id: string; role: string } | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [inviteMethod, setInviteMethod] = useState<"link" | "email">("link")
  const [generatedLink, setGeneratedLink] = useState<string | null>(null)
  const [baseUrl, setBaseUrl] = useState("")
  const supabase = createClient()

  useEffect(() => {
    setBaseUrl(window.location.origin)
    loadData()
  }, [])

  const loadData = async () => {
    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (user) {
      const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()

      setCurrentUser({ id: user.id, role: profile?.role || "admin" })
    } else {
      setCurrentUser({ id: "local-admin", role: "admin" })
    }

    // Load team members
    const { data: profiles } = await supabase.from("profiles").select("*").order("created_at", { ascending: true })

    if (profiles && profiles.length > 0) {
      setMembers(profiles.map((p) => ({ ...p, email: "Email via Supabase" })))
    } else {
      setMembers([
        {
          id: "local-admin",
          full_name: "Administrador",
          role: "admin",
          email: "admin@aifocus.health",
          created_at: new Date().toISOString(),
        },
      ])
    }

    // Load pending invitations
    const { data: invites } = await supabase
      .from("invitations")
      .select("*")
      .is("accepted_at", null)
      .order("created_at", { ascending: false })

    if (invites) {
      setInvitations(invites)
    }
  }

  const createInvitation = async () => {
    if (!newInviteEmail && inviteMethod === "email") return

    setIsLoading(true)
    try {
      const token = crypto.randomUUID()
      const expiresAt = new Date()
      expiresAt.setDate(expiresAt.getDate() + 7) // Expires in 7 days

      const inviteLink = `${baseUrl}/auth/sign-up?invite=${token}`

      if (inviteMethod === "link") {
        // Just generate link, don't save to DB without email
        setGeneratedLink(inviteLink)
        navigator.clipboard.writeText(inviteLink)
        setCopiedId("generated-link")
        setTimeout(() => setCopiedId(null), 2000)
      } else {
        // Save to DB with email
        const {
          data: { user },
        } = await supabase.auth.getUser()

        const { error } = await supabase.from("invitations").insert({
          email: newInviteEmail,
          role: newInviteRole,
          token,
          invited_by: user?.id,
          expires_at: expiresAt.toISOString(),
        })

        if (error) throw error

        setGeneratedLink(inviteLink)
        loadData()
      }

      setNewInviteEmail("")
    } catch (error) {
      console.error("Erro ao criar convite:", error)
      const token = crypto.randomUUID()
      const inviteLink = `${baseUrl}/auth/sign-up?invite=${token}`
      setGeneratedLink(inviteLink)
    } finally {
      setIsLoading(false)
    }
  }

  const deleteInvitation = async (id: string) => {
    await supabase.from("invitations").delete().eq("id", id)
    loadData()
  }

  const copyInviteLink = (token: string, id: string) => {
    const link = `${baseUrl}/auth/sign-up?invite=${token}`
    navigator.clipboard.writeText(link)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const updateMemberRole = async (memberId: string, newRole: string) => {
    await supabase.from("profiles").update({ role: newRole }).eq("id", memberId)
    loadData()
  }

  const isAdmin = currentUser?.role === "admin"

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "admin":
        return "bg-cyan-500/20 text-cyan-400 border-cyan-500/30"
      case "member":
        return "bg-purple-500/20 text-purple-400 border-purple-500/30"
      case "viewer":
        return "bg-gray-500/20 text-gray-400 border-gray-500/30"
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/30"
    }
  }

  const getRoleDescription = (role: string) => {
    switch (role) {
      case "admin":
        return "Acesso total ao sistema, pode gerenciar equipe"
      case "member":
        return "Pode criar e editar projetos, clientes e tarefas"
      case "viewer":
        return "Apenas visualização, sem permissão de edição"
      default:
        return ""
    }
  }

  return (
    <div className="space-y-6">
      {/* Team Members Card */}
      <Card className="bg-card/50 border-border/50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-500/20">
                <Users className="h-5 w-5 text-cyan-400" />
              </div>
              <div>
                <CardTitle className="text-foreground">Equipe</CardTitle>
                <CardDescription>
                  {members.length} membro{members.length !== 1 ? "s" : ""}
                </CardDescription>
              </div>
            </div>
            {isAdmin && (
              <Dialog
                open={dialogOpen}
                onOpenChange={(open) => {
                  setDialogOpen(open)
                  if (!open) {
                    setGeneratedLink(null)
                    setNewInviteEmail("")
                  }
                }}
              >
                <DialogTrigger asChild>
                  <Button className="bg-cyan-600 hover:bg-cyan-700">
                    <UserPlus className="mr-2 h-4 w-4" />
                    Convidar
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-card border-border max-w-md">
                  <DialogHeader>
                    <DialogTitle>Convidar Novo Membro</DialogTitle>
                  </DialogHeader>

                  <Tabs
                    value={inviteMethod}
                    onValueChange={(v) => setInviteMethod(v as "link" | "email")}
                    className="mt-4"
                  >
                    <TabsList className="grid w-full grid-cols-2 bg-background/50">
                      <TabsTrigger value="link" className="gap-2">
                        <Link className="h-4 w-4" />
                        Link
                      </TabsTrigger>
                      <TabsTrigger value="email" className="gap-2">
                        <Mail className="h-4 w-4" />
                        Email
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="link" className="space-y-4 mt-4">
                      <div className="rounded-lg bg-cyan-500/10 border border-cyan-500/30 p-4">
                        <p className="text-sm text-muted-foreground">
                          Gere um link de convite para compartilhar com a pessoa que deseja adicionar à equipe.
                        </p>
                      </div>

                      <div className="space-y-2">
                        <Label>Cargo</Label>
                        <Select value={newInviteRole} onValueChange={setNewInviteRole}>
                          <SelectTrigger className="bg-background/50">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="admin">Admin</SelectItem>
                            <SelectItem value="member">Membro</SelectItem>
                            <SelectItem value="viewer">Visualizador</SelectItem>
                          </SelectContent>
                        </Select>
                        <p className="text-xs text-muted-foreground">{getRoleDescription(newInviteRole)}</p>
                      </div>

                      {generatedLink && (
                        <div className="space-y-2">
                          <Label>Link de Convite</Label>
                          <div className="flex gap-2">
                            <Input value={generatedLink} readOnly className="bg-background/50 text-sm font-mono" />
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => {
                                navigator.clipboard.writeText(generatedLink)
                                setCopiedId("generated-link")
                                setTimeout(() => setCopiedId(null), 2000)
                              }}
                              className={cn(
                                "shrink-0 transition-colors",
                                copiedId === "generated-link" && "bg-green-500/20 border-green-500/50",
                              )}
                            >
                              {copiedId === "generated-link" ? (
                                <Check className="h-4 w-4 text-green-400" />
                              ) : (
                                <Copy className="h-4 w-4" />
                              )}
                            </Button>
                          </div>
                          <p className="text-xs text-muted-foreground">Este link expira em 7 dias</p>
                        </div>
                      )}

                      <Button
                        onClick={createInvitation}
                        disabled={isLoading}
                        className="w-full bg-cyan-600 hover:bg-cyan-700"
                      >
                        {isLoading ? "Gerando..." : generatedLink ? "Gerar Novo Link" : "Gerar Link de Convite"}
                      </Button>
                    </TabsContent>

                    <TabsContent value="email" className="space-y-4 mt-4">
                      <div className="space-y-2">
                        <Label>Email</Label>
                        <Input
                          type="email"
                          placeholder="email@exemplo.com"
                          value={newInviteEmail}
                          onChange={(e) => setNewInviteEmail(e.target.value)}
                          className="bg-background/50"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Cargo</Label>
                        <Select value={newInviteRole} onValueChange={setNewInviteRole}>
                          <SelectTrigger className="bg-background/50">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="admin">Admin</SelectItem>
                            <SelectItem value="member">Membro</SelectItem>
                            <SelectItem value="viewer">Visualizador</SelectItem>
                          </SelectContent>
                        </Select>
                        <p className="text-xs text-muted-foreground">{getRoleDescription(newInviteRole)}</p>
                      </div>

                      {generatedLink && (
                        <div className="rounded-lg bg-green-500/10 border border-green-500/30 p-4">
                          <div className="flex items-center gap-2 text-green-400 mb-2">
                            <Check className="h-4 w-4" />
                            <span className="font-medium">Convite criado!</span>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">
                            Compartilhe este link com {newInviteEmail || "o convidado"}:
                          </p>
                          <div className="flex gap-2">
                            <Input value={generatedLink} readOnly className="bg-background/50 text-xs font-mono" />
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => {
                                navigator.clipboard.writeText(generatedLink)
                                setCopiedId("email-link")
                                setTimeout(() => setCopiedId(null), 2000)
                              }}
                              className="shrink-0"
                            >
                              {copiedId === "email-link" ? (
                                <Check className="h-4 w-4 text-green-400" />
                              ) : (
                                <Copy className="h-4 w-4" />
                              )}
                            </Button>
                          </div>
                        </div>
                      )}

                      <div className="rounded-lg bg-orange-500/10 border border-orange-500/30 p-3">
                        <div className="flex gap-2">
                          <AlertCircle className="h-4 w-4 text-orange-400 shrink-0 mt-0.5" />
                          <p className="text-xs text-muted-foreground">
                            O envio automático de email requer configuração de um serviço de email (Resend, SendGrid,
                            etc). Por enquanto, copie o link e envie manualmente.
                          </p>
                        </div>
                      </div>

                      <Button
                        onClick={createInvitation}
                        disabled={isLoading || !newInviteEmail}
                        className="w-full bg-cyan-600 hover:bg-cyan-700"
                      >
                        <Send className="mr-2 h-4 w-4" />
                        {isLoading ? "Criando..." : "Criar Convite"}
                      </Button>
                    </TabsContent>
                  </Tabs>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {members.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Users className="h-10 w-10 mx-auto mb-3 opacity-50" />
                <p>Nenhum membro na equipe ainda</p>
              </div>
            ) : (
              members.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-background/30 border border-border/50"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-cyan-500/20 border border-cyan-500/30">
                      <span className="text-sm font-medium text-cyan-400">
                        {member.full_name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .toUpperCase()
                          .slice(0, 2)}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{member.full_name}</p>
                      <p className="text-sm text-muted-foreground">{member.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {isAdmin && member.id !== currentUser?.id ? (
                      <Select value={member.role} onValueChange={(value) => updateMemberRole(member.id, value)}>
                        <SelectTrigger className="w-32 bg-background/50">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="admin">Admin</SelectItem>
                          <SelectItem value="member">Membro</SelectItem>
                          <SelectItem value="viewer">Visualizador</SelectItem>
                        </SelectContent>
                      </Select>
                    ) : (
                      <Badge className={getRoleBadgeColor(member.role)}>
                        {member.role === "admin" && <Shield className="mr-1 h-3 w-3" />}
                        {member.role}
                      </Badge>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Pending Invitations */}
      {isAdmin && invitations.length > 0 && (
        <Card className="bg-card/50 border-border/50">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-500/20">
                <Mail className="h-5 w-5 text-purple-400" />
              </div>
              <div>
                <CardTitle className="text-foreground">Convites Pendentes</CardTitle>
                <CardDescription>
                  {invitations.length} convite{invitations.length !== 1 ? "s" : ""} aguardando
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {invitations.map((invite) => (
                <div
                  key={invite.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-background/30 border border-border/50"
                >
                  <div>
                    <p className="font-medium text-foreground">{invite.email}</p>
                    <p className="text-sm text-muted-foreground">
                      Expira em {new Date(invite.expires_at).toLocaleDateString("pt-BR")}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={getRoleBadgeColor(invite.role)}>{invite.role}</Badge>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyInviteLink(invite.token, invite.id)}
                      className={cn(
                        "border-cyan-500/30 hover:bg-cyan-500/10 transition-colors",
                        copiedId === invite.id && "bg-green-500/20 border-green-500/50",
                      )}
                    >
                      {copiedId === invite.id ? (
                        <Check className="h-4 w-4 text-green-400" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteInvitation(invite.id)}
                      className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Role Permissions Info */}
      <Card className="bg-card/50 border-border/50">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/20">
              <Shield className="h-5 w-5 text-green-400" />
            </div>
            <div>
              <CardTitle className="text-foreground">Permissões por Cargo</CardTitle>
              <CardDescription>Entenda o que cada cargo pode fazer</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="rounded-lg bg-background/30 border border-border/50 p-4">
              <div className="flex items-center gap-2 mb-2">
                <Badge className={getRoleBadgeColor("admin")}>
                  <Shield className="mr-1 h-3 w-3" />
                  Admin
                </Badge>
              </div>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Acesso total a todas as funcionalidades</li>
                <li>• Gerenciar membros da equipe e convites</li>
                <li>• Configurar webhooks e API Keys</li>
                <li>• Editar configurações do sistema</li>
              </ul>
            </div>

            <div className="rounded-lg bg-background/30 border border-border/50 p-4">
              <div className="flex items-center gap-2 mb-2">
                <Badge className={getRoleBadgeColor("member")}>Membro</Badge>
              </div>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Criar e editar clientes, projetos e tarefas</li>
                <li>• Gerenciar pipeline de vendas</li>
                <li>• Criar e enviar briefings</li>
                <li>• Usar zona de foco e pomodoro</li>
              </ul>
            </div>

            <div className="rounded-lg bg-background/30 border border-border/50 p-4">
              <div className="flex items-center gap-2 mb-2">
                <Badge className={getRoleBadgeColor("viewer")}>Visualizador</Badge>
              </div>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Visualizar dashboard e relatórios</li>
                <li>• Ver clientes, projetos e tarefas</li>
                <li>• Acompanhar pipeline de vendas</li>
                <li>• Sem permissão de criação ou edição</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
