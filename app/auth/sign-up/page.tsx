"use client"

import type React from "react"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useState, useEffect } from "react"
import { Zap } from "lucide-react"

export default function SignUpPage() {
  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [repeatPassword, setRepeatPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [inviteRole, setInviteRole] = useState<string | null>(null)
  const router = useRouter()
  const searchParams = useSearchParams()
  const inviteToken = searchParams.get("invite")

  useEffect(() => {
    // Check if there's an invite token
    if (inviteToken) {
      checkInvite(inviteToken)
    }
  }, [inviteToken])

  const checkInvite = async (token: string) => {
    const supabase = createClient()
    const { data } = await supabase
      .from("invitations")
      .select("email, role")
      .eq("token", token)
      .is("accepted_at", null)
      .single()

    if (data) {
      setEmail(data.email)
      setInviteRole(data.role)
    }
  }

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    const supabase = createClient()
    setIsLoading(true)
    setError(null)

    if (password !== repeatPassword) {
      setError("As senhas não coincidem")
      setIsLoading(false)
      return
    }

    if (password.length < 6) {
      setError("A senha deve ter pelo menos 6 caracteres")
      setIsLoading(false)
      return
    }

    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL || `${window.location.origin}/`,
          data: {
            full_name: fullName,
            role: inviteRole || "admin", // First user is admin, invited users get their role
          },
        },
      })
      if (error) throw error

      // Mark invite as accepted if there was one
      if (inviteToken) {
        await supabase.from("invitations").update({ accepted_at: new Date().toISOString() }).eq("token", inviteToken)
      }

      router.push("/auth/sign-up-success")
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "Erro ao criar conta")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background p-6">
      <div className="w-full max-w-md">
        <div className="flex flex-col gap-6">
          {/* Logo */}
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-500/20 border border-cyan-500/30">
              <Zap className="h-6 w-6 text-cyan-400" />
            </div>
            <span className="text-2xl font-bold text-foreground">AI-Focus Health</span>
          </div>

          <Card className="bg-card/50 border-border/50 backdrop-blur">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl text-foreground">Criar Conta</CardTitle>
              <CardDescription>
                {inviteToken ? "Você foi convidado para se juntar ao time!" : "Comece a gerenciar seus projetos de IA"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSignUp}>
                <div className="flex flex-col gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="fullName">Nome Completo</Label>
                    <Input
                      id="fullName"
                      type="text"
                      placeholder="Seu nome"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="bg-background/50"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="seu@email.com"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={!!inviteToken}
                      className="bg-background/50"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="password">Senha</Label>
                    <Input
                      id="password"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="bg-background/50"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="repeat-password">Confirmar Senha</Label>
                    <Input
                      id="repeat-password"
                      type="password"
                      required
                      value={repeatPassword}
                      onChange={(e) => setRepeatPassword(e.target.value)}
                      className="bg-background/50"
                    />
                  </div>
                  {inviteRole && (
                    <p className="text-sm text-cyan-400 bg-cyan-400/10 p-2 rounded">
                      Você será adicionado como: <strong>{inviteRole}</strong>
                    </p>
                  )}
                  {error && <p className="text-sm text-red-400 bg-red-400/10 p-2 rounded">{error}</p>}
                  <Button type="submit" className="w-full bg-cyan-600 hover:bg-cyan-700" disabled={isLoading}>
                    {isLoading ? "Criando conta..." : "Criar Conta"}
                  </Button>
                </div>
                <div className="mt-4 text-center text-sm text-muted-foreground">
                  Já tem uma conta?{" "}
                  <Link href="/auth/login" className="text-cyan-400 hover:text-cyan-300 underline underline-offset-4">
                    Entrar
                  </Link>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
