"use client"

import { useState } from "react"
import { Download, Smartphone, ChevronRight, X, Monitor, ChevronLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function FloatingInstallButton() {
    const [isOpen, setIsOpen] = useState(false)
    const [isMinimized, setIsMinimized] = useState(false)

    const handleInstallPWA = () => {
        // PWA install logic is complex to trigger manually, 
        // usually handled by browser prompt. We'll show a message or use the event if captured.
        alert("Para instalar no PC (PWA):\n1. Clique no ícone de instalar na barra de endereços\n2. Ou acesse Configurações > Instalar Seder IA")
    }

    const handleAndroid = () => {
        alert("Para instalar no Android:\n1. Toque nos três pontos (⋮) no Chrome\n2. Toque em 'Instalar aplicativo' ou 'Adicionar à tela inicial'")
    }

    const handleIOS = () => {
        alert("Para instalar no iOS:\n1. Toque no botão de Compartilhar (ícone do quadrado com seta acompanhando para cima)\n2. Role para baixo e selecione 'Adicionar à Tela de Início'")
    }

    if (isMinimized) {
        return (
            <button
                onClick={() => setIsMinimized(false)}
                className="fixed bottom-32 right-0 z-50 flex h-10 w-8 items-center justify-center rounded-l-full bg-cyan-600 text-white shadow-lg hover:bg-cyan-700 transition-all border border-cyan-500/30"
                title="Mostrar opções de instalação"
            >
                <ChevronLeft className="h-5 w-5" />
            </button>
        )
    }

    return (
        <div className="fixed bottom-32 right-6 z-50 flex flex-col items-end gap-3">
            {/* Options Menu */}
            <div
                className={cn(
                    "flex flex-col gap-2 transition-all duration-300 origin-bottom",
                    isOpen ? "scale-100 opacity-100 translate-y-0" : "scale-0 opacity-0 translate-y-10 pointer-events-none"
                )}
            >
                <div className="bg-card/90 backdrop-blur-md border border-border/50 p-2 rounded-2xl shadow-xl flex flex-col gap-1 min-w-[200px]">
                    <p className="px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        Instalar App
                    </p>
                    <button
                        onClick={handleInstallPWA}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-accent text-sm text-foreground transition-colors text-left"
                    >
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/20 text-blue-400">
                            <Monitor className="h-4 w-4" />
                        </div>
                        <span>PWA (Computador)</span>
                    </button>
                    <button
                        onClick={handleAndroid}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-accent text-sm text-foreground transition-colors text-left"
                    >
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-500/20 text-green-400">
                            <Smartphone className="h-4 w-4" />
                        </div>
                        <span>Android</span>
                    </button>
                    <button
                        onClick={handleIOS}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-accent text-sm text-foreground transition-colors text-left"
                    >
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-pink-500/20 text-pink-400">
                            <Smartphone className="h-4 w-4" />
                        </div>
                        <span>iOS (iPhone)</span>
                    </button>
                </div>
            </div>

            {/* Main Buttons */}
            <div className="flex items-center gap-2">
                <button
                    onClick={() => setIsMinimized(true)}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-background/50 backdrop-blur-sm border border-border text-muted-foreground hover:text-foreground transition-all shadow-lg"
                    title="Minimizar"
                >
                    <ChevronRight className="h-5 w-5" />
                </button>

                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className={cn(
                        "flex h-14 w-14 items-center justify-center rounded-full shadow-lg transition-all border border-white/10",
                        isOpen
                            ? "bg-red-500 hover:bg-red-600 rotate-90"
                            : "bg-cyan-600 hover:bg-cyan-700 hover:scale-105 active:scale-95"
                    )}
                >
                    {isOpen ? (
                        <X className="h-6 w-6 text-white" />
                    ) : (
                        <Download className="h-6 w-6 text-white" />
                    )}
                </button>
            </div>
        </div>
    )
}
