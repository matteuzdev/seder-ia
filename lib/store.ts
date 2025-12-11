import useSWR, { mutate } from "swr"

// Types
export interface Client {
  id: string
  name: string
  contact: string
  email: string
  specialty: string
  size: string
  pains: string[]
  potentialSolutions: string[]
  interactions: Interaction[]
  createdAt: Date
}

export interface Interaction {
  id: string
  type: "meeting" | "email" | "call" | "proposal"
  date: Date
  notes: string
}

export interface Task {
  id: string
  title: string
  status: "todo" | "in-progress" | "done"
  priority: "low" | "medium" | "high" | "critical"
  dueDate?: Date
  deliverableId?: string
}

export interface Deliverable {
  id: string
  title: string
  description: string
  tasks: Task[]
  progress: number
}

export interface Project {
  id: string
  name: string
  clientId: string
  serviceType: string
  phase: "discovery" | "proposal" | "development" | "implementation" | "post-sale"
  deliverables: Deliverable[]
  progress: number
  startDate: Date
  deadline?: Date
}

export interface Service {
  id: string
  name: string
  description: string
  problems: string[]
  technologies: string[]
  category: "ai-agents" | "custom-systems" | "websites" | "automations"
}

export interface FocusStatus {
  level: "total" | "good" | "distracted" | "at-risk"
  tasksCompleted: number
  timeOnProject: number
  lastProjectSwitch?: Date
}

export interface FocusTask {
  id: string
  title: string
  status: "backlog" | "todo" | "in-progress" | "done"
  priority: "low" | "medium" | "high" | "critical"
  clientId?: string
  projectId?: string
  serviceId?: string
  pomodorosCompleted: number
  pomodorosEstimated: number
  createdAt: Date
  completedAt?: Date
}

export interface PomodoroSession {
  id: string
  taskId?: string
  duration: number
  completedAt: Date
  type: "work" | "short-break" | "long-break"
}

export interface GlobalPomodoroState {
  isRunning: boolean
  timerType: "work" | "short-break" | "long-break"
  timeLeft: number
  pomodorosCompleted: number
  activeTaskId?: string
  activeTaskTitle?: string
  startedAt?: number
}

export interface AppNotification {
  id: string
  title: string
  message: string
  type: "info" | "success" | "warning" | "alert"
  read: boolean
  createdAt: Date
  link?: string
}

export interface KanbanCard {
  id: string
  title: string
  description?: string
  column: "ideas" | "todo" | "doing" | "review" | "done"
  color: "cyan" | "purple" | "green" | "orange" | "pink"
  createdAt: Date
}

// New types for Opportunities, Briefings, and Automations
export interface Opportunity {
  id: string
  title: string
  clientId?: string
  value: number
  probability: number
  stage: "lead" | "qualified" | "proposal" | "negotiation" | "closed-won" | "closed-lost"
  source: string
  notes: string
  nextAction?: string
  nextActionDate?: Date
  createdAt: Date
  updatedAt: Date
}

export interface BriefingField {
  id: string
  type: "text" | "textarea" | "select" | "multiselect" | "checkbox" | "number" | "date" | "email" | "phone"
  label: string
  placeholder?: string
  required: boolean
  options?: string[] // For select/multiselect
}

export interface BriefingTemplate {
  id: string
  name: string
  description: string
  category: string
  fields: BriefingField[]
  isActive: boolean
  slug: string
  createdAt: Date
}

export interface BriefingResponse {
  id: string
  templateId: string
  clientId?: string
  opportunityId?: string
  data: Record<string, any>
  submittedAt: Date
  status: "new" | "reviewed" | "converted"
}

export interface Webhook {
  id: string
  name: string
  url: string
  events: string[]
  isActive: boolean
  secret?: string
  lastTriggered?: Date
  createdAt: Date
}

export interface ApiKey {
  id: string
  name: string
  key: string
  permissions: string[]
  lastUsed?: Date
  createdAt: Date
}

// New types for Email System
export interface EmailTemplate {
  id: string
  name: string
  subject: string
  body: string
  category: "welcome" | "proposal" | "update" | "followup" | "custom"
  variables: string[] // e.g., {{client_name}}, {{project_name}}
  createdAt: Date
  updatedAt: Date
}

export interface EmailCampaign {
  id: string
  name: string
  templateId: string
  recipients: string[] // client IDs
  status: "draft" | "scheduled" | "sending" | "sent" | "failed"
  scheduledAt?: Date
  sentAt?: Date
  stats: {
    sent: number
    opened: number
    clicked: number
    bounced: number
  }
  createdAt: Date
}

export interface EmailSequence {
  id: string
  name: string
  description: string
  trigger: string // e.g., "briefing.submitted", "opportunity.created"
  isActive: boolean
  steps: EmailSequenceStep[]
  createdAt: Date
}

export interface EmailSequenceStep {
  id: string
  templateId: string
  delayDays: number
  delayHours: number
  condition?: string
}

export interface EmailLog {
  id: string
  templateId?: string
  campaignId?: string
  sequenceId?: string
  recipientId: string
  recipientEmail: string
  subject: string
  status: "queued" | "sent" | "delivered" | "opened" | "clicked" | "bounced" | "failed"
  sentAt: Date
  openedAt?: Date
  clickedAt?: Date
}

export interface PushSubscription {
  id: string
  userId: string
  endpoint: string
  isActive: boolean
  createdAt: Date
}

// Initial mock data
const initialClients: Client[] = [
  {
    id: "1",
    name: "Clínica Sorriso Perfeito",
    contact: "Dr. Carlos Silva",
    email: "carlos@sorrisoperfeito.com.br",
    specialty: "Odontologia",
    size: "Médio (5-10 profissionais)",
    pains: ["Recepcionista sobrecarregada", "Agendamento ineficiente", "Falta de follow-up com pacientes"],
    potentialSolutions: ["Agente de IA para atendimento", "Sistema de agendamento inteligente"],
    interactions: [
      { id: "1", type: "meeting", date: new Date("2024-12-01"), notes: "Reunião inicial sobre necessidades" },
      { id: "2", type: "proposal", date: new Date("2024-12-05"), notes: "Proposta enviada para chatbot" },
    ],
    createdAt: new Date("2024-11-15"),
  },
  {
    id: "2",
    name: "Centro Médico Vida Plena",
    contact: "Dra. Ana Rodrigues",
    email: "ana@vidaplena.med.br",
    specialty: "Clínica Geral",
    size: "Grande (10+ profissionais)",
    pains: ["Gestão de prontuários manual", "Comunicação fragmentada", "Relatórios demorados"],
    potentialSolutions: ["Sistema personalizado de gestão", "Automação de relatórios"],
    interactions: [
      { id: "3", type: "call", date: new Date("2024-12-08"), notes: "Chamada para entender necessidades" },
    ],
    createdAt: new Date("2024-12-01"),
  },
]

const initialProjects: Project[] = [
  {
    id: "1",
    name: "Chatbot WhatsApp - Sorriso Perfeito",
    clientId: "1",
    serviceType: "Agentes de IA para Atendimento",
    phase: "development",
    progress: 65,
    startDate: new Date("2024-12-06"),
    deadline: new Date("2024-12-20"),
    deliverables: [
      {
        id: "1",
        title: "Configuração do Chatbot",
        description: "Setup inicial e integração com WhatsApp Business API",
        progress: 100,
        tasks: [
          { id: "1", title: "Criar conta WhatsApp Business", status: "done", priority: "high" },
          { id: "2", title: "Configurar webhook", status: "done", priority: "high" },
          { id: "3", title: "Integrar API de mensagens", status: "done", priority: "high" },
        ],
      },
      {
        id: "2",
        title: "Fluxos de Conversação",
        description: "Desenvolvimento dos fluxos de atendimento automatizado",
        progress: 60,
        tasks: [
          { id: "4", title: "Fluxo de boas-vindas", status: "done", priority: "high" },
          { id: "5", title: "Fluxo de agendamento", status: "in-progress", priority: "critical" },
          { id: "6", title: "Fluxo de FAQ", status: "todo", priority: "medium" },
          { id: "7", title: "Fluxo de emergências", status: "todo", priority: "high" },
        ],
      },
      {
        id: "3",
        title: "Testes e Ajustes",
        description: "Testes completos e refinamentos baseados em feedback",
        progress: 0,
        tasks: [
          { id: "8", title: "Testes internos", status: "todo", priority: "high" },
          { id: "9", title: "Testes com equipe do cliente", status: "todo", priority: "high" },
          { id: "10", title: "Ajustes finais", status: "todo", priority: "medium" },
        ],
      },
    ],
  },
  {
    id: "2",
    name: "Landing Page - Vida Plena",
    clientId: "2",
    serviceType: "Websites e Landing Pages",
    phase: "proposal",
    progress: 10,
    startDate: new Date("2024-12-10"),
    deliverables: [
      {
        id: "4",
        title: "Design e Wireframe",
        description: "Criação do design visual e estrutura da página",
        progress: 30,
        tasks: [
          { id: "11", title: "Briefing com cliente", status: "done", priority: "high" },
          { id: "12", title: "Wireframe inicial", status: "in-progress", priority: "high" },
          { id: "13", title: "Design visual", status: "todo", priority: "high" },
        ],
      },
    ],
  },
]

const initialServices: Service[] = [
  {
    id: "1",
    name: "Agentes de IA para Atendimento",
    description: "Chatbots inteligentes para WhatsApp, websites, agendamento automático e triagem de pacientes.",
    problems: ["Recepcionista sobrecarregada", "Atendimento fora do horário", "Agendamento manual", "Falta de triagem"],
    technologies: ["Python", "OpenAI API", "WhatsApp Business API", "Dialogflow"],
    category: "ai-agents",
  },
  {
    id: "2",
    name: "Sistemas Personalizados",
    description: "CRM para clínicas, sistemas de gestão de prontuários e integração de dados.",
    problems: ["Gestão fragmentada", "Prontuários em papel", "Relatórios manuais", "Falta de integração"],
    technologies: ["Python", "Flask", "React", "MySQL", "PostgreSQL"],
    category: "custom-systems",
  },
  {
    id: "3",
    name: "Websites e Landing Pages",
    description: "Sites institucionais e landing pages de alta conversão para captação de pacientes.",
    problems: ["Baixa presença online", "Site desatualizado", "Baixa conversão", "SEO ruim"],
    technologies: ["React", "Next.js", "Tailwind CSS", "SEO"],
    category: "websites",
  },
  {
    id: "4",
    name: "Automações de Processos",
    description: "Automação de e-mails, lembretes de consulta e relatórios automatizados.",
    problems: ["Follow-up manual", "Pacientes faltosos", "Relatórios demorados", "Tarefas repetitivas"],
    technologies: ["Python", "Zapier", "n8n", "APIs de Email"],
    category: "automations",
  },
]

const initialFocusTasks: FocusTask[] = [
  {
    id: "ft-1",
    title: "Revisar proposta do chatbot",
    status: "in-progress",
    priority: "high",
    clientId: "1",
    projectId: "1",
    pomodorosCompleted: 2,
    pomodorosEstimated: 4,
    createdAt: new Date(),
  },
  {
    id: "ft-2",
    title: "Pesquisar APIs de agendamento",
    status: "todo",
    priority: "medium",
    pomodorosCompleted: 0,
    pomodorosEstimated: 2,
    createdAt: new Date(),
  },
  {
    id: "ft-3",
    title: "Responder emails pendentes",
    status: "backlog",
    priority: "low",
    pomodorosCompleted: 0,
    pomodorosEstimated: 1,
    createdAt: new Date(),
  },
]

const initialKanbanCards: KanbanCard[] = [
  {
    id: "kb-1",
    title: "Criar template de proposta",
    description: "Template reutilizável para propostas comerciais",
    column: "todo",
    color: "cyan",
    createdAt: new Date(),
  },
  {
    id: "kb-2",
    title: "Estudar n8n workflows",
    column: "ideas",
    color: "purple",
    createdAt: new Date(),
  },
  {
    id: "kb-3",
    title: "Organizar pasta de clientes",
    column: "doing",
    color: "green",
    createdAt: new Date(),
  },
]

const initialOpportunities: Opportunity[] = [
  {
    id: "opp-1",
    title: "Chatbot para Clínica Sorriso",
    clientId: "1",
    value: 5000,
    probability: 80,
    stage: "proposal",
    source: "Indicação",
    notes: "Cliente interessado em chatbot para agendamento",
    nextAction: "Enviar proposta final",
    nextActionDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "opp-2",
    title: "Sistema de Gestão - Vida Plena",
    clientId: "2",
    value: 12000,
    probability: 40,
    stage: "qualified",
    source: "LinkedIn",
    notes: "Primeiro contato feito, agendar reunião de descoberta",
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "opp-3",
    title: "Automação de Emails - Nova Clínica",
    value: 2500,
    probability: 20,
    stage: "lead",
    source: "Site",
    notes: "Lead entrou pelo formulário do site",
    createdAt: new Date(),
    updatedAt: new Date(),
  },
]

const initialBriefingTemplates: BriefingTemplate[] = [
  {
    id: "bt-1",
    name: "Briefing de Chatbot",
    description: "Coleta informações para desenvolvimento de chatbot/agente de IA",
    category: "ai-agents",
    slug: "chatbot",
    isActive: true,
    createdAt: new Date(),
    fields: [
      { id: "f1", type: "text", label: "Nome da Clínica/Empresa", required: true },
      { id: "f2", type: "email", label: "Email de Contato", required: true },
      { id: "f3", type: "phone", label: "Telefone", required: true },
      {
        id: "f4",
        type: "select",
        label: "Qual canal deseja o chatbot?",
        required: true,
        options: ["WhatsApp", "Website", "Instagram", "Todos"],
      },
      {
        id: "f5",
        type: "multiselect",
        label: "Quais funcionalidades precisa?",
        required: true,
        options: ["Agendamento", "FAQ", "Atendimento 24h", "Triagem", "Confirmação de consultas"],
      },
      { id: "f6", type: "textarea", label: "Descreva seu principal problema atual", required: true },
      { id: "f7", type: "number", label: "Quantos atendimentos/dia você recebe?", required: false },
      {
        id: "f8",
        type: "select",
        label: "Qual seu orçamento aproximado?",
        required: false,
        options: ["Até R$ 2.000", "R$ 2.000 - R$ 5.000", "R$ 5.000 - R$ 10.000", "Acima de R$ 10.000"],
      },
    ],
  },
  {
    id: "bt-2",
    name: "Briefing de Website",
    description: "Informações para criação de site ou landing page",
    category: "websites",
    slug: "website",
    isActive: true,
    createdAt: new Date(),
    fields: [
      { id: "w1", type: "text", label: "Nome da Empresa", required: true },
      { id: "w2", type: "email", required: true },
      {
        id: "w3",
        type: "select",
        label: "Tipo de Site",
        required: true,
        options: ["Landing Page", "Site Institucional", "E-commerce", "Blog"],
      },
      { id: "w4", type: "textarea", label: "O que você espera do site?", required: true },
      { id: "w5", type: "text", label: "Sites que você gosta (referências)", required: false },
      { id: "w6", type: "checkbox", label: "Já possui domínio?", required: false },
      { id: "w7", type: "checkbox", label: "Já possui hospedagem?", required: false },
    ],
  },
]

const initialBriefingResponses: BriefingResponse[] = []

const initialWebhooks: Webhook[] = [
  {
    id: "wh-1",
    name: "Notificação de Novo Lead",
    url: "https://hook.us1.make.com/exemplo",
    events: ["opportunity.created", "briefing.submitted"],
    isActive: true,
    createdAt: new Date(),
  },
]

const initialApiKeys: ApiKey[] = []

const initialNotifications: AppNotification[] = [
  {
    id: "n1",
    title: "Deadline Próximo",
    message: "O projeto 'Chatbot WhatsApp - Sorriso Perfeito' vence em 5 dias",
    type: "warning",
    read: false,
    createdAt: new Date(),
    link: "/projects",
  },
  {
    id: "n2",
    title: "Novo Briefing",
    message: "Um novo briefing de chatbot foi enviado",
    type: "info",
    read: false,
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    link: "/briefings",
  },
  {
    id: "n3",
    title: "Oportunidade Quente",
    message: "A oportunidade 'Chatbot para Clínica Sorriso' tem 80% de probabilidade",
    type: "success",
    read: true,
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
    link: "/sales",
  },
]

const initialEmailTemplates: EmailTemplate[] = [
  {
    id: "tpl-1",
    name: "Boas-vindas Briefing",
    subject: "Recebemos seu briefing, {{client_name}}!",
    body: `Olá {{client_name}},

Recebemos seu briefing para o projeto "{{project_name}}" com sucesso!

Nossa equipe irá analisar suas necessidades e em breve entraremos em contato com uma proposta personalizada.

Enquanto isso, fique à vontade para nos contatar se tiver alguma dúvida.

Atenciosamente,
Equipe AI-Focus Health`,
    category: "welcome",
    variables: ["client_name", "project_name"],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "tpl-2",
    name: "Proposta Enviada",
    subject: "Sua proposta está pronta, {{client_name}}!",
    body: `Olá {{client_name}},

Finalizamos a análise do seu projeto e preparamos uma proposta personalizada para você.

Projeto: {{project_name}}
Valor: {{project_value}}

Acesse o link abaixo para visualizar todos os detalhes:
{{proposal_link}}

Estamos à disposição para agendar uma reunião e tirar todas as suas dúvidas.

Atenciosamente,
Equipe AI-Focus Health`,
    category: "proposal",
    variables: ["client_name", "project_name", "project_value", "proposal_link"],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "tpl-3",
    name: "Atualização de Projeto",
    subject: "Atualização do seu projeto: {{project_name}}",
    body: `Olá {{client_name}},

Temos novidades sobre o andamento do seu projeto!

Projeto: {{project_name}}
Status atual: {{project_status}}
Progresso: {{project_progress}}%

Próximos passos:
{{next_steps}}

Qualquer dúvida, estamos à disposição.

Atenciosamente,
Equipe AI-Focus Health`,
    category: "update",
    variables: ["client_name", "project_name", "project_status", "project_progress", "next_steps"],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "tpl-4",
    name: "Follow-up Oportunidade",
    subject: "{{client_name}}, ainda podemos ajudar você?",
    body: `Olá {{client_name}},

Notamos que você demonstrou interesse em nossos serviços há alguns dias.

Gostaríamos de saber se ainda podemos ajudá-lo com {{opportunity_title}}.

Se tiver alguma dúvida ou precisar de mais informações, estou à disposição para uma conversa rápida.

Atenciosamente,
Equipe AI-Focus Health`,
    category: "followup",
    variables: ["client_name", "opportunity_title"],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
]

const initialEmailSequences: EmailSequence[] = [
  {
    id: "seq-1",
    name: "Onboarding Novo Lead",
    description: "Sequência automática quando um briefing é enviado",
    trigger: "briefing.submitted",
    isActive: true,
    steps: [
      { id: "step-1", templateId: "tpl-1", delayDays: 0, delayHours: 0 },
      { id: "step-2", templateId: "tpl-4", delayDays: 3, delayHours: 0 },
    ],
    createdAt: new Date(),
  },
]

const initialEmailLogs: EmailLog[] = []

// Local storage helpers
const STORAGE_KEYS = {
  clients: "ai-focus-clients",
  projects: "ai-focus-projects",
  services: "ai-focus-services",
  focusLog: "ai-focus-log",
  focusTasks: "ai-focus-tasks",
  pomodoroSessions: "ai-focus-pomodoro",
  kanbanCards: "ai-focus-kanban",
  opportunities: "ai-focus-opportunities",
  briefingTemplates: "ai-focus-briefing-templates",
  briefingResponses: "ai-focus-briefing-responses",
  webhooks: "ai-focus-webhooks",
  apiKeys: "ai-focus-api-keys",
  globalPomodoro: "ai-focus-global-pomodoro",
  notifications: "ai-focus-notifications",
  emailTemplates: "aifh_email_templates",
  emailCampaigns: "aifh_email_campaigns",
  emailSequences: "aifh_email_sequences",
  emailLogs: "aifh_email_logs",
}

function getFromStorage<T>(key: string, defaultValue: T): T {
  if (typeof window === "undefined") return defaultValue
  const stored = localStorage.getItem(key)
  return stored ? JSON.parse(stored) : defaultValue
}

function saveToStorage<T>(key: string, value: T): void {
  if (typeof window === "undefined") return
  localStorage.setItem(key, JSON.stringify(value))
}

// Data fetchers
const clientsFetcher = () => getFromStorage(STORAGE_KEYS.clients, initialClients)
const projectsFetcher = () => getFromStorage(STORAGE_KEYS.projects, initialProjects)
const servicesFetcher = () => getFromStorage(STORAGE_KEYS.services, initialServices)
const focusTasksFetcher = () => getFromStorage(STORAGE_KEYS.focusTasks, initialFocusTasks)
const kanbanCardsFetcher = () => getFromStorage(STORAGE_KEYS.kanbanCards, initialKanbanCards)
const opportunitiesFetcher = () => getFromStorage(STORAGE_KEYS.opportunities, initialOpportunities)
const briefingTemplatesFetcher = () => getFromStorage(STORAGE_KEYS.briefingTemplates, initialBriefingTemplates)
const briefingResponsesFetcher = () => getFromStorage(STORAGE_KEYS.briefingResponses, initialBriefingResponses)
const webhooksFetcher = () => getFromStorage(STORAGE_KEYS.webhooks, initialWebhooks)
const apiKeysFetcher = () => getFromStorage(STORAGE_KEYS.apiKeys, initialApiKeys)
const globalPomodoroFetcher = () =>
  getFromStorage<GlobalPomodoroState>(STORAGE_KEYS.globalPomodoro, {
    isRunning: false,
    timerType: "work",
    timeLeft: 25 * 60,
    pomodorosCompleted: 0,
  })
const notificationsFetcher = () => getFromStorage(STORAGE_KEYS.notifications, initialNotifications)
const emailTemplatesFetcher = () => getFromStorage<EmailTemplate[]>(STORAGE_KEYS.emailTemplates, initialEmailTemplates)
const emailCampaignsFetcher = () => getFromStorage<EmailCampaign[]>(STORAGE_KEYS.emailCampaigns, [])
const emailSequencesFetcher = () => getFromStorage<EmailSequence[]>(STORAGE_KEYS.emailSequences, initialEmailSequences)
const emailLogsFetcher = () => getFromStorage<EmailLog[]>(STORAGE_KEYS.emailLogs, [])

// Hooks
export function useClients() {
  const { data, error, isLoading } = useSWR("clients", clientsFetcher)

  const addClient = (client: Omit<Client, "id" | "createdAt" | "interactions">) => {
    const newClient: Client = {
      ...client,
      id: Date.now().toString(),
      createdAt: new Date(),
      interactions: [],
    }
    const updated = [...(data || []), newClient]
    saveToStorage(STORAGE_KEYS.clients, updated)
    mutate("clients", updated)
    return newClient
  }

  const updateClient = (id: string, updates: Partial<Client>) => {
    const updated = (data || []).map((c) => (c.id === id ? { ...c, ...updates } : c))
    saveToStorage(STORAGE_KEYS.clients, updated)
    mutate("clients", updated)
  }

  const deleteClient = (id: string) => {
    const updated = (data || []).filter((c) => c.id !== id)
    saveToStorage(STORAGE_KEYS.clients, updated)
    mutate("clients", updated)
  }

  return { clients: data || [], isLoading, error, addClient, updateClient, deleteClient }
}

export function useProjects() {
  // Use SWR with fallbackData and mutate directly from SWR
  const { data, mutate, error, isLoading } = useSWR<Project[]>("projects", {
    fallbackData: [],
  })

  const projects = data || []

  const addProject = (project: Omit<Project, "id" | "progress" | "deliverables">) => {
    const newProject: Project = {
      ...project,
      id: crypto.randomUUID(), // Use crypto.randomUUID for unique IDs
      progress: 0,
      deliverables: [],
    }
    // Use mutate with the new data array and `false` to disable revalidation
    mutate([...projects, newProject], false)
    // In a real app, you would also save to persistent storage here
    // saveToStorage(STORAGE_KEYS.projects, [...projects, newProject])
  }

  const updateProject = (id: string, updates: Partial<Project>) => {
    mutate(
      projects.map((p) => (p.id === id ? { ...p, ...updates } : p)),
      false, // Disable revalidation
    )
    // saveToStorage(STORAGE_KEYS.projects, updated)
  }

  const deleteProject = (id: string) => {
    mutate(
      projects.filter((p) => p.id !== id),
      false, // Disable revalidation
    )
    // saveToStorage(STORAGE_KEYS.projects, updated)
  }

  const updatePhase = (id: string, phase: Project["phase"]) => {
    mutate(
      projects.map((p) => (p.id === id ? { ...p, phase } : p)),
      false, // Disable revalidation
    )
    // saveToStorage(STORAGE_KEYS.projects, updated)
  }

  const addDeliverable = (projectId: string, deliverable: { title: string; description: string }) => {
    const newDeliverable: Deliverable = {
      id: crypto.randomUUID(),
      title: deliverable.title,
      description: deliverable.description,
      tasks: [],
      progress: 0,
    }
    mutate(
      projects.map((p) => (p.id === projectId ? { ...p, deliverables: [...p.deliverables, newDeliverable] } : p)),
      false, // Disable revalidation
    )
    // saveToStorage(STORAGE_KEYS.projects, updated)
  }

  const updateDeliverable = (
    projectId: string,
    deliverableId: string,
    updates: { title: string; description: string },
  ) => {
    mutate(
      projects.map((p) =>
        p.id === projectId
          ? {
              ...p,
              deliverables: p.deliverables.map((d) => (d.id === deliverableId ? { ...d, ...updates } : d)),
            }
          : p,
      ),
      false, // Disable revalidation
    )
    // saveToStorage(STORAGE_KEYS.projects, updated)
  }

  const deleteDeliverable = (projectId: string, deliverableId: string) => {
    mutate(
      projects.map((p) => {
        if (p.id !== projectId) return p
        const newDeliverables = p.deliverables.filter((d) => d.id !== deliverableId)
        const progress = calculateProjectProgress(newDeliverables)
        return { ...p, deliverables: newDeliverables, progress }
      }),
      false, // Disable revalidation
    )
    // saveToStorage(STORAGE_KEYS.projects, updated)
  }

  const addTask = (projectId: string, deliverableId: string, task: { title: string; priority: Task["priority"] }) => {
    const newTask: Task = {
      id: crypto.randomUUID(),
      title: task.title,
      status: "todo",
      priority: task.priority,
    }
    mutate(
      projects.map((p) => {
        if (p.id !== projectId) return p
        const newDeliverables = p.deliverables.map((d) => {
          if (d.id !== deliverableId) return d
          const newTasks = [...d.tasks, newTask]
          const progress = calculateDeliverableProgress(newTasks)
          return { ...d, tasks: newTasks, progress }
        })
        const progress = calculateProjectProgress(newDeliverables)
        return { ...p, deliverables: newDeliverables, progress }
      }),
      false, // Disable revalidation
    )
    // saveToStorage(STORAGE_KEYS.projects, updated)
  }

  const updateTask = (
    projectId: string,
    deliverableId: string,
    taskId: string,
    updates: { title: string; priority: Task["priority"] },
  ) => {
    mutate(
      projects.map((p) => {
        if (p.id !== projectId) return p
        return {
          ...p,
          deliverables: p.deliverables.map((d) => {
            if (d.id !== deliverableId) return d
            return {
              ...d,
              tasks: d.tasks.map((t) => (t.id === taskId ? { ...t, ...updates } : t)),
            }
          }),
        }
      }),
      false, // Disable revalidation
    )
    // saveToStorage(STORAGE_KEYS.projects, updated)
  }

  const deleteTask = (projectId: string, deliverableId: string, taskId: string) => {
    mutate(
      projects.map((p) => {
        if (p.id !== projectId) return p
        const newDeliverables = p.deliverables.map((d) => {
          if (d.id !== deliverableId) return d
          const newTasks = d.tasks.filter((t) => t.id !== taskId)
          const progress = calculateDeliverableProgress(newTasks)
          return { ...d, tasks: newTasks, progress }
        })
        const progress = calculateProjectProgress(newDeliverables)
        return { ...p, deliverables: newDeliverables, progress }
      }),
      false, // Disable revalidation
    )
    // saveToStorage(STORAGE_KEYS.projects, updated)
  }

  const updateTaskStatus = (projectId: string, deliverableId: string, taskId: string, status: Task["status"]) => {
    mutate(
      projects.map((p) => {
        if (p.id !== projectId) return p
        const newDeliverables = p.deliverables.map((d) => {
          if (d.id !== deliverableId) return d
          const newTasks = d.tasks.map((t) => (t.id === taskId ? { ...t, status } : t))
          const progress = calculateDeliverableProgress(newTasks)
          return { ...d, tasks: newTasks, progress }
        })
        const progress = calculateProjectProgress(newDeliverables)
        return { ...p, deliverables: newDeliverables, progress }
      }),
      false, // Disable revalidation
    )
    // saveToStorage(STORAGE_KEYS.projects, updated)
  }

  return {
    projects,
    isLoading,
    error,
    addProject,
    updateProject,
    deleteProject,
    updatePhase,
    addDeliverable,
    updateDeliverable,
    deleteDeliverable,
    addTask,
    updateTask,
    deleteTask,
    updateTaskStatus,
  }
}

export function useServices() {
  const { data, error, isLoading } = useSWR("services", servicesFetcher)

  const addService = (service: Omit<Service, "id">) => {
    const newService: Service = {
      ...service,
      id: `srv-${Date.now()}`,
    }
    const updated = [...(data || []), newService]
    saveToStorage(STORAGE_KEYS.services, updated)
    mutate("services", updated)
    return newService
  }

  const updateService = (id: string, updates: Partial<Service>) => {
    const updated = (data || []).map((s) => (s.id === id ? { ...s, ...updates } : s))
    saveToStorage(STORAGE_KEYS.services, updated)
    mutate("services", updated)
  }

  const deleteService = (id: string) => {
    const updated = (data || []).filter((s) => s.id !== id)
    saveToStorage(STORAGE_KEYS.services, updated)
    mutate("services", updated)
  }

  return { services: data || [], isLoading, error, addService, updateService, deleteService }
}

export function useFocusTasks() {
  const { data, error, isLoading } = useSWR("focusTasks", focusTasksFetcher)

  const addTask = (task: Omit<FocusTask, "id" | "createdAt" | "pomodorosCompleted">) => {
    const newTask: FocusTask = {
      ...task,
      id: `ft-${Date.now()}`,
      pomodorosCompleted: 0,
      createdAt: new Date(),
    }
    const updated = [...(data || []), newTask]
    saveToStorage(STORAGE_KEYS.focusTasks, updated)
    mutate("focusTasks", updated)
    return newTask
  }

  const updateTask = (id: string, updates: Partial<FocusTask>) => {
    const updated = (data || []).map((t) => (t.id === id ? { ...t, ...updates } : t))
    saveToStorage(STORAGE_KEYS.focusTasks, updated)
    mutate("focusTasks", updated)
  }

  const updateTaskStatus = (id: string, status: FocusTask["status"]) => {
    const updated = (data || []).map((t) => {
      if (t.id !== id) return t
      return {
        ...t,
        status,
        completedAt: status === "done" ? new Date() : undefined,
      }
    })
    saveToStorage(STORAGE_KEYS.focusTasks, updated)
    mutate("focusTasks", updated)
  }

  const incrementPomodoro = (id: string) => {
    const updated = (data || []).map((t) => (t.id === id ? { ...t, pomodorosCompleted: t.pomodorosCompleted + 1 } : t))
    saveToStorage(STORAGE_KEYS.focusTasks, updated)
    mutate("focusTasks", updated)
  }

  const deleteTask = (id: string) => {
    const updated = (data || []).filter((t) => t.id !== id)
    saveToStorage(STORAGE_KEYS.focusTasks, updated)
    mutate("focusTasks", updated)
  }

  return { tasks: data || [], isLoading, error, addTask, updateTask, updateTaskStatus, incrementPomodoro, deleteTask }
}

export function useKanbanCards() {
  const { data, error, isLoading } = useSWR("kanbanCards", kanbanCardsFetcher)

  const addCard = (card: Omit<KanbanCard, "id" | "createdAt">) => {
    const newCard: KanbanCard = {
      ...card,
      id: `kb-${Date.now()}`,
      createdAt: new Date(),
    }
    const updated = [...(data || []), newCard]
    saveToStorage(STORAGE_KEYS.kanbanCards, updated)
    mutate("kanbanCards", updated)
    return newCard
  }

  const updateCard = (id: string, updates: Partial<KanbanCard>) => {
    const updated = (data || []).map((c) => (c.id === id ? { ...c, ...updates } : c))
    saveToStorage(STORAGE_KEYS.kanbanCards, updated)
    mutate("kanbanCards", updated)
  }

  const moveCard = (id: string, column: KanbanCard["column"]) => {
    const updated = (data || []).map((c) => (c.id === id ? { ...c, column } : c))
    saveToStorage(STORAGE_KEYS.kanbanCards, updated)
    mutate("kanbanCards", updated)
  }

  const deleteCard = (id: string) => {
    const updated = (data || []).filter((c) => c.id !== id)
    saveToStorage(STORAGE_KEYS.kanbanCards, updated)
    mutate("kanbanCards", updated)
  }

  return { cards: data || [], isLoading, error, addCard, updateCard, moveCard, deleteCard }
}

// Hooks for Opportunities
export function useOpportunities() {
  const { data, error, isLoading } = useSWR("opportunities", opportunitiesFetcher)

  const addOpportunity = (opportunity: Omit<Opportunity, "id" | "createdAt" | "updatedAt">) => {
    const newOpp: Opportunity = {
      ...opportunity,
      id: `opp-${Date.now()}`,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    const updated = [...(data || []), newOpp]
    saveToStorage(STORAGE_KEYS.opportunities, updated)
    mutate("opportunities", updated)
    triggerWebhook("opportunity.created", newOpp)
    return newOpp
  }

  const updateOpportunity = (id: string, updates: Partial<Opportunity>) => {
    const updated = (data || []).map((o) => (o.id === id ? { ...o, ...updates, updatedAt: new Date() } : o))
    saveToStorage(STORAGE_KEYS.opportunities, updated)
    mutate("opportunities", updated)
    const opp = updated.find((o) => o.id === id)
    if (opp) triggerWebhook("opportunity.updated", opp)
  }

  const updateStage = (id: string, stage: Opportunity["stage"]) => {
    const updated = (data || []).map((o) => (o.id === id ? { ...o, stage, updatedAt: new Date() } : o))
    saveToStorage(STORAGE_KEYS.opportunities, updated)
    mutate("opportunities", updated)
    const opp = updated.find((o) => o.id === id)
    if (opp) triggerWebhook("opportunity.stage_changed", opp)
  }

  const deleteOpportunity = (id: string) => {
    const updated = (data || []).filter((o) => o.id !== id)
    saveToStorage(STORAGE_KEYS.opportunities, updated)
    mutate("opportunities", updated)
  }

  const totalPipeline = (data || [])
    .filter((o) => !["closed-won", "closed-lost"].includes(o.stage))
    .reduce((acc, o) => acc + o.value * (o.probability / 100), 0)

  return {
    opportunities: data || [],
    isLoading,
    error,
    addOpportunity,
    updateOpportunity,
    updateStage,
    deleteOpportunity,
    totalPipeline,
  }
}

// Hooks for Briefings
export function useBriefingTemplates() {
  const { data, error, isLoading } = useSWR("briefingTemplates", briefingTemplatesFetcher)

  const addTemplate = (template: Omit<BriefingTemplate, "id" | "createdAt" | "slug">) => {
    const slug = template.name
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "")
    const newTemplate: BriefingTemplate = {
      ...template,
      id: `bt-${Date.now()}`,
      slug: `${slug}-${Date.now().toString(36)}`,
      createdAt: new Date(),
    }
    const updated = [...(data || []), newTemplate]
    saveToStorage(STORAGE_KEYS.briefingTemplates, updated)
    mutate("briefingTemplates", updated)
    return newTemplate
  }

  const updateTemplate = (id: string, updates: Partial<BriefingTemplate>) => {
    const updated = (data || []).map((t) => (t.id === id ? { ...t, ...updates } : t))
    saveToStorage(STORAGE_KEYS.briefingTemplates, updated)
    mutate("briefingTemplates", updated)
  }

  const deleteTemplate = (id: string) => {
    const updated = (data || []).filter((t) => t.id !== id)
    saveToStorage(STORAGE_KEYS.briefingTemplates, updated)
    mutate("briefingTemplates", updated)
  }

  return { templates: data || [], isLoading, error, addTemplate, updateTemplate, deleteTemplate }
}

export function useBriefingResponses() {
  const { data, error, isLoading } = useSWR("briefingResponses", briefingResponsesFetcher)

  const addResponse = (response: Omit<BriefingResponse, "id" | "submittedAt" | "status">) => {
    const newResponse: BriefingResponse = {
      ...response,
      id: `br-${Date.now()}`,
      submittedAt: new Date(),
      status: "new",
    }
    const updated = [...(data || []), newResponse]
    saveToStorage(STORAGE_KEYS.briefingResponses, updated)
    mutate("briefingResponses", updated)
    triggerWebhook("briefing.submitted", newResponse)
    return newResponse
  }

  const updateResponse = (id: string, updates: Partial<BriefingResponse>) => {
    const updated = (data || []).map((r) => (r.id === id ? { ...r, ...updates } : r))
    saveToStorage(STORAGE_KEYS.briefingResponses, updated)
    mutate("briefingResponses", updated)
  }

  const deleteResponse = (id: string) => {
    const updated = (data || []).filter((r) => r.id !== id)
    saveToStorage(STORAGE_KEYS.briefingResponses, updated)
    mutate("briefingResponses", updated)
  }

  return { responses: data || [], isLoading, error, addResponse, updateResponse, deleteResponse }
}

// Hooks for Webhooks and API Keys
export function useWebhooks() {
  const { data, error, isLoading } = useSWR("webhooks", webhooksFetcher)

  const addWebhook = (webhook: Omit<Webhook, "id" | "createdAt">) => {
    const newWebhook: Webhook = {
      ...webhook,
      id: `wh-${Date.now()}`,
      createdAt: new Date(),
    }
    const updated = [...(data || []), newWebhook]
    saveToStorage(STORAGE_KEYS.webhooks, updated)
    mutate("webhooks", updated)
    return newWebhook
  }

  const updateWebhook = (id: string, updates: Partial<Webhook>) => {
    const updated = (data || []).map((w) => (w.id === id ? { ...w, ...updates } : w))
    saveToStorage(STORAGE_KEYS.webhooks, updated)
    mutate("webhooks", updated)
  }

  const deleteWebhook = (id: string) => {
    const updated = (data || []).filter((w) => w.id !== id)
    saveToStorage(STORAGE_KEYS.webhooks, updated)
    mutate("webhooks", updated)
  }

  return { webhooks: data || [], isLoading, error, addWebhook, updateWebhook, deleteWebhook }
}

export function useApiKeys() {
  const { data, error, isLoading } = useSWR("apiKeys", apiKeysFetcher)

  const generateKey = (name: string, permissions: string[]) => {
    const key = `aifh_${Array.from({ length: 32 }, () => Math.random().toString(36)[2]).join("")}`
    const newKey: ApiKey = {
      id: `ak-${Date.now()}`,
      name,
      key,
      permissions,
      createdAt: new Date(),
    }
    const updated = [...(data || []), newKey]
    saveToStorage(STORAGE_KEYS.apiKeys, updated)
    mutate("apiKeys", updated)
    return newKey
  }

  const deleteKey = (id: string) => {
    const updated = (data || []).filter((k) => k.id !== id)
    saveToStorage(STORAGE_KEYS.apiKeys, updated)
    mutate("apiKeys", updated)
  }

  return { apiKeys: data || [], isLoading, error, generateKey, deleteKey }
}

// Hooks for Email System
export function useEmailTemplates() {
  const { data, error, isLoading } = useSWR("emailTemplates", emailTemplatesFetcher)

  const addTemplate = (template: Omit<EmailTemplate, "id" | "createdAt" | "updatedAt">) => {
    const newTemplate: EmailTemplate = {
      ...template,
      id: `tpl-${Date.now()}`,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    const updated = [...(data || []), newTemplate]
    saveToStorage(STORAGE_KEYS.emailTemplates, updated)
    mutate("emailTemplates", updated)
    return newTemplate
  }

  const updateTemplate = (id: string, updates: Partial<EmailTemplate>) => {
    const updated = (data || []).map((t) => (t.id === id ? { ...t, ...updates, updatedAt: new Date() } : t))
    saveToStorage(STORAGE_KEYS.emailTemplates, updated)
    mutate("emailTemplates", updated)
  }

  const deleteTemplate = (id: string) => {
    const updated = (data || []).filter((t) => t.id !== id)
    saveToStorage(STORAGE_KEYS.emailTemplates, updated)
    mutate("emailTemplates", updated)
  }

  return { templates: data || [], isLoading, error, addTemplate, updateTemplate, deleteTemplate }
}

export function useEmailCampaigns() {
  const { data, error, isLoading } = useSWR("emailCampaigns", emailCampaignsFetcher)

  const addCampaign = (campaign: Omit<EmailCampaign, "id" | "createdAt" | "stats">) => {
    const newCampaign: EmailCampaign = {
      ...campaign,
      id: `camp-${Date.now()}`,
      stats: { sent: 0, opened: 0, clicked: 0, bounced: 0 },
      createdAt: new Date(),
    }
    const updated = [...(data || []), newCampaign]
    saveToStorage(STORAGE_KEYS.emailCampaigns, updated)
    mutate("emailCampaigns", updated)
    return newCampaign
  }

  const updateCampaign = (id: string, updates: Partial<EmailCampaign>) => {
    const updated = (data || []).map((c) => (c.id === id ? { ...c, ...updates } : c))
    saveToStorage(STORAGE_KEYS.emailCampaigns, updated)
    mutate("emailCampaigns", updated)
  }

  const deleteCampaign = (id: string) => {
    const updated = (data || []).filter((c) => c.id !== id)
    saveToStorage(STORAGE_KEYS.emailCampaigns, updated)
    mutate("emailCampaigns", updated)
  }

  return { campaigns: data || [], isLoading, error, addCampaign, updateCampaign, deleteCampaign }
}

export function useEmailSequences() {
  const { data, error, isLoading } = useSWR("emailSequences", emailSequencesFetcher)

  const addSequence = (sequence: Omit<EmailSequence, "id" | "createdAt">) => {
    const newSequence: EmailSequence = {
      ...sequence,
      id: `seq-${Date.now()}`,
      createdAt: new Date(),
    }
    const updated = [...(data || []), newSequence]
    saveToStorage(STORAGE_KEYS.emailSequences, updated)
    mutate("emailSequences", updated)
    return newSequence
  }

  const updateSequence = (id: string, updates: Partial<EmailSequence>) => {
    const updated = (data || []).map((s) => (s.id === id ? { ...s, ...updates } : s))
    saveToStorage(STORAGE_KEYS.emailSequences, updated)
    mutate("emailSequences", updated)
  }

  const deleteSequence = (id: string) => {
    const updated = (data || []).filter((s) => s.id !== id)
    saveToStorage(STORAGE_KEYS.emailSequences, updated)
    mutate("emailSequences", updated)
  }

  return { sequences: data || [], isLoading, error, addSequence, updateSequence, deleteSequence }
}

export function useEmailLogs() {
  const { data, error, isLoading } = useSWR("emailLogs", emailLogsFetcher)

  const addLog = (log: Omit<EmailLog, "id">) => {
    const newLog: EmailLog = {
      ...log,
      id: `log-${Date.now()}`,
    }
    const updated = [...(data || []), newLog]
    saveToStorage(STORAGE_KEYS.emailLogs, updated)
    mutate("emailLogs", updated)
    return newLog
  }

  const updateLog = (id: string, updates: Partial<EmailLog>) => {
    const updated = (data || []).map((l) => (l.id === id ? { ...l, ...updates } : l))
    saveToStorage(STORAGE_KEYS.emailLogs, updated)
    mutate("emailLogs", updated)
  }

  return { logs: data || [], isLoading, error, addLog, updateLog }
}

export function useGlobalPomodoro() {
  const { data, error, isLoading } = useSWR("globalPomodoro", globalPomodoroFetcher)

  const updatePomodoro = (updates: Partial<GlobalPomodoroState>) => {
    const updated = { ...(data || globalPomodoroFetcher()), ...updates }
    saveToStorage(STORAGE_KEYS.globalPomodoro, updated)
    mutate("globalPomodoro", updated)
  }

  const startPomodoro = (taskId?: string, taskTitle?: string) => {
    updatePomodoro({
      isRunning: true,
      activeTaskId: taskId,
      activeTaskTitle: taskTitle,
      startedAt: Date.now(),
    })
  }

  const pausePomodoro = () => {
    updatePomodoro({ isRunning: false })
  }

  const resetPomodoro = () => {
    const config = data?.timerType || "work"
    const durations = { work: 25 * 60, "short-break": 5 * 60, "long-break": 15 * 60 }
    updatePomodoro({
      isRunning: false,
      timerType: config,
      timeLeft: durations[config],
      startedAt: undefined,
    })
  }

  const switchMode = (mode: "work" | "short-break" | "long-break") => {
    const durations = { work: 25 * 60, "short-break": 5 * 60, "long-break": 15 * 60 }
    updatePomodoro({
      isRunning: false,
      timerType: mode,
      timeLeft: durations[mode],
      startedAt: undefined,
    })
  }

  const completePomodoro = () => {
    const current = data || globalPomodoroFetcher()
    if (current.timerType === "work") {
      const newCount = current.pomodorosCompleted + 1
      const nextMode = newCount % 4 === 0 ? "long-break" : "short-break"
      const durations = { work: 25 * 60, "short-break": 5 * 60, "long-break": 15 * 60 }
      updatePomodoro({
        isRunning: false,
        pomodorosCompleted: newCount,
        timerType: nextMode,
        timeLeft: durations[nextMode],
        startedAt: undefined,
      })
    } else {
      updatePomodoro({
        isRunning: false,
        timerType: "work",
        timeLeft: 25 * 60,
        startedAt: undefined,
      })
    }
  }

  const tick = () => {
    const current = data || globalPomodoroFetcher()
    if (current.timeLeft > 0) {
      updatePomodoro({ timeLeft: current.timeLeft - 1 })
    }
  }

  return {
    pomodoro: data || globalPomodoroFetcher(),
    isLoading,
    error,
    startPomodoro,
    pausePomodoro,
    resetPomodoro,
    switchMode,
    completePomodoro,
    tick,
    updatePomodoro,
  }
}

export function useNotifications() {
  const { data, error, isLoading } = useSWR("notifications", notificationsFetcher)

  const addNotification = (notification: Omit<AppNotification, "id" | "createdAt" | "read">) => {
    const newNotification: AppNotification = {
      ...notification,
      id: `n-${Date.now()}`,
      read: false,
      createdAt: new Date(),
    }
    const updated = [newNotification, ...(data || [])]
    saveToStorage(STORAGE_KEYS.notifications, updated)
    mutate("notifications", updated)
  }

  const markAsRead = (id: string) => {
    const updated = (data || []).map((n) => (n.id === id ? { ...n, read: true } : n))
    saveToStorage(STORAGE_KEYS.notifications, updated)
    mutate("notifications", updated)
  }

  const markAllAsRead = () => {
    const updated = (data || []).map((n) => ({ ...n, read: true }))
    saveToStorage(STORAGE_KEYS.notifications, updated)
    mutate("notifications", updated)
  }

  const deleteNotification = (id: string) => {
    const updated = (data || []).filter((n) => n.id !== id)
    saveToStorage(STORAGE_KEYS.notifications, updated)
    mutate("notifications", updated)
  }

  const unreadCount = (data || []).filter((n) => !n.read).length

  return {
    notifications: data || [],
    unreadCount,
    isLoading,
    error,
    addNotification,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  }
}

function triggerWebhook(event: string, data: any) {
  if (typeof window === "undefined") return

  const webhooks = getFromStorage<Webhook[]>(STORAGE_KEYS.webhooks, [])
  const activeWebhooks = webhooks.filter((w) => w.isActive && w.events.includes(event))

  activeWebhooks.forEach(async (webhook) => {
    try {
      // In a real app, this would make an actual HTTP request
      console.log(`[Webhook] Triggering ${webhook.name} for event ${event}`, data)

      // Update last triggered timestamp
      const updated = webhooks.map((w) => (w.id === webhook.id ? { ...w, lastTriggered: new Date() } : w))
      saveToStorage(STORAGE_KEYS.webhooks, updated)
      mutate("webhooks", updated)
    } catch (error) {
      console.error(`[Webhook] Failed to trigger ${webhook.name}:`, error)
    }
  })
}

// Focus tracking
export function useFocusStatus() {
  const { projects } = useProjects()

  const allTasks = projects.flatMap((p) => p.deliverables.flatMap((d) => d.tasks))
  const completedToday = allTasks.filter((t) => t.status === "done").length
  const totalTasks = allTasks.length

  let level: FocusStatus["level"] = "total"
  if (completedToday === 0) level = "at-risk"
  else if (completedToday < 2) level = "distracted"
  else if (completedToday < 4) level = "good"

  return {
    level,
    tasksCompleted: completedToday,
    totalTasks,
    percentage: totalTasks > 0 ? Math.round((completedToday / totalTasks) * 100) : 0,
  }
}

// Function to send email (simulation)
export function sendEmail(
  templateId: string,
  recipientId: string,
  recipientEmail: string,
  variables: Record<string, string>,
  options?: { campaignId?: string; sequenceId?: string },
) {
  const templates = getFromStorage<EmailTemplate[]>(STORAGE_KEYS.emailTemplates, initialEmailTemplates)
  const template = templates.find((t) => t.id === templateId)

  if (!template) return null

  // Replace variables in subject and body
  let subject = template.subject
  let body = template.body

  Object.entries(variables).forEach(([key, value]) => {
    subject = subject.replace(new RegExp(`{{${key}}}`, "g"), value)
    body = body.replace(new RegExp(`{{${key}}}`, "g"), value)
  })

  const logs = getFromStorage<EmailLog[]>(STORAGE_KEYS.emailLogs, [])
  const newLog: EmailLog = {
    id: `log-${Date.now()}`,
    templateId,
    campaignId: options?.campaignId,
    sequenceId: options?.sequenceId,
    recipientId,
    recipientEmail,
    subject,
    status: "sent",
    sentAt: new Date(),
  }

  const updatedLogs = [...logs, newLog]
  saveToStorage(STORAGE_KEYS.emailLogs, updatedLogs)
  mutate("emailLogs", updatedLogs)

  // Trigger webhook for email sent
  triggerWebhook("email.sent", { log: newLog, subject, recipientEmail })

  return newLog
}

// Helper functions
function calculateDeliverableProgress(tasks: Task[]): number {
  if (tasks.length === 0) return 0
  const completed = tasks.filter((t) => t.status === "done").length
  return Math.round((completed / tasks.length) * 100)
}

function calculateProjectProgress(deliverables: Deliverable[]): number {
  if (deliverables.length === 0) return 0
  const totalProgress = deliverables.reduce((sum, d) => sum + d.progress, 0)
  return Math.round(totalProgress / deliverables.length)
}
