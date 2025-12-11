"use client"

import { useState, useEffect } from "react"
import type { BriefingField, BriefingTemplate } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import {
  Plus,
  Trash2,
  GripVertical,
  Copy,
  ExternalLink,
  Eye,
  Link,
  Check,
  Loader2,
  Database,
  HardDrive,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { createBrowserClient } from "@supabase/ssr"

const fieldTypes = [
  { value: "text", label: "Texto Curto" },
  { value: "textarea", label: "Texto Longo" },
  { value: "email", label: "Email" },
  { value: "phone", label: "Telefone" },
  { value: "number", label: "Número" },
  { value: "date", label: "Data" },
  { value: "select", label: "Seleção Única" },
  { value: "multiselect", label: "Seleção Múltipla" },
  { value: "checkbox", label: "Checkbox" },
]

const categories = [
  { value: "ai-agents", label: "Agentes de IA" },
  { value: "websites", label: "Websites" },
  { value: "custom-systems", label: "Sistemas" },
  { value: "automations", label: "Automações" },
  { value: "general", label: "Geral" },
]

const createSupabaseClient = () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!supabaseUrl || !supabaseKey) return null
  return createBrowserClient(supabaseUrl, supabaseKey)
}

export function BriefingEditor() {
  const [templates, setTemplates] = useState<BriefingTemplate[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [storageMode, setStorageMode] = useState<"database" | "local">("database")
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [editingTemplate, setEditingTemplate] = useState<BriefingTemplate | null>(null)
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null)
  const [newTemplate, setNewTemplate] = useState({
    name: "",
    description: "",
    category: "general",
    fields: [] as BriefingField[],
    isActive: true,
    customSlug: "",
  })

  useEffect(() => {
    const loadTemplates = async () => {
      setIsLoading(true)
      const supabase = createSupabaseClient()

      if (supabase) {
        try {
          const { data, error } = await supabase
            .from("briefing_templates")
            .select("*")
            .order("created_at", { ascending: false })

          if (!error && data) {
            setTemplates(
              data.map((t) => ({
                id: t.id,
                name: t.name,
                description: t.description || "",
                category: t.category || "general",
                fields: t.fields || [],
                slug: t.slug,
                isActive: t.is_active,
              })),
            )
            setStorageMode("database")
            setIsLoading(false)
            return
          }
        } catch (err) {
          console.log("[v0] Supabase error, falling back to localStorage:", err)
        }
      }

      // Fallback to localStorage
      const stored = localStorage.getItem("aifh-briefing-templates")
      if (stored) {
        setTemplates(JSON.parse(stored))
      }
      setStorageMode("local")
      setIsLoading(false)
    }

    loadTemplates()
  }, [])

  const saveTemplateToDb = async (template: Omit<BriefingTemplate, "id"> & { id?: string }) => {
    const supabase = createSupabaseClient()
    if (!supabase) return null

    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return null

    const dbTemplate = {
      user_id: user.id,
      name: template.name,
      description: template.description,
      category: template.category,
      fields: template.fields,
      slug: template.slug,
      is_active: template.isActive,
    }

    if (template.id) {
      // Update existing
      const { data, error } = await supabase
        .from("briefing_templates")
        .update(dbTemplate)
        .eq("id", template.id)
        .select()
        .single()

      if (error) throw error
      return data
    } else {
      // Insert new
      const { data, error } = await supabase.from("briefing_templates").insert(dbTemplate).select().single()

      if (error) throw error
      return data
    }
  }

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
  }

  const isSlugUnique = (slug: string, excludeId?: string) => {
    return !templates.some((t) => t.slug === slug && t.id !== excludeId)
  }

  const addField = (template: typeof newTemplate, setTemplate: (t: typeof newTemplate) => void) => {
    const newField: BriefingField = {
      id: `f-${Date.now()}`,
      type: "text",
      label: "",
      required: false,
    }
    setTemplate({ ...template, fields: [...template.fields, newField] })
  }

  const updateField = (
    template: typeof newTemplate,
    setTemplate: (t: typeof newTemplate) => void,
    fieldId: string,
    updates: Partial<BriefingField>,
  ) => {
    setTemplate({
      ...template,
      fields: template.fields.map((f) => (f.id === fieldId ? { ...f, ...updates } : f)),
    })
  }

  const removeField = (template: typeof newTemplate, setTemplate: (t: typeof newTemplate) => void, fieldId: string) => {
    setTemplate({
      ...template,
      fields: template.fields.filter((f) => f.id !== fieldId),
    })
  }

  const handleCreate = async () => {
    if (newTemplate.name && newTemplate.fields.length > 0) {
      const slug = newTemplate.customSlug || generateSlug(newTemplate.name)
      if (!isSlugUnique(slug)) {
        alert("Este slug já está em uso. Por favor, escolha outro.")
        return
      }

      setIsSaving(true)
      try {
        const templateData = { ...newTemplate, slug }
        const saved = await saveTemplateToDb(templateData)

        if (saved) {
          setTemplates((prev) => [
            {
              id: saved.id,
              name: saved.name,
              description: saved.description || "",
              category: saved.category || "general",
              fields: saved.fields || [],
              slug: saved.slug,
              isActive: saved.is_active,
            },
            ...prev,
          ])
          setStorageMode("database")
        } else {
          // Fallback to localStorage
          const id = `tpl-${Date.now()}`
          const newTpl = { ...templateData, id }
          setTemplates((prev) => {
            const updated = [newTpl, ...prev]
            localStorage.setItem("aifh-briefing-templates", JSON.stringify(updated))
            return updated
          })
          setStorageMode("local")
        }

        setNewTemplate({ name: "", description: "", category: "general", fields: [], isActive: true, customSlug: "" })
        setIsCreateOpen(false)
      } catch (err) {
        console.error("[v0] Error saving template:", err)
        alert("Erro ao salvar template. Tente novamente.")
      } finally {
        setIsSaving(false)
      }
    }
  }

  const handleUpdate = async () => {
    if (editingTemplate) {
      if (!isSlugUnique(editingTemplate.slug, editingTemplate.id)) {
        alert("Este slug já está em uso. Por favor, escolha outro.")
        return
      }

      setIsSaving(true)
      try {
        const saved = await saveTemplateToDb(editingTemplate)

        if (saved) {
          setTemplates((prev) =>
            prev.map((t) =>
              t.id === editingTemplate.id
                ? {
                    id: saved.id,
                    name: saved.name,
                    description: saved.description || "",
                    category: saved.category || "general",
                    fields: saved.fields || [],
                    slug: saved.slug,
                    isActive: saved.is_active,
                  }
                : t,
            ),
          )
        } else {
          // Fallback to localStorage
          setTemplates((prev) => {
            const updated = prev.map((t) => (t.id === editingTemplate.id ? editingTemplate : t))
            localStorage.setItem("aifh-briefing-templates", JSON.stringify(updated))
            return updated
          })
        }

        setEditingTemplate(null)
      } catch (err) {
        console.error("[v0] Error updating template:", err)
        alert("Erro ao atualizar template. Tente novamente.")
      } finally {
        setIsSaving(false)
      }
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Tem certeza que deseja excluir este template?")) return

    const supabase = createSupabaseClient()
    if (supabase) {
      try {
        await supabase.from("briefing_templates").delete().eq("id", id)
      } catch (err) {
        console.error("[v0] Error deleting from database:", err)
      }
    }

    setTemplates((prev) => {
      const updated = prev.filter((t) => t.id !== id)
      localStorage.setItem("aifh-briefing-templates", JSON.stringify(updated))
      return updated
    })
  }

  const copyFormUrl = (slug: string) => {
    const url = `${window.location.origin}/form/${slug}`
    navigator.clipboard.writeText(url)
    setCopiedSlug(slug)
    setTimeout(() => setCopiedSlug(null), 2000)
  }

  const renderFieldEditor = (template: typeof newTemplate | BriefingTemplate, setTemplate: (t: any) => void) => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label>Campos do Formulário</Label>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => addField(template as typeof newTemplate, setTemplate)}
        >
          <Plus className="mr-1 h-3 w-3" />
          Adicionar Campo
        </Button>
      </div>

      <div className="space-y-3">
        {template.fields.map((field, index) => (
          <div key={field.id} className="rounded-lg border border-border bg-background/50 p-3 space-y-3">
            <div className="flex items-center gap-2">
              <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />
              <span className="text-xs text-muted-foreground">#{index + 1}</span>
              <div className="flex-1" />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-destructive"
                onClick={() => removeField(template as typeof newTemplate, setTemplate, field.id)}
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <div className="space-y-1">
                <Label className="text-xs">Tipo</Label>
                <Select
                  value={field.type}
                  onValueChange={(v) =>
                    updateField(template as typeof newTemplate, setTemplate, field.id, {
                      type: v as BriefingField["type"],
                    })
                  }
                >
                  <SelectTrigger className="h-8">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {fieldTypes.map((t) => (
                      <SelectItem key={t.value} value={t.value}>
                        {t.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label className="text-xs">Label</Label>
                <Input
                  className="h-8"
                  value={field.label}
                  onChange={(e) =>
                    updateField(template as typeof newTemplate, setTemplate, field.id, {
                      label: e.target.value,
                    })
                  }
                  placeholder="Ex: Nome completo"
                />
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Switch
                  checked={field.required}
                  onCheckedChange={(checked) =>
                    updateField(template as typeof newTemplate, setTemplate, field.id, {
                      required: checked,
                    })
                  }
                />
                <Label className="text-xs">Obrigatório</Label>
              </div>
            </div>

            {(field.type === "select" || field.type === "multiselect") && (
              <div className="space-y-1">
                <Label className="text-xs">Opções (separadas por vírgula)</Label>
                <Input
                  className="h-8"
                  value={field.options?.join(", ") || ""}
                  onChange={(e) =>
                    updateField(template as typeof newTemplate, setTemplate, field.id, {
                      options: e.target.value
                        .split(",")
                        .map((o) => o.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder="Opção 1, Opção 2, Opção 3"
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 text-cyan-400 animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        {storageMode === "database" ? (
          <>
            <Database className="h-3 w-3 text-green-400" />
            <span>Salvando no banco de dados (formulários públicos funcionam)</span>
          </>
        ) : (
          <>
            <HardDrive className="h-3 w-3 text-yellow-400" />
            <span>Salvando localmente (faça login para habilitar formulários públicos)</span>
          </>
        )}
      </div>

      {/* Create Button */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogTrigger asChild>
          <Button className="gap-2 neon-glow">
            <Plus className="h-4 w-4" />
            Novo Template
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-card border-border">
          <DialogHeader>
            <DialogTitle>Criar Template de Briefing</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Nome do Template</Label>
                <Input
                  value={newTemplate.name}
                  onChange={(e) => setNewTemplate({ ...newTemplate, name: e.target.value })}
                  placeholder="Ex: Briefing de Chatbot"
                />
              </div>
              <div className="space-y-2">
                <Label>Categoria</Label>
                <Select
                  value={newTemplate.category}
                  onValueChange={(v) => setNewTemplate({ ...newTemplate, category: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c.value} value={c.value}>
                        {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Link className="h-4 w-4" />
                Slug da URL (opcional)
              </Label>
              <div className="flex gap-2 items-center">
                <span className="text-sm text-muted-foreground">/form/</span>
                <Input
                  value={newTemplate.customSlug}
                  onChange={(e) =>
                    setNewTemplate({
                      ...newTemplate,
                      customSlug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""),
                    })
                  }
                  placeholder={generateSlug(newTemplate.name) || "meu-briefing"}
                  className="flex-1"
                />
              </div>
              <p className="text-xs text-muted-foreground">Deixe vazio para gerar automaticamente a partir do nome</p>
            </div>
            <div className="space-y-2">
              <Label>Descrição</Label>
              <Textarea
                value={newTemplate.description}
                onChange={(e) => setNewTemplate({ ...newTemplate, description: e.target.value })}
                placeholder="Descreva o propósito deste briefing"
              />
            </div>
            {renderFieldEditor(newTemplate, setNewTemplate)}
            <Button
              onClick={handleCreate}
              className="w-full"
              disabled={!newTemplate.name || newTemplate.fields.length === 0 || isSaving}
            >
              {isSaving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Salvando...
                </>
              ) : (
                "Criar Template"
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={!!editingTemplate} onOpenChange={(open) => !open && setEditingTemplate(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-card border-border">
          <DialogHeader>
            <DialogTitle>Editar Template</DialogTitle>
          </DialogHeader>
          {editingTemplate && (
            <div className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Nome do Template</Label>
                  <Input
                    value={editingTemplate.name}
                    onChange={(e) => setEditingTemplate({ ...editingTemplate, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Categoria</Label>
                  <Select
                    value={editingTemplate.category}
                    onValueChange={(v) => setEditingTemplate({ ...editingTemplate, category: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((c) => (
                        <SelectItem key={c.value} value={c.value}>
                          {c.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Link className="h-4 w-4" />
                  Slug da URL
                </Label>
                <div className="flex gap-2 items-center">
                  <span className="text-sm text-muted-foreground">/form/</span>
                  <Input
                    value={editingTemplate.slug}
                    onChange={(e) =>
                      setEditingTemplate({
                        ...editingTemplate,
                        slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""),
                      })
                    }
                    className="flex-1"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  URL completa: {typeof window !== "undefined" ? window.location.origin : ""}/form/
                  {editingTemplate.slug}
                </p>
              </div>
              <div className="space-y-2">
                <Label>Descrição</Label>
                <Textarea
                  value={editingTemplate.description}
                  onChange={(e) => setEditingTemplate({ ...editingTemplate, description: e.target.value })}
                />
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  checked={editingTemplate.isActive}
                  onCheckedChange={(checked) => setEditingTemplate({ ...editingTemplate, isActive: checked })}
                />
                <Label>Template Ativo</Label>
              </div>
              {renderFieldEditor(editingTemplate, setEditingTemplate)}
              <Button onClick={handleUpdate} className="w-full" disabled={isSaving}>
                {isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Salvando...
                  </>
                ) : (
                  "Salvar Alterações"
                )}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Templates Grid */}
      {templates.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card/50 p-12 text-center">
          <p className="text-muted-foreground">Nenhum template criado ainda.</p>
          <p className="text-sm text-muted-foreground mt-1">Crie seu primeiro template de briefing!</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {templates.map((template) => (
            <div key={template.id} className="rounded-xl border border-border bg-card p-4 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-foreground">{template.name}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2">{template.description}</p>
                </div>
                <Badge variant={template.isActive ? "default" : "secondary"}>
                  {template.isActive ? "Ativo" : "Inativo"}
                </Badge>
              </div>

              <div className="flex flex-wrap gap-2">
                <Badge variant="outline">{categories.find((c) => c.value === template.category)?.label}</Badge>
                <Badge variant="outline">{template.fields.length} campos</Badge>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className={cn(
                    "flex-1 gap-1 bg-transparent transition-all duration-300",
                    copiedSlug === template.slug && "bg-green-500/20 border-green-500/50 text-green-400",
                  )}
                  onClick={() => copyFormUrl(template.slug)}
                >
                  {copiedSlug === template.slug ? (
                    <>
                      <Check className="h-3 w-3" />
                      Copiado!
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      Link
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1 bg-transparent"
                  onClick={() => window.open(`/form/${template.slug}`, "_blank")}
                >
                  <ExternalLink className="h-3 w-3" />
                </Button>
                <Button variant="outline" size="sm" onClick={() => setEditingTemplate(template)}>
                  <Eye className="h-3 w-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-destructive"
                  onClick={() => handleDelete(template.id)}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
