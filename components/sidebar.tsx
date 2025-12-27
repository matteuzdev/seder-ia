"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  Users,
  FolderKanban,
  Briefcase,
  Settings,
  Brain,
  Activity,
  Target,
  Columns3,
  TrendingUp,
  FileText,
  Webhook,
  Mail,
  X,
} from "lucide-react"

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/focus", label: "Zona de Foco", icon: Target },
  { href: "/sales", label: "Vendas", icon: TrendingUp },
  { href: "/clients", label: "Clientes", icon: Users },
  { href: "/projects", label: "Projetos", icon: FolderKanban },
  { href: "/projects/kanban", label: "Kanban Projetos", icon: Columns3 },
  { href: "/briefings", label: "Briefings", icon: FileText },
  { href: "/communications", label: "Comunicação", icon: Mail },
  { href: "/services", label: "Serviços", icon: Briefcase },
  { href: "/automations", label: "Automações", icon: Webhook },
  { href: "/settings", label: "Configurações", icon: Settings },
]

interface SidebarProps {
  onClose?: () => void
  className?: string
}

export function Sidebar({ onClose, className }: SidebarProps) {
  const pathname = usePathname()

  return (
    <aside className={cn(
      "fixed left-0 top-0 z-50 h-screen w-64 border-r border-border bg-sidebar transition-transform duration-300 lg:translate-x-0",
      className
    )}>
      <div className="flex h-full flex-col">
        {/* Logo */}
        <div className="flex h-16 items-center justify-between border-b border-sidebar-border px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary neon-glow">
              <Brain className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-sidebar-foreground neon-text">Seder IA</h1>
              <p className="text-xs text-muted-foreground">Saúde Inteligente</p>
            </div>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="lg:hidden p-2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 p-4">
          {navItems.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-all duration-200",
                  isActive
                    ? "bg-sidebar-accent text-primary neon-glow"
                    : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-primary",
                )}
              >
                <item.icon className="h-5 w-5" />
                {item.label}
              </Link>
            )
          })}
        </nav>

        {/* Focus Status Footer */}
        <div className="border-t border-sidebar-border p-4">
          <div className="flex items-center gap-3 rounded-lg bg-sidebar-accent p-3">
            <Activity className="h-5 w-5 text-neon-green" />
            <div>
              <p className="text-xs text-muted-foreground">Status de Foco</p>
              <p className="text-sm font-semibold text-neon-green">Ativo</p>
            </div>
          </div>
        </div>
      </div>
    </aside>
  )
}
