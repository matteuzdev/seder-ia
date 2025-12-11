"use client"

import type React from "react"
import { useParams } from "next/navigation"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Zap, CheckCircle, Loader2, AlertCircle } from "lucide-react"
import { cn } from "@/lib/utils"

interface BriefingField {
  id: string
  type: "text" | "textarea" | "select" | "multiselect" | "checkbox" | "number" | "date" | "email" | "phone"
  label: string
  placeholder?: string
  required: boolean
  options?: string[]
}

interface BriefingTemplate {
  id: string
  name: string
  description: string
  fields: BriefingField[]
  slug: string
  isActive?: boolean
}

export default function PublicFormPage() {
  const params = useParams()
  const slug = params.slug as string

  const [template, setTemplate] = useState<BriefingTemplate | null>(null)
  const [formData, setFormData] = useState<Record<string, unknown>>({})
  const [submitted, setSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadTemplate = async () => {
      try {
        // Fetch from public API - no auth required
        const response = await fetch(`/api/public/briefing/${slug}`)
        const result = await response.json()

        if (response.ok && result.data) {
          setTemplate(result.data)
          setError(null)
        } else {
          setError(result.error || "Formulário não encontrado")
        }
      } catch (err) {
        console.error("[v0] Error loading template:", err)
        setError("Erro ao carregar formulário")
      } finally {
        setIsLoading(false)
      }
    }

    loadTemplate()
  }, [slug])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      // Find email field for contact info
      const emailField = template?.fields.find((f) => f.type === "email")
      const nameField = template?.fields.find((f) => f.label.toLowerCase().includes("nome"))

      const response = await fetch("/api/public/briefing/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateId: template!.id,
          templateName: template!.name,
          data: formData,
          contactEmail: emailField ? formData[emailField.label] : null,
          contactName: nameField ? formData[nameField.label] : null,
        }),
      })

      if (response.ok) {
        setSubmitted(true)
      } else {
        const result = await response.json()
        setError(result.error || "Erro ao enviar formulário")
      }
    } catch (err) {
      console.error("[v0] Error submitting form:", err)
      setError("Erro ao enviar formulário. Tente novamente.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const updateField = (label: string, value: unknown) => {
    setFormData((prev) => ({ ...prev, [label]: value }))
  }

  const toggleMultiSelect = (label: string, option: string) => {
    const current = (formData[label] as string[]) || []
    const updated = current.includes(option) ? current.filter((o: string) => o !== option) : [...current, option]
    updateField(label, updated)
  }

  const renderField = (field: BriefingField) => {
    switch (field.type) {
      case "text":
      case "email":
      case "phone":
        return (
          <Input
            type={field.type === "phone" ? "tel" : field.type}
            placeholder={field.placeholder}
            value={(formData[field.label] as string) || ""}
            onChange={(e) => updateField(field.label, e.target.value)}
            required={field.required}
            className="bg-[#1a1a2e]/50 border-white/10 focus:border-cyan-500/50 h-12"
          />
        )
      case "number":
        return (
          <Input
            type="number"
            placeholder={field.placeholder}
            value={(formData[field.label] as string) || ""}
            onChange={(e) => updateField(field.label, e.target.value)}
            required={field.required}
            className="bg-[#1a1a2e]/50 border-white/10 focus:border-cyan-500/50 h-12"
          />
        )
      case "date":
        return (
          <Input
            type="date"
            value={(formData[field.label] as string) || ""}
            onChange={(e) => updateField(field.label, e.target.value)}
            required={field.required}
            className="bg-[#1a1a2e]/50 border-white/10 focus:border-cyan-500/50 h-12"
          />
        )
      case "textarea":
        return (
          <Textarea
            placeholder={field.placeholder}
            value={(formData[field.label] as string) || ""}
            onChange={(e) => updateField(field.label, e.target.value)}
            required={field.required}
            className="bg-[#1a1a2e]/50 border-white/10 focus:border-cyan-500/50 min-h-[120px] resize-none"
          />
        )
      case "select":
        return (
          <Select
            value={(formData[field.label] as string) || ""}
            onValueChange={(v) => updateField(field.label, v)}
            required={field.required}
          >
            <SelectTrigger className="bg-[#1a1a2e]/50 border-white/10 focus:border-cyan-500/50 h-12">
              <SelectValue placeholder="Selecione uma opção" />
            </SelectTrigger>
            <SelectContent className="bg-[#1a1a2e] border-white/10">
              {field.options?.map((opt) => (
                <SelectItem key={opt} value={opt} className="focus:bg-cyan-500/20">
                  {opt}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )
      case "multiselect":
        return (
          <div className="grid gap-3">
            {field.options?.map((opt) => (
              <label
                key={opt}
                className={cn(
                  "flex items-center gap-3 rounded-xl border p-4 cursor-pointer transition-all duration-200",
                  ((formData[field.label] as string[]) || []).includes(opt)
                    ? "border-cyan-500 bg-cyan-500/10 shadow-[0_0_20px_rgba(6,182,212,0.15)]"
                    : "border-white/10 bg-[#1a1a2e]/50 hover:border-white/20",
                )}
              >
                <Checkbox
                  checked={((formData[field.label] as string[]) || []).includes(opt)}
                  onCheckedChange={() => toggleMultiSelect(field.label, opt)}
                  className="data-[state=checked]:bg-cyan-500 data-[state=checked]:border-cyan-500"
                />
                <span className="text-sm text-white/90">{opt}</span>
              </label>
            ))}
          </div>
        )
      case "checkbox":
        return (
          <label className="flex items-center gap-3 cursor-pointer">
            <Checkbox
              checked={(formData[field.label] as boolean) || false}
              onCheckedChange={(checked) => updateField(field.label, checked)}
              className="data-[state=checked]:bg-cyan-500 data-[state=checked]:border-cyan-500"
            />
            <span className="text-sm text-white/90">{field.placeholder || "Sim"}</span>
          </label>
        )
      default:
        return null
    }
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center p-4">
        <div className="text-center space-y-4">
          <div className="relative">
            <div className="h-16 w-16 rounded-full bg-cyan-500/20 flex items-center justify-center mx-auto">
              <Loader2 className="h-8 w-8 text-cyan-400 animate-spin" />
            </div>
            <div className="absolute inset-0 h-16 w-16 rounded-full bg-cyan-500/20 animate-ping mx-auto" />
          </div>
          <p className="text-white/60">Carregando formulário...</p>
        </div>
      </div>
    )
  }

  // Error state
  if (error || !template) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center p-4">
        <div className="text-center space-y-4 max-w-md">
          <div className="h-20 w-20 rounded-full bg-red-500/20 flex items-center justify-center mx-auto">
            <AlertCircle className="h-10 w-10 text-red-400" />
          </div>
          <h1 className="text-2xl font-bold text-white">Formulário não encontrado</h1>
          <p className="text-white/60">
            Este link pode estar inativo ou incorreto. Verifique se o link está correto ou entre em contato conosco.
          </p>
          <p className="text-xs text-white/40 font-mono bg-white/5 rounded-lg px-3 py-2 inline-block">Slug: {slug}</p>
        </div>
      </div>
    )
  }

  // Success state
  if (submitted) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center p-4">
        <div className="text-center space-y-6 max-w-md">
          <div className="relative">
            <div className="h-24 w-24 rounded-full bg-green-500/20 flex items-center justify-center mx-auto">
              <CheckCircle className="h-12 w-12 text-green-400" />
            </div>
            <div className="absolute inset-0 h-24 w-24 rounded-full bg-green-500/10 animate-pulse mx-auto" />
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-white">Obrigado!</h1>
            <p className="text-white/60 text-lg">Suas informações foram enviadas com sucesso.</p>
          </div>
          <div className="rounded-xl bg-white/5 border border-white/10 p-4">
            <p className="text-white/80 text-sm">
              Entraremos em contato em breve para dar continuidade ao seu projeto.
            </p>
          </div>
        </div>
      </div>
    )
  }

  // Form state
  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      {/* Background effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 py-8 px-4 md:py-12">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="text-center mb-10">
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-500/30 mb-6">
              <Zap className="h-8 w-8 text-cyan-400" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">{template.name}</h1>
            <p className="text-white/60 text-lg max-w-md mx-auto">{template.description}</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="rounded-2xl border border-white/10 bg-[#12121a]/80 backdrop-blur-xl p-6 md:p-8 space-y-6">
              {template.fields.map((field, index) => (
                <div
                  key={field.id}
                  className={cn("space-y-3", index !== template.fields.length - 1 && "pb-6 border-b border-white/5")}
                >
                  <Label className="flex items-center gap-2 text-white/90 text-base">
                    {field.label}
                    {field.required && <span className="text-cyan-400">*</span>}
                  </Label>
                  {renderField(field)}
                </div>
              ))}
            </div>

            <Button
              type="submit"
              className="w-full h-14 text-lg font-medium bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-600 hover:to-cyan-700 text-white shadow-lg shadow-cyan-500/20 transition-all duration-200 hover:shadow-cyan-500/30"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Enviando...
                </>
              ) : (
                "Enviar Formulário"
              )}
            </Button>

            <p className="text-xs text-center text-white/40">
              Powered by <span className="text-cyan-400 font-medium">AI-Focus Health</span>
            </p>
          </form>
        </div>
      </div>
    </div>
  )
}
