"use client"

import { Sidebar } from "@/components/sidebar"
import { BriefingEditor } from "@/components/briefings/briefing-editor"
import { BriefingResponses } from "@/components/briefings/briefing-responses"
import { useBriefingResponses } from "@/lib/store"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { FileText, Inbox } from "lucide-react"

export default function BriefingsPage() {
  const { responses } = useBriefingResponses()
  const newCount = responses.filter((r) => r.status === "new").length

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />

      <main className="pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/95 px-8 backdrop-blur">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-neon-purple/10">
              <FileText className="h-5 w-5 text-neon-purple" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Briefings</h1>
              <p className="text-sm text-muted-foreground">Crie formulários e colete informações de leads</p>
            </div>
          </div>
        </header>

        <div className="p-8">
          <Tabs defaultValue="templates" className="space-y-6">
            <TabsList className="bg-card border border-border">
              <TabsTrigger value="templates" className="gap-2">
                <FileText className="h-4 w-4" />
                Templates
              </TabsTrigger>
              <TabsTrigger value="responses" className="gap-2">
                <Inbox className="h-4 w-4" />
                Respostas
                {newCount > 0 && (
                  <span className="ml-1 rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">
                    {newCount}
                  </span>
                )}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="templates">
              <BriefingEditor />
            </TabsContent>

            <TabsContent value="responses">
              <BriefingResponses />
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  )
}
