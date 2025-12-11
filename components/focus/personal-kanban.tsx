"use client"

import type React from "react"

import { useState } from "react"
import { useKanbanCards, type KanbanCard } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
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
import { Plus, GripVertical, Trash2, Lightbulb, ListTodo, Loader2, Search, CheckCircle } from "lucide-react"
import { cn } from "@/lib/utils"

const columns: { id: KanbanCard["column"]; label: string; icon: React.ElementType }[] = [
  { id: "ideas", label: "Ideias", icon: Lightbulb },
  { id: "todo", label: "A Fazer", icon: ListTodo },
  { id: "doing", label: "Fazendo", icon: Loader2 },
  { id: "review", label: "Revisão", icon: Search },
  { id: "done", label: "Feito", icon: CheckCircle },
]

const colorOptions: { id: KanbanCard["color"]; label: string; class: string }[] = [
  { id: "cyan", label: "Cyan", class: "bg-neon-cyan" },
  { id: "purple", label: "Roxo", class: "bg-neon-purple" },
  { id: "green", label: "Verde", class: "bg-neon-green" },
  { id: "orange", label: "Laranja", class: "bg-neon-orange" },
  { id: "pink", label: "Rosa", class: "bg-pink-500" },
]

export function PersonalKanban() {
  const { cards, addCard, moveCard, deleteCard } = useKanbanCards()
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [draggedCard, setDraggedCard] = useState<string | null>(null)
  const [newCard, setNewCard] = useState({
    title: "",
    description: "",
    column: "ideas" as KanbanCard["column"],
    color: "cyan" as KanbanCard["color"],
  })

  const handleAddCard = () => {
    if (!newCard.title) return
    addCard(newCard)
    setNewCard({ title: "", description: "", column: "ideas", color: "cyan" })
    setIsDialogOpen(false)
  }

  const handleDragStart = (cardId: string) => {
    setDraggedCard(cardId)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = (columnId: KanbanCard["column"]) => {
    if (draggedCard) {
      moveCard(draggedCard, columnId)
      setDraggedCard(null)
    }
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Kanban Pessoal</h3>
          <p className="text-sm text-muted-foreground">Organize suas ideias e tarefas</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-2 neon-glow">
              <Plus className="h-4 w-4" />
              Novo Card
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Novo Card</DialogTitle>
              <DialogDescription>Adicione um novo card ao seu Kanban pessoal</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label>Título</Label>
                <Input
                  placeholder="Ex: Estudar nova tecnologia"
                  value={newCard.title}
                  onChange={(e) => setNewCard({ ...newCard, title: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label>Descrição (opcional)</Label>
                <Input
                  placeholder="Detalhes adicionais..."
                  value={newCard.description}
                  onChange={(e) => setNewCard({ ...newCard, description: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label>Cor</Label>
                <div className="flex gap-2">
                  {colorOptions.map((color) => (
                    <button
                      key={color.id}
                      onClick={() => setNewCard({ ...newCard, color: color.id })}
                      className={cn(
                        "h-8 w-8 rounded-full transition-all",
                        color.class,
                        newCard.color === color.id && "ring-2 ring-white ring-offset-2 ring-offset-background",
                      )}
                    />
                  ))}
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setIsDialogOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={handleAddCard} className="neon-glow">
                Adicionar
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Kanban Board */}
      <div className="flex gap-4 overflow-x-auto pb-4">
        {columns.map((column) => {
          const columnCards = cards.filter((c) => c.column === column.id)

          return (
            <div
              key={column.id}
              onDragOver={handleDragOver}
              onDrop={() => handleDrop(column.id)}
              className="min-h-[200px] w-48 shrink-0 rounded-xl bg-muted/30 p-3"
            >
              <div className="mb-3 flex items-center gap-2">
                <column.icon className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium text-foreground">{column.label}</span>
                <span className="ml-auto text-xs text-muted-foreground">{columnCards.length}</span>
              </div>

              <div className="space-y-2">
                {columnCards.map((card) => {
                  const colorClass = colorOptions.find((c) => c.id === card.color)?.class || "bg-neon-cyan"

                  return (
                    <div
                      key={card.id}
                      draggable
                      onDragStart={() => handleDragStart(card.id)}
                      className={cn(
                        "group cursor-grab rounded-lg border border-border bg-card p-3 transition-all active:cursor-grabbing",
                        draggedCard === card.id && "opacity-50",
                      )}
                    >
                      <div className="mb-2 flex items-start justify-between">
                        <div className={cn("h-2 w-2 rounded-full", colorClass)} />
                        <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                          <GripVertical className="h-3 w-3 text-muted-foreground" />
                          <button
                            onClick={() => deleteCard(card.id)}
                            className="text-muted-foreground hover:text-red-500"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                      <p className="text-sm font-medium text-foreground">{card.title}</p>
                      {card.description && <p className="mt-1 text-xs text-muted-foreground">{card.description}</p>}
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
