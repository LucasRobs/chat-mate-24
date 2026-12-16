/**
 * As telas da plataforma (V1), refeitas a partir do código do front com dados fictícios.
 * Cada tela marca um elemento com data-demo-note: é onde a Lia deixa o comentário dela.
 */
import {
  Archive,
  Ban,
  BarChart3,
  Bell,
  BookKey,
  CalendarClock,
  CheckCheck,
  CircleDollarSign,
  Clock,
  Cloud,
  Copy,
  ExternalLink,
  Eye,
  Handshake,
  BadgeDollarSign,
  LayoutGrid,
  Activity as ActivityIcon,
  Briefcase,
  DollarSign,
  History,
  ChevronsUpDown,
  MessageSquare,
  MessageSquarePlus,
  MoreHorizontal,
  MousePointerClick,
  Pause,
  Pencil,
  Phone,
  Play,
  Plus,
  PlusCircle,
  RefreshCcw,
  RotateCw,
  Search,
  Send,
  Settings,
  UserCog,
  Smartphone,
  Star,
  Tag,
  Trash2,
  TriangleAlert,
  UnlockIcon,
  User,
  UserCheck,
  Users,
  XCircle,
  Zap,
  CheckCircle2,
  RefreshCw,
  Filter,
  BarChart,
  MessagesSquare,
  CalendarSync,
  FileText,
  FileStack,
  User2,
  Upload,
  FileAudio,
  FileImage,
  Download,
} from "lucide-react";
import type { ReactNode } from "react";
import {
  ACTIVITY,
  AGENTS,
  CAMPAIGNS,
  CHAT,
  CONVERSATIONS,
  FLOWS,
  FORMS,
  GROUPS,
  INSTANCES,
  STAGES,
  TEMPLATES,
  TRIGGERS,
} from "./data";
import { Avatar, Badge, Btn, Card, HelpBtn, PageTitle, SelectBox, Switch, cx } from "./ui";
import type { ScreenId } from "./demoStore";

/** atributos do ponto onde a Lia comenta */
const note = (id: ScreenId, text: string, mode: "point" | "text" = "point") => ({
  "data-demo-note": id,
  "data-demo-text": text,
  "data-guide-mode": mode,
});

const Header = ({ title, icon, actions }: { title: string; icon?: ReactNode; actions: ReactNode }) => (
  <div className="mb-6 flex items-center justify-between gap-4">
    <PageTitle icon={icon}>{title}</PageTitle>
    <div className="flex gap-2">{actions}</div>
  </div>
);

// ---------------------------------------------------------------- Visão Geral

const Delta = ({ v, label }: { v: number; label: string }) => (
  <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs">
    <span className="rounded-full border border-emerald-100 bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700">+{v}%</span>
    <span className="text-zinc-500">vs {label} em novembro de 2026</span>
  </div>
);

const UsageCard = ({
  icon,
  title,
  total,
  totalLabel,
  used,
  limit,
  unit,
  delta,
  deltaLabel,
}: {
  icon: ReactNode;
  title: string;
  total: string;
  totalLabel: string;
  used: number;
  limit: number;
  unit: string;
  delta: number;
  deltaLabel: string;
}) => {
  const pct = Math.round((used / limit) * 100);
  return (
    <Card>
      <div className="flex flex-col gap-6 p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              {icon}
              <p className="text-sm uppercase tracking-wide text-zinc-500">{title}</p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
              <CheckCircle2 className="h-3.5 w-3.5" /> Saudável
            </span>
          </div>
          <div className="text-right">
            <p className="text-4xl font-bold">{total}</p>
            <p className="mt-1 text-xs text-zinc-500">{totalLabel}</p>
          </div>
        </div>
        <div className="space-y-3">
          <div className="flex items-end justify-between text-sm">
            <div className="flex flex-col">
              <span className="text-xs text-zinc-500">Consumo mensal</span>
              <span className="mt-0.5 font-medium">{(limit - used).toLocaleString("pt-BR")} restantes</span>
            </div>
            <span className="font-semibold text-green-600">{pct}%</span>
          </div>
          <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
            <div className="h-full bg-green-500" style={{ width: `${pct}%` }} />
          </div>
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>
              {used.toLocaleString("pt-BR")} {unit} esse mês
            </span>
            <span>Limite: {limit.toLocaleString("pt-BR")}</span>
          </div>
          <Delta v={delta} label={deltaLabel} />
        </div>
      </div>
    </Card>
  );
};

const ActivityChart = () => {
  const W = 860;
  const H = 170;
  const max = 800;
  const path = (arr: number[]) =>
    arr.map((v, i) => `${i ? "L" : "M"}${45 + (i * (W - 60)) / (arr.length - 1)} ${H - 10 - (v / max) * (H - 30)}`).join(" ");
  const goalY = H - 10 - (600 / max) * (H - 30);
  return (
    <Card className="mt-4">
      <div className="p-6 pt-6">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">Atividade Recente</h2>
            <div className="mt-2 flex flex-wrap gap-2 text-xs">
              <span className="rounded-full border px-2 py-1 text-zinc-500">Atual: 16.287 mensagens</span>
              <span className="rounded-full border px-2 py-1 text-zinc-500">novembro de 2026: 13.205</span>
              <span className="rounded-full border border-emerald-100 bg-emerald-50 px-2 py-1 font-medium text-emerald-700">+23%</span>
            </div>
          </div>
          <SelectBox className="w-[200px]">Últimos 30 dias</SelectBox>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} className="h-[170px] w-full" aria-hidden>
          {[0, 1, 2, 3, 4].map((i) => (
            <line key={i} x1="45" x2={W - 15} y1={20 + i * 35} y2={20 + i * 35} stroke="#f4f4f5" strokeDasharray="3 3" />
          ))}
          {["800", "600", "400", "200", "0"].map((t, i) => (
            <text key={t} x="36" y={24 + i * 35} textAnchor="end" fontSize="11" fill="#71717a">
              {t}
            </text>
          ))}
          <path d={path(ACTIVITY.comparison)} fill="none" stroke="#00af6b" strokeOpacity="0.35" strokeWidth="2" strokeDasharray="4 4" />
          <path d={path(ACTIVITY.messages)} fill="none" stroke="#00af6b" strokeWidth="2" />
          <path d={path(ACTIVITY.attendances)} fill="none" stroke="#33334F" strokeWidth="2" />
          <line x1="45" x2={W - 15} y1={goalY} y2={goalY} stroke="#10b981" strokeOpacity="0.7" strokeDasharray="4 3" />
          <g transform={`translate(${W - 92} ${goalY - 10})`}>
            <rect width="76" height="20" rx="10" fill="#fff" stroke="#10b98133" />
            <circle cx="12" cy="10" r="4" fill="#10b981" />
            <text x="22" y="14" fontSize="10" fill="#047857" fontWeight="500">
              Meta 600
            </text>
          </g>
        </svg>
      </div>
    </Card>
  );
};

const Overview = () => (
  <div className="mx-auto w-full max-w-5xl">
    <div className="mb-4 flex items-center justify-between">
      <h1 className="text-3xl font-bold">Visão Geral</h1>
    </div>
    <div className="mb-4 flex items-center justify-end gap-2">
      <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">Comparar métricas com</span>
      <SelectBox className="w-[220px]">novembro de 2026</SelectBox>
    </div>
    <div className="mb-4 grid grid-cols-2 gap-4">
      <UsageCard
        icon={<Users className="h-5 w-5 text-[#00af6b]" />}
        title="Atendimentos"
        total="2.184"
        totalLabel="Total realizado"
        used={1912}
        limit={2500}
        unit="realizados"
        delta={18}
        deltaLabel="1.620"
      />
      <UsageCard
        icon={<MessageSquare className="h-5 w-5 text-[#00af6b]" />}
        title="Mensagens"
        total="18.420"
        totalLabel="Total enviadas"
        used={14380}
        limit={20000}
        unit="enviadas"
        delta={23}
        deltaLabel="11.690"
      />
    </div>
    <div className="mb-4 grid grid-cols-2 gap-4">
      <Card>
        <div className="flex items-center justify-between gap-3 p-4">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-wide text-zinc-500">Clientes fechados</p>
            <p className="text-2xl font-bold">214</p>
            <Delta v={12} label="191" />
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-violet-50 text-violet-600">
            <Handshake className="h-5 w-5" />
          </div>
        </div>
      </Card>
      <Card
        {...note(
          "overview",
          "Essa é a visão geral de uma escola de inglês que usa a followop. O dono vê atendimentos, mensagens e quanto vendeu no mês, sempre comparando com o mês anterior.",
        )}
      >
        <div className="flex items-center justify-between gap-3 p-4">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-wide text-zinc-500">Vendido no mês</p>
            <p className="text-2xl font-bold tracking-tight">R$ 126,4 mil</p>
            <Delta v={18} label="R$ 107,1 mil" />
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-amber-50 text-amber-600">
            <BadgeDollarSign className="h-5 w-5" />
          </div>
        </div>
      </Card>
    </div>
    <ActivityChart />
  </div>
);

// ---------------------------------------------------------------- Instâncias

const WhatsappList = () => (
  <div>
    <Header
      title="Instâncias WhatsApp"
      actions={
        <>
          <HelpBtn />
          <Btn variant="green">
            <PlusCircle className="h-4 w-4" /> Nova Instância
          </Btn>
        </>
      }
    />
    <div className="grid gap-4">
      {INSTANCES.map((i, k) => (
        <Card
          key={i.id}
          {...(k === 0
            ? note(
                "whatsapps",
                "Cada número de WhatsApp é uma instância. Essa escola usa um na API oficial da Meta e outros dois conectados pelo QR Code.",
              )
            : {})}
        >
          <div className="flex items-center justify-between gap-4 p-6">
            <div className="flex items-center gap-4">
              <span className="relative flex h-12 w-12 items-center justify-center rounded-full text-sm font-medium text-white" style={{ background: i.color }}>
                WA
                <span className="absolute bottom-0 right-0 h-4 w-4 rounded-full border-2 border-white" style={{ background: i.color }} />
              </span>
              <div>
                <h3 className="font-medium">
                  {i.name} <Badge variant="secondary" className="ml-1 text-[11px]">{i.kind}</Badge>
                </h3>
                <p className="text-xs text-zinc-500">Perfil: {i.profile}</p>
                <p className="text-sm text-zinc-500">{i.number}</p>
                <p className="text-sm text-zinc-500">Assistente: {i.assistant}</p>
              </div>
            </div>
            <div className="flex flex-col items-end gap-4">
              <Badge variant="plain" className="border-transparent bg-green-500 text-white">Online</Badge>
              <Btn variant="outline" size="sm">
                <Settings className="h-4 w-4" />
              </Btn>
            </div>
          </div>
        </Card>
      ))}
    </div>
  </div>
);

// ---------------------------------------------------------------- Treinamentos IA

const AgentsList = () => (
  <div>
    <Header
      title="Assistentes IA"
      actions={
        <>
          <HelpBtn />
          <Btn variant="green">
            <PlusCircle className="h-4 w-4" /> Novo Assistente
          </Btn>
        </>
      }
    />
    <div className="grid gap-4">
      {AGENTS.map((a, k) => (
        <Card
          key={a.name}
          {...(k === 0
            ? note(
                "agents",
                "Aqui fica o treinamento da IA. É um texto seu, explicando a escola, as turmas e quando ela deve chamar alguém do time.",
              )
            : {})}
        >
          <div className="flex items-start justify-between p-6 pb-2">
            <h3 className="text-xl font-bold">{a.name}</h3>
            <div className="flex gap-2">
              <Btn variant="outline" size="sm" className="h-8 w-8 p-0">
                <Settings className="h-4 w-4" />
              </Btn>
              <Btn variant="outline" size="sm" className="h-8 w-8 p-0">
                <Trash2 className="h-4 w-4" />
              </Btn>
            </div>
          </div>
          <div className="px-6 pb-6">
            <p className="line-clamp-2 text-sm text-zinc-500">{a.excerpt}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {a.instances.map((n) => (
                <span
                  key={n}
                  className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold"
                  style={{ borderColor: `${a.color}55`, background: `${a.color}14`, color: a.color }}
                >
                  <Smartphone className="h-3 w-3 opacity-70" />
                  <span className="uppercase tracking-wider">{n}</span>
                </span>
              ))}
            </div>
          </div>
        </Card>
      ))}
    </div>
  </div>
);

// ---------------------------------------------------------------- Chats

const Inbox = () => (
  <div className="h-full px-4 pt-6 pb-4">
    <div className="grid h-full grid-cols-[360px_1fr] gap-3">
      <Card className="flex min-h-0 flex-col overflow-hidden">
        <div className="flex items-center justify-between gap-2 border-b p-3">
          <div className="font-medium">Chats</div>
          <SelectBox className="h-8 w-[160px] text-xs">Todas as contas</SelectBox>
        </div>
        <div className="border-b p-3">
          <div className="flex items-center gap-2 rounded-md bg-zinc-100/60 px-3 py-2">
            <Search className="h-4 w-4 text-zinc-500" />
            <span className="text-sm text-zinc-500">Buscar clientes...</span>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Btn size="sm" className="h-8 text-xs">
              Todos
            </Btn>
            <Btn variant="outline" size="sm" className="h-8 gap-1.5 text-xs">
              Não lidas <span className="rounded-full bg-zinc-100 px-1.5 py-0.5 text-[10px] leading-none text-zinc-500">6</span>
            </Btn>
          </div>
          <Btn variant="outline" size="sm" className="mt-2 h-8 w-full justify-between font-normal text-zinc-500">
            Filtrar por tags <ChevronsUpDown className="h-4 w-4 opacity-50" />
          </Btn>
        </div>
        <div className="min-h-0 flex-1 divide-y overflow-hidden">
          {CONVERSATIONS.map((c) => (
            <div key={c.name} className={cx("flex flex-col gap-2 px-3 py-3", c.active && "border-l-2 border-[#00af6b] bg-zinc-100/60")}>
              <div className="flex items-center gap-3">
                <Avatar name={c.name} dot={c.inst} />
                <div className="min-w-0 flex-1">
                  <div className="grid grid-cols-[minmax(0,1fr)_4rem] items-start gap-2">
                    <div className="min-w-0">
                      <div className="flex min-w-0 items-center gap-1.5">
                        <span className="block truncate text-sm font-medium leading-5">{c.name}</span>
                        <span className="flex shrink-0 gap-1">
                          {c.tags.slice(0, 1).map((t) => (
                            <Badge key={t} variant="secondary" className="px-1.5 py-0.5 text-[11px] leading-4">
                              {t}
                            </Badge>
                          ))}
                          {c.tags.length > 1 && (
                            <Badge variant="plain" className="border-zinc-200 px-1.5 py-0.5 text-[10px] leading-4 text-zinc-500">
                              +{c.tags.length - 1}
                            </Badge>
                          )}
                        </span>
                      </div>
                      <div className="mt-1 truncate text-[12px] leading-5 text-zinc-500">{c.last}</div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className={cx("text-[11px]", c.unread ? "font-medium text-[#00af6b]" : "text-zinc-500")}>{c.time}</span>
                      {c.unread > 0 && (
                        <span className="inline-flex h-5 min-w-[1.4rem] items-center justify-center rounded-full bg-[#00af6b] px-1 text-[10px] text-white">
                          {c.unread}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card className="flex min-h-0 flex-col overflow-hidden">
        <div className="flex items-center gap-3 border-b p-3">
          <Btn variant="ghost" size="icon" className="h-9 w-9" title="Chat desbloqueado">
            <UnlockIcon className="h-4 w-4" />
          </Btn>
          <Avatar name="Marina Costa" />
          <div className="min-w-0 flex-1">
            <span className="block truncate font-medium leading-none">Marina Costa</span>
            <div className="mt-1 text-xs text-zinc-500">+55 11 98321-4470</div>
            <Badge variant="plain" className="mt-1 gap-1 border-emerald-200 bg-emerald-50 px-2 py-0 text-[10px] text-emerald-700">
              <UserCheck className="h-3 w-3" /> Responsável no CRM: Bruna
            </Badge>
          </div>
          <div className="flex items-center gap-1">
            <Btn variant="ghost" size="icon" className="h-9 w-9 text-amber-500">
              <Star className="h-4 w-4 fill-current" />
            </Btn>
            <Btn variant="ghost" size="icon" className="h-9 w-9">
              <CalendarClock className="h-4 w-4" />
            </Btn>
            <Btn variant="ghost" size="icon" className="h-9 w-9">
              <Tag className="h-4 w-4" />
            </Btn>
          </div>
        </div>
        <div className="min-h-0 flex-1 space-y-2.5 overflow-hidden p-4">
          <div className="my-1 text-center text-[10px] text-zinc-500">16/12/2026</div>
          {CHAT.map((m, i) =>
            m.from === "event" ? (
              <div key={i} className="my-2 flex justify-center">
                <div
                  {...note(
                    "inbox",
                    "Repara nessa conversa: a IA atendeu a Marina, mandou o link, e a compra aprovada da Hotmart apareceu aqui sozinha, no meio do chat.",
                  )}
                  className="w-[70%] rounded-xl border border-zinc-200/60 bg-zinc-100/50 px-4 py-3 shadow-sm"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-emerald-600">
                      <Bell className="h-4 w-4" />
                    </span>
                    <span className="text-xs font-semibold">{m.title}</span>
                  </div>
                  <div className="mt-1 text-xs text-zinc-500">{m.text}</div>
                  <div className="mt-1 text-right text-[10px] text-zinc-500/70">{m.time}</div>
                </div>
              </div>
            ) : (
              <div key={i} className={cx("flex", m.from === "instance" ? "justify-end" : "justify-start")}>
                <div className="w-fit max-w-[70%] space-y-1">
                  <div
                    className={cx(
                      "w-fit max-w-full rounded-2xl px-3 py-2 text-sm leading-relaxed shadow-sm",
                      m.from === "instance" ? "rounded-br-sm bg-[#00af6b] text-white" : "rounded-bl-sm bg-zinc-100",
                    )}
                  >
                    {m.text}
                  </div>
                  <div className={cx("text-[10px] text-zinc-500", m.from === "instance" ? "text-right" : "")}>
                    {m.time}
                    {m.from === "instance" && (
                      <span className="ml-1 inline-flex items-center gap-1 align-middle opacity-80">
                        <CheckCheck className="h-3 w-3" />
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ),
          )}
        </div>
        <div className="border-t p-3">
          <div className="flex items-center gap-2">
            <div className="flex flex-1 items-end rounded-xl bg-zinc-100/60">
              <span className="w-full px-4 py-3 text-sm text-zinc-500">Digite sua mensagem... (ou / para mensagens rápidas)</span>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#00af6b] text-white">
              <Send className="h-4 w-4" />
            </span>
          </div>
        </div>
      </Card>
    </div>
  </div>
);

// ---------------------------------------------------------------- Campanhas

const STATUS: Record<string, { text: string; color: string }> = {
  sending: { text: "Enviando", color: "bg-blue-100 text-blue-800 border-blue-200" },
  completed: { text: "Concluída", color: "bg-green-100 text-green-800 border-green-200" },
  paused: { text: "Pausada", color: "bg-yellow-100 text-yellow-800 border-yellow-200" },
};

const MassSendList = () => (
  <div>
    <div className="mb-6 flex items-center justify-between">
      <h1 className="text-2xl font-bold">Suas Campanhas</h1>
      <div className="flex items-center gap-2">
        <HelpBtn />
        <Btn variant="outline" size="sm">
          <Archive size={14} /> Ver Arquivadas
        </Btn>
        <Btn variant="green" size="sm">
          <PlusCircle size={16} /> Criar Campanha
        </Btn>
      </div>
    </div>
    <div className="grid gap-4 pr-2">
      {CAMPAIGNS.map((c, k) => {
        const pct = Math.round((c.sent / c.total) * 100);
        const st = STATUS[c.status];
        return (
          <Card
            key={c.name}
            className="mb-2 flex items-center p-4"
            {...(k === 0
              ? note(
                  "mass-send",
                  "Aqui é a prospecção ativa. Essa campanha está indo pra 1.200 contatos de uma lista de interessados, com intervalo entre um envio e outro pra conversa ficar natural.",
                )
              : {})}
          >
            <div className="flex-1">
              <div className="mb-1 flex items-center gap-2">
                <p className="text-lg font-semibold text-gray-900">{c.name}</p>
                <Badge variant="plain" className={cx("border px-2 py-0.5 text-xs font-medium", st.color)}>{st.text}</Badge>
              </div>
              <div className="flex gap-4 text-sm text-gray-600">
                <span>
                  total de envios: <span className="font-semibold">{c.total.toLocaleString("pt-BR")}</span>
                </span>
                <span>
                  mensagens enviadas: <span className="font-semibold">{c.sent.toLocaleString("pt-BR")}</span>
                </span>
              </div>
              <div className="mt-2 flex items-center text-sm">
                <span className="mr-2 h-2 w-48 overflow-hidden rounded-full bg-zinc-100">
                  <span className={cx("block h-full rounded-full", pct === 100 ? "bg-green-500" : "bg-[#00af6b]")} style={{ width: `${pct}%` }} />
                </span>
                <span className="mr-4 text-xs text-gray-600">{pct}%</span>
                {c.next && (
                  <span>
                    Próximo em <span className="font-semibold">{c.next}</span>
                  </span>
                )}
              </div>
            </div>
            <div className="ml-auto flex shrink-0 gap-2">
              <Btn variant="outline" size="icon">
                {c.status === "sending" ? <Pause size={16} /> : c.status === "completed" ? <RotateCw size={16} /> : <Play size={16} />}
              </Btn>
              <Btn variant="outline" size="icon">
                <Eye size={16} />
              </Btn>
              <Btn variant="outline" size="icon">
                <Archive size={16} />
              </Btn>
            </div>
          </Card>
        );
      })}
    </div>
  </div>
);

// ---------------------------------------------------------------- Follow-ups

const Flows = () => (
  <div>
    <div className="mb-6 flex items-center justify-between gap-4">
      <h1 className="text-2xl font-semibold">Follow-ups</h1>
      <div className="flex gap-2">
        <HelpBtn />
        <Btn variant="outline">
          <BookKey size={16} /> Templates
        </Btn>
        <Btn variant="plain" className="bg-green-600 text-white hover:bg-green-700">
          <Plus size={16} /> Novo Follow-up
        </Btn>
      </div>
    </div>
    <div className="space-y-4">
      {FLOWS.map((f, k) => (
        <Card
          key={f.name}
          className="relative p-4"
          {...(k === 0
            ? note(
                "flows",
                "Esse follow-up manda 4 mensagens pra quem abandonou o carrinho. Se a pessoa responde no meio do caminho, a sequência para só pra ela.",
              )
            : {})}
        >
          <div className="absolute right-2 top-2 flex gap-1">
            <Btn variant="ghost" size="icon" className="text-zinc-500">
              <Pencil size={16} />
            </Btn>
            <Btn variant="ghost" size="icon" className="text-zinc-500">
              <Trash2 size={16} />
            </Btn>
          </div>
          <div className="mb-1 flex items-center gap-2 pr-12">
            <span className="text-lg font-semibold">{f.name}</span>
            {f.official && (
              <>
                <Badge variant="secondary" className="text-[11px]">
                  API oficial
                </Badge>
                <Badge variant="outline" className="text-[11px]">
                  {f.instance}
                </Badge>
              </>
            )}
          </div>
          <div className="flex min-h-[90px] items-center gap-2 overflow-hidden py-3 text-xs text-zinc-500">
            <div className="flex shrink-0 flex-col items-center">
              <div className="mb-1 flex h-6 w-6 items-center justify-center rounded-full border border-zinc-200 bg-white">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="text-[#33334F]">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
                </svg>
              </div>
              <span className="text-[11px] font-medium leading-none">abertura</span>
            </div>
            {f.steps.map((s, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="flex items-center gap-1 rounded-full border bg-zinc-100 px-2 py-0.5 text-[10px] font-medium text-zinc-500">
                  <Clock size={10} /> {s.delay}
                </span>
                <div className="flex w-[160px] shrink-0 flex-col rounded-md border border-zinc-200 bg-white px-3 pb-2 pt-3 text-center shadow-sm">
                  <div className="line-clamp-2 text-[11px] leading-tight text-zinc-950">{s.text}</div>
                  {f.official && <div className="mt-1 text-[10px] text-zinc-500">Nome do cliente</div>}
                </div>
              </div>
            ))}
          </div>
        </Card>
      ))}
    </div>
  </div>
);

// ---------------------------------------------------------------- Templates

const Stat = ({ icon: Icon, label, value, tone }: { icon: typeof Send; label: string; value: number; tone: string }) => (
  <div className="flex min-w-0 items-center gap-2">
    <span className={cx("flex h-7 w-7 shrink-0 items-center justify-center rounded-md", tone)}>
      <Icon className="h-3.5 w-3.5" />
    </span>
    <div className="min-w-0">
      <p className="text-sm font-semibold leading-none">{value.toLocaleString("pt-BR")}</p>
      <p className="truncate text-[11px] text-zinc-500">{label}</p>
    </div>
  </div>
);

const Templates = () => (
  <div className="mx-auto w-full max-w-6xl px-6 py-8">
    <div className="mb-6 flex items-center justify-between gap-4">
      <h1 className="text-2xl font-bold">Templates</h1>
      <div className="flex gap-2">
        <HelpBtn />
        <Btn variant="outline">
          <RefreshCcw size={16} /> Sincronizar
        </Btn>
        <Btn variant="plain" className="bg-green-600 text-white hover:bg-green-700">
          <Plus size={16} /> Novo
        </Btn>
      </div>
    </div>
    <div className="grid grid-cols-2 gap-6">
      {TEMPLATES.map((t, k) => (
        <Card key={t.name} className="relative flex h-full flex-col p-4">
          <div className="absolute right-2 top-2 flex gap-1">
            <Btn variant="ghost" size="icon" className="text-zinc-500">
              <RefreshCcw size={16} />
            </Btn>
            <Btn variant="ghost" size="icon" className="text-red-500">
              <XCircle size={16} />
            </Btn>
          </div>
          <div className="mb-3 space-y-2 pr-16">
            <h3 className="truncate text-lg font-semibold">{t.name}</h3>
            <div className="flex flex-wrap gap-2">
              <Badge variant="plain" className="mr-2 gap-1 border-transparent bg-blue-100 px-2 py-0.5 text-[11px] text-blue-700">
                <Cloud className="h-3 w-3" /> Meta
              </Badge>
              <Badge variant="plain" className="gap-1 border-green-200 bg-green-50 px-2 py-0.5 text-[11px] text-green-700">
                <CheckCircle2 className="h-3 w-3 text-green-600" /> {t.status}
              </Badge>
            </div>
          </div>
          <p className="mb-3 line-clamp-3 text-sm">{t.body}</p>
          <div
            className="mt-auto space-y-3 border-t pt-3"
            {...(k === 0
              ? note(
                  "templates",
                  "Nos templates da API oficial dá pra ver quantos foram entregues, lidos e quantas pessoas clicaram em cada botão.",
                )
              : {})}
          >
            <div className="grid grid-cols-4 gap-3">
              <Stat icon={Send} label="Enviados" value={t.sent} tone="bg-blue-500/10 text-blue-600" />
              <Stat icon={CheckCheck} label="Entregues" value={t.delivered} tone="bg-emerald-500/10 text-emerald-600" />
              <Stat icon={CheckCheck} label="Lidos" value={t.read} tone="bg-violet-500/10 text-violet-600" />
              <Stat icon={TriangleAlert} label="Falhas" value={t.failed} tone="bg-amber-500/10 text-amber-600" />
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-500">
                <MousePointerClick className="h-3.5 w-3.5" /> Cliques por botão
              </div>
              {t.buttons.map((b) => (
                <div key={b.label} className="flex items-center justify-between gap-3">
                  <span className="truncate text-xs">{b.label}</span>
                  <span className="shrink-0 text-xs text-zinc-500">
                    <span className="font-semibold text-zinc-950">{b.clicks.toLocaleString("pt-BR")}</span> cliques
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      ))}
    </div>
  </div>
);

// ---------------------------------------------------------------- Formulários

const Forms = () => (
  <div>
    <div className="mb-4 flex items-center justify-between gap-4">
      <h1 className="text-2xl font-bold">Formulários</h1>
      <div className="flex gap-2">
        <HelpBtn />
        <Btn variant="green">
          <Plus size={16} /> Novo Formulário
        </Btn>
      </div>
    </div>
    <div className="space-y-4">
      {FORMS.map((f, k) => (
        <Card
          key={f.name}
          {...(k === 0
            ? note(
                "forms",
                "Esse formulário fica na página de vendas. Quem preenche já entra no follow-up e segue pro checkout com os dados preenchidos.",
              )
            : {})}
        >
          <div className="p-6 pb-3">
            <div className="flex items-start justify-between">
              <h3 className="truncate pr-2 text-lg font-semibold">{f.name}</h3>
              <div className="flex gap-2">
                <Btn variant="ghost" size="icon" className="h-8 w-8 text-slate-500">
                  <Pencil className="h-4 w-4" />
                </Btn>
                <Btn variant="ghost" size="icon" className="h-8 w-8 text-red-500">
                  <Trash2 className="h-4 w-4" />
                </Btn>
              </div>
            </div>
            <p className="text-xs text-zinc-500">{f.url}</p>
          </div>
          <div className="space-y-3 px-6 pb-6">
            <div className="flex items-center justify-between text-sm">
              <span className="text-zinc-500">Fluxo:</span>
              <span className="max-w-[260px] truncate font-medium">{f.flow}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-zinc-500">Cor do botão:</span>
              <span className="h-6 w-6 rounded-full border" style={{ background: f.color }} />
            </div>
            <div className="grid grid-cols-3 gap-2 pt-2">
              <Btn variant="outline" size="sm" className="w-full">
                <ExternalLink className="h-4 w-4" /> Abrir
              </Btn>
              <Btn variant="outline" size="sm" className="w-full">
                <Copy className="h-4 w-4" /> Copiar código
              </Btn>
              <Btn variant="outline" size="sm" className="w-full">
                <Eye className="h-4 w-4" /> Leads ({f.leads.toLocaleString("pt-BR")})
              </Btn>
            </div>
          </div>
        </Card>
      ))}
    </div>
  </div>
);

// ---------------------------------------------------------------- Grupos

const Groups = () => (
  <div>
    <div className="mb-8 flex items-center justify-between">
      <PageTitle icon={<Users className="h-6 w-6" />}>Grupos</PageTitle>
      <div className="flex gap-2">
        <HelpBtn />
        <Btn variant="green">
          <Plus className="h-4 w-4" /> Conectar grupo
        </Btn>
      </div>
    </div>
    <div className="grid gap-4">
      {GROUPS.map((g, k) => (
        <div
          key={g.name}
          className="space-y-3 rounded-lg border border-zinc-200 bg-white p-4"
          {...(k === 0
            ? note(
                "groups",
                "Esse é o grupo da aula de quarta. Cada pessoa que entra recebe os lembretes no privado, antes e na hora da aula.",
              )
            : {})}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate font-medium">{g.name}</p>
              <p className="truncate text-xs text-zinc-500">{g.sub}</p>
            </div>
            <div className="flex shrink-0 gap-2">
              <Btn variant="outline" size="sm">
                <ActivityIcon className="h-4 w-4" /> Sinais
              </Btn>
              <Btn variant="outline" size="sm">
                <CalendarClock className="h-4 w-4" /> Configurar
              </Btn>
              <Btn variant="outline" size="sm" className="text-red-500">
                <Trash2 className="h-4 w-4" /> Excluir
              </Btn>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">Instância: {g.instance}</Badge>
            {g.events.map((e) => (
              <Badge key={e}>{e}</Badge>
            ))}
          </div>
        </div>
      ))}
    </div>
  </div>
);

// ---------------------------------------------------------------- Gatilhos

const Triggers = () => (
  <div>
    <div className="mb-6 flex items-center justify-between">
      <PageTitle icon={<Zap className="h-6 w-6" />}>Gatilhos</PageTitle>
      <div className="flex gap-2">
        <HelpBtn />
        <Btn variant="green">
          <Plus className="h-4 w-4" /> Novo gatilho
        </Btn>
      </div>
    </div>
    <div className="inline-flex h-10 items-center rounded-md bg-zinc-100 p-1 text-zinc-500">
      <span className="inline-flex items-center gap-2 rounded-sm bg-white px-3 py-1.5 text-sm font-medium text-zinc-950 shadow-sm">
        <Zap className="h-4 w-4" /> Gatilhos
      </span>
      <span className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium">
        <Ban className="h-4 w-4" /> Lista de bloqueio
      </span>
    </div>
    <p className="mt-4 text-sm text-zinc-500">Responda, bloqueie ou mova o lead no CRM quando o contato mandar uma palavra específica.</p>
    <div className="mt-4 grid gap-4">
      {TRIGGERS.map((t, k) => (
        <div
          key={t.name}
          className="space-y-3 rounded-lg border border-zinc-200 bg-white p-4"
          {...(k === 0
            ? note(
                "triggers",
                "E os gatilhos: se alguém manda QUERO, o lead vai direto pra Negociação no CRM e a Bruna é avisada.",
              )
            : {})}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate font-medium">{t.name}</p>
              <p className="truncate text-xs text-zinc-500">{t.sub}</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Switch on={t.active} />
              <Btn variant="outline" size="sm">
                <BarChart3 className="h-4 w-4" /> Relatório
              </Btn>
              <Btn variant="outline" size="sm">
                <Pencil className="h-4 w-4" /> Editar
              </Btn>
              <Btn variant="outline" size="sm" className="text-red-500">
                <Trash2 className="h-4 w-4" />
              </Btn>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-zinc-500">Palavras:</span>
            {t.keywords.map((w) => (
              <Badge key={w}>{w}</Badge>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-zinc-500">Ações:</span>
            {t.actions.map((a) => (
              <Badge key={a} variant="secondary">
                {a}
              </Badge>
            ))}
          </div>
        </div>
      ))}
    </div>
  </div>
);

// ---------------------------------------------------------------- Clientes (CRM)

const PRIORITY: Record<string, string> = {
  Alta: "bg-red-500/10 text-red-600 border-red-200",
  Média: "bg-yellow-500/10 text-yellow-700 border-yellow-200",
  Baixa: "bg-green-500/10 text-green-700 border-green-200",
};

const RoundBtn = ({ children }: { children: ReactNode }) => (
  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 bg-white shadow-sm">{children}</span>
);

const Clients = () => (
  <div className="flex h-full flex-col">
    <div className="flex items-center justify-between gap-y-2 px-6 py-4">
      <div className="flex items-center gap-4">
        <nav className="flex gap-1 rounded-xl border border-zinc-200 bg-white px-3 py-2 shadow-sm">
          {[
            { t: "Negócios", i: Briefcase, on: true },
            { t: "Métricas", i: DollarSign },
            { t: "Histórico", i: History },
          ].map((x) => (
            <span
              key={x.t}
              className={cx(
                "flex items-center gap-2 rounded-lg px-3 py-1.5",
                x.on ? "bg-[#33334F] text-white shadow-sm" : "text-zinc-500",
              )}
            >
              <x.i size={16} />
              <span className="text-xs font-semibold">{x.t}</span>
            </span>
          ))}
        </nav>
        <RoundBtn>
          <LayoutGrid size={18} />
        </RoundBtn>
        <span className="flex h-10 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-slate-900 shadow-sm">
          <RefreshCw size={14} />
          <span className="whitespace-nowrap text-xs font-bold">Vendas</span>
        </span>
        <RoundBtn>
          <span className="relative">
            <Bell size={18} />
            <span className="absolute -right-3 -top-3 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">3</span>
          </span>
        </RoundBtn>
      </div>
      <div className="flex items-center gap-4">
        <SelectBox className="w-40">Todos responsáveis</SelectBox>
        <SelectBox className="w-32">
          <span className="inline-flex items-center gap-1">
            <Filter size={14} /> Dezembro
          </span>
        </SelectBox>
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#33334F] text-white shadow-sm">
          <Plus className="h-6 w-6" />
        </span>
      </div>
    </div>
    <div className="flex min-h-0 flex-1 gap-4 overflow-hidden px-6 pb-4">
      {STAGES.map((st) => (
        <div key={st.id} className="flex h-full w-72 shrink-0 flex-col rounded-lg">
          <div className="border-b border-zinc-200 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: st.color }} />
                <h3 className="text-sm font-semibold">{st.title}</h3>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="text-xs font-medium">
                  {st.count}
                </Badge>
                <MoreHorizontal className="h-4 w-4" />
              </div>
            </div>
          </div>
          <div className="space-y-3 overflow-hidden p-3">
            {st.leads.map((l, k) => (
              <div
                key={l.name}
                className="relative rounded-lg border border-zinc-200 bg-white px-4 pb-3 pt-4"
                {...(st.id === "negociacao" && k === 0
                  ? note(
                      "clients",
                      "No CRM cada lead vira um card, com valor, responsável e o próximo passo. Quando a compra é aprovada, ele anda sozinho pra Pagamento.",
                    )
                  : {})}
              >
                <div className="mb-3 flex items-start justify-between">
                  <h3 className="line-clamp-2 text-sm font-semibold">{l.name}</h3>
                  <div className="flex items-center gap-2">
                    <CalendarClock className="h-3.5 w-3.5 text-gray-600" />
                    <MoreHorizontal className="h-4 w-4" />
                  </div>
                </div>
                <div className="space-y-2 text-xs text-zinc-500">
                  <div className="flex items-center gap-1">
                    <Phone className="h-3 w-3" /> {l.phone}
                  </div>
                  <div className="flex items-center gap-1 text-[#33334F]/80">
                    <UserCog className="h-3 w-3" /> {l.assignee}
                  </div>
                  <div className="flex items-center gap-1 font-semibold text-emerald-600">
                    <CircleDollarSign className="h-3 w-3" /> {l.value}
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-zinc-200 pt-3">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="h-4 w-4 text-zinc-500" />
                    <span className={cx("rounded border px-1.5 py-0.5 text-[10px] font-semibold", PRIORITY[l.priority])}>{l.priority}</span>
                  </div>
                  <span className="flex items-center gap-1 rounded-md bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-600">
                    <Clock className="h-3 w-3" /> {l.due}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  </div>
);

// ----------------------------------------------------------------

export interface ScreenDef {
  id: ScreenId;
  label: string;
  path: string;
  icon: typeof Send;
  /** tela que ocupa a área toda, sem o container com padding (como na V1) */
  full?: boolean;
  C: () => JSX.Element;
}

// ---------------------------------------------------------------- Arquivos

const FILES = [
  { name: "apostila-turma-marco.pdf", size: "4,8 MB", icon: FileText },
  { name: "audio-boas-vindas-sofia.mp3", size: "1,2 MB", icon: FileAudio },
  { name: "banner-live-quarta.png", size: "620 KB", icon: FileImage },
  { name: "certificado-modelo.pdf", size: "310 KB", icon: FileText },
];

const Files = () => (
  <div>
    <div className="mb-6 flex items-center justify-between">
      <h1 className="text-2xl font-bold text-[#33334F]">Arquivos da Conta</h1>
    </div>
    <Card className="mb-6">
      <div className="p-6">
        <h3 className="text-2xl font-semibold leading-none tracking-tight">Uso de Armazenamento</h3>
        <div className="mb-2 mt-5 flex justify-between text-sm text-zinc-500">
          <span>6,9 MB de 500 MB</span>
          <span>1%</span>
        </div>
        <div className="h-4 w-full overflow-hidden rounded-full bg-zinc-100">
          <div className="h-full w-[2%] bg-[#33334F]" />
        </div>
      </div>
    </Card>
    <Card>
      <div className="p-6">
        <h3 className="mb-5 text-2xl font-semibold leading-none tracking-tight">Arquivos Hospedados</h3>
        <ul className="space-y-3">
          {FILES.map((f) => (
            <li key={f.name} className="flex items-center gap-3 rounded-md bg-gray-50 p-3 shadow-sm">
              <f.icon className="h-5 w-5 text-zinc-500" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{f.name}</p>
                <p className="mt-1 text-sm text-zinc-500">{f.size}</p>
              </div>
              <Btn variant="outline" size="sm">
                <Copy className="h-4 w-4" /> Copiar link
              </Btn>
              <Btn variant="outline" size="sm">
                <Download className="h-4 w-4" />
              </Btn>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex items-center gap-2 rounded-lg border-2 border-dashed border-gray-300 p-4 text-sm text-zinc-500">
          <Upload className="h-4 w-4" /> Arraste um arquivo ou clique para enviar
        </div>
      </div>
    </Card>
  </div>
);

export const SCREENS: ScreenDef[] = [
  { id: "overview", label: "Visão Geral", path: "overview", icon: BarChart, C: Overview },
  { id: "whatsapps", label: "Instâncias", path: "whatsapps", icon: Smartphone, C: WhatsappList },
  { id: "agents", label: "Treinamentos IA", path: "agents", icon: User, C: AgentsList },
  { id: "inbox", label: "Chats", path: "inbox", icon: MessagesSquare, full: true, C: Inbox },
  { id: "mass-send", label: "Campanha de envios", path: "mass-send", icon: Send, C: MassSendList },
  { id: "flows", label: "Follow-ups", path: "flows", icon: CalendarSync, C: Flows },
  { id: "templates", label: "Templates", path: "templates", icon: BookKey, full: true, C: Templates },
  { id: "forms", label: "Formulários", path: "forms", icon: FileText, C: Forms },
  { id: "groups", label: "Grupos", path: "groups", icon: Users, C: Groups },
  { id: "triggers", label: "Gatilhos", path: "triggers", icon: Zap, C: Triggers },
  { id: "files", label: "Gerenciar Arquivos", path: "files", icon: FileStack, C: Files },
  { id: "clients", label: "Clientes", path: "clients", icon: User2, full: true, C: Clients },
];
