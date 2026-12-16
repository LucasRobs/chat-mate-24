import { AnimatePresence, motion } from "framer-motion";
import {
  Bot,
  CheckCircle2,
  CreditCard,
  KanbanSquare,
  Lock,
  MessageSquare,
  Repeat,
  Sparkles,
  Zap,
} from "lucide-react";
import { useEffect, useState } from "react";

/* Telas da plataforma com dados de exemplo. Nada aqui é dado real de cliente. */

const Metric = ({ label, value, tone = "gray" }: { label: string; value: string; tone?: "gray" | "green" }) => (
  <div className="rounded-xl border border-gray-100 bg-white px-3 py-2.5">
    <p className="text-[10px] sm:text-[11px] text-gray-500 leading-tight">{label}</p>
    <p className={`mt-1 text-base sm:text-lg font-semibold leading-none ${tone === "green" ? "text-[#16B763]" : "text-gray-900"}`}>
      {value}
    </p>
  </div>
);

const ConversasTab = () => (
  <div className="flex h-full flex-col gap-3 sm:gap-4">
    <div className="grid grid-cols-3 gap-2 sm:gap-3">
      <Metric label="Respondidas hoje" value="312" />
      <Metric label="1ª resposta, média" value="6 s" tone="green" />
      <Metric label="Passadas pro time" value="18" />
    </div>
    <div className="flex min-h-0 flex-1 overflow-hidden rounded-xl border border-gray-100">
      <div className="hidden w-44 shrink-0 border-r border-gray-100 bg-gray-50/60 p-2 lg:block">
        {[
          { n: "Marina Costa", m: "Quero sim, manda o link", on: true },
          { n: "Rafael Lima", m: "Tem parcelamento?" },
          { n: "Júlia Martins", m: "Obrigada!" },
          { n: "Pedro Alves", m: "Qual o horário da live?" },
        ].map((c) => (
          <div key={c.n} className={`mb-1 rounded-lg px-2.5 py-2 ${c.on ? "bg-white shadow-sm" : ""}`}>
            <p className="text-xs font-medium text-gray-800">{c.n}</p>
            <p className="truncate text-[11px] text-gray-500">{c.m}</p>
          </div>
        ))}
      </div>
      <div className="flex flex-1 flex-col">
        <div className="flex items-center justify-between border-b border-gray-100 px-3 py-2">
          <div>
            <p className="text-xs sm:text-sm font-semibold text-gray-800">Marina Costa</p>
            <p className="text-[10px] sm:text-[11px] text-gray-500">Veio do anúncio · Etapa: Interessado</p>
          </div>
          <span className="flex items-center gap-1 rounded-full border border-[#16B763]/20 bg-[#16B763]/10 px-2 py-0.5 text-[10px] font-medium text-[#0f8f4c]">
            <Lock className="h-3 w-3" /> IA ativa
          </span>
        </div>
        <div className="flex flex-1 flex-col gap-2 overflow-hidden bg-[#F7F8F6] p-3">
          <div className="max-w-[80%] self-start rounded-2xl rounded-bl-md bg-white px-3 py-2 text-xs sm:text-[13px] text-gray-700 shadow-sm">
            Oi! Vi o anúncio do curso. Ainda tem vaga pra turma de março?
          </div>
          <div className="max-w-[82%] self-end rounded-2xl rounded-br-md bg-[#DCF8C6] px-3 py-2 text-xs sm:text-[13px] text-gray-800 shadow-sm">
            Oi, Marina! Tem sim. A turma começa dia 10 e as aulas ficam gravadas. Quer que eu te mande o link com o valor à vista e no parcelado?
            <span className="mt-1 flex items-center justify-end gap-1 text-[10px] text-gray-500">
              <Bot className="h-3 w-3" /> respondido pela IA em 4 s
            </span>
          </div>
          <div className="max-w-[80%] self-start rounded-2xl rounded-bl-md bg-white px-3 py-2 text-xs sm:text-[13px] text-gray-700 shadow-sm">
            Quero sim, manda o link
          </div>
        </div>
      </div>
    </div>
  </div>
);

const FollowUpTab = () => {
  const steps = [
    { d: "Na hora", t: "Oi, {nome}! Vi que você se cadastrou. Posso te ajudar a escolher a melhor turma?", r: "41%" },
    { d: "Depois de 1 dia", t: "Separei um vídeo de 2 minutos mostrando como funciona por dentro. Quer ver?", r: "23%" },
    { d: "Depois de 3 dias", t: "{nome}, as vagas com bônus fecham amanhã. Quer que eu reserve a sua?", r: "17%" },
  ];
  return (
    <div className="flex h-full flex-col gap-3 sm:gap-4">
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <Metric label="Leads na sequência" value="1.284" />
        <Metric label="Responderam" value="38%" tone="green" />
        <Metric label="Pararam sozinhos" value="487" />
      </div>
      <div className="flex-1 space-y-2 sm:space-y-3 overflow-hidden">
        {steps.map((s, i) => (
          <div key={i} className={`flex gap-3 ${i === 2 ? "hidden sm:flex" : ""}`}>
            <div className="flex flex-col items-center">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#16B763]/10 text-xs font-semibold text-[#0f8f4c]">
                {i + 1}
              </span>
              {i < steps.length - 1 && <span className="mt-1 w-px flex-1 bg-gray-200" />}
            </div>
            <div className="flex-1 rounded-xl border border-gray-100 bg-white p-3 shadow-sm">
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-gray-500">{s.d}</span>
                <span className="text-[11px] text-gray-500">
                  respostas <b className="text-gray-800">{s.r}</b>
                </span>
              </div>
              <p className="text-xs sm:text-[13px] leading-snug text-gray-700">{s.t}</p>
            </div>
          </div>
        ))}
        <p className="flex items-center gap-1.5 pl-10 text-[11px] text-gray-500">
          <CheckCircle2 className="h-3.5 w-3.5 text-[#16B763]" /> Quando o lead responde, a sequência para pra ele.
        </p>
      </div>
    </div>
  );
};

const PagamentosTab = () => {
  const events = [
    { e: "Pix gerado", who: "Ana Souza", v: "R$ 497", then: "mensagem com o código do pix", end: "Pago 12 min depois", ok: true },
    { e: "Carrinho abandonado", who: "Lucas Ferreira", v: "R$ 997", then: "sequência de 3 mensagens", end: "Comprou no 2º lembrete", ok: true },
    { e: "Compra aprovada", who: "Bruna Rocha", v: "R$ 297", then: "boas-vindas e acesso", end: "Ganho no CRM", ok: true },
  ];
  return (
    <div className="flex h-full flex-col gap-3 sm:gap-4">
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <Metric label="Recuperado no mês" value="R$ 38.940" tone="green" />
        <Metric label="Pix pagos após a mensagem" value="64%" />
        <Metric label="Eventos recebidos" value="2.106" />
      </div>
      <div className="flex-1 space-y-2 overflow-hidden">
        {events.map((x, i) => (
          <div key={i} className={`rounded-xl border border-gray-100 bg-white p-3 shadow-sm ${i === 2 ? "hidden sm:block" : ""}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-gray-800">
                <Zap className="h-3.5 w-3.5 text-amber-500" /> {x.e}
                <span className="font-normal text-gray-500">· {x.who}</span>
              </span>
              <span className="text-xs font-semibold text-gray-800">{x.v}</span>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-gray-600">
              <span className="rounded-md bg-gray-50 px-2 py-0.5">enviou {x.then}</span>
              <span className="text-gray-300">→</span>
              <span className="rounded-md bg-[#16B763]/10 px-2 py-0.5 font-medium text-[#0f8f4c]">{x.end}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const CrmTab = () => {
  const cols = [
    { t: "Novo lead", n: 42, v: "R$ 18.400", cards: [["Carla Mendes", "Meta Ads"], ["João Pereira", "Formulário"]] },
    { t: "Negociação", n: 17, v: "R$ 26.900", cards: [["Marina Costa", "Link enviado pela IA"]] },
    { t: "Ganho", n: 31, v: "R$ 41.200", cards: [["Bruna Rocha", "Compra aprovada"]] },
  ];
  return (
    <div className="flex h-full flex-col gap-3 sm:gap-4">
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <Metric label="Em aberto" value="R$ 45.300" />
        <Metric label="Ganhos no mês" value="R$ 126.400" tone="green" />
        <Metric label="Conversão do quadro" value="27%" />
      </div>
      <div className="grid flex-1 grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 overflow-hidden">
        {cols.map((c, i) => (
          <div key={c.t} className={`rounded-xl border border-gray-100 bg-gray-50/70 p-2 sm:p-2.5 ${i === 2 ? "hidden sm:block" : ""}`}>
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="text-xs font-semibold text-gray-700">{c.t}</span>
              <span className="rounded-full border border-gray-200 bg-white px-1.5 text-[10px] text-gray-600">{c.n}</span>
            </div>
            <p className="mb-2 px-1 text-[11px] text-gray-500">{c.v}</p>
            {c.cards.map(([n, o], k) => (
              <div key={n} className={`mb-2 rounded-lg border bg-white p-2 shadow-sm ${k === 0 && i === 1 ? "border-[#16B763]/30" : "border-gray-100"}`}>
                <p className="text-xs font-medium text-gray-800">{n}</p>
                <p className="mt-0.5 flex items-center gap-1 text-[10px] text-gray-500">
                  {k === 0 && i === 1 && <Sparkles className="h-3 w-3 text-[#16B763]" />} {o}
                </p>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

const TABS = [
  { id: "conversas", label: "Conversas com IA", icon: MessageSquare, C: ConversasTab },
  { id: "followup", label: "Follow-up", icon: Repeat, C: FollowUpTab },
  { id: "pagamentos", label: "Pagamentos", icon: CreditCard, C: PagamentosTab },
  { id: "crm", label: "CRM", icon: KanbanSquare, C: CrmTab },
];

const HeroDemo = () => {
  const [active, setActive] = useState(0);
  const [hold, setHold] = useState(false);

  // troca de aba sozinha enquanto ninguém está mexendo
  useEffect(() => {
    if (hold) return;
    const t = window.setInterval(() => setActive((a) => (a + 1) % TABS.length), 6500);
    return () => window.clearInterval(t);
  }, [hold]);

  const Active = TABS[active].C;

  return (
    <div
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onTouchStart={() => setHold(true)}
      className="relative w-full overflow-hidden rounded-2xl border border-gray-200/70 bg-white text-left shadow-2xl shadow-gray-200/60"
    >
      <div className="flex items-center justify-between border-b border-gray-100 bg-[#FAFAFA] px-4 py-3">
        <div className="flex gap-2">
          <span className="h-3 w-3 rounded-full bg-red-400" />
          <span className="h-3 w-3 rounded-full bg-amber-400" />
          <span className="h-3 w-3 rounded-full bg-green-400" />
        </div>
        <div className="flex items-center gap-2">
          <img src="/lovable-uploads/followop.png" alt="" className="h-5 w-5 rounded-full object-contain" />
          <span className="text-xs font-semibold text-gray-600">followop.com.br</span>
        </div>
        <span className="w-10" />
      </div>

      <div className="flex h-[500px] flex-col sm:h-[470px] md:h-[440px] md:flex-row">
        <div
          role="tablist"
          aria-label="Telas da plataforma"
          className="grid shrink-0 grid-cols-2 gap-1.5 border-b border-gray-100 bg-gray-50/50 p-2 md:w-56 md:grid-cols-1 md:content-start md:gap-2 md:border-b-0 md:border-r md:p-3"
        >
          {TABS.map((t, i) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={active === i}
              onClick={() => {
                setActive(i);
                setHold(true);
              }}
              className={`relative flex items-center gap-2 overflow-hidden rounded-xl border px-3 py-2 text-left text-xs font-medium transition-colors md:py-3 md:text-sm ${
                active === i
                  ? "border-[#16B763]/25 bg-white text-[#0f8f4c] shadow-sm"
                  : "border-transparent text-gray-500 hover:bg-gray-100/80 hover:text-gray-800"
              }`}
            >
              <t.icon className="h-4 w-4 shrink-0" />
              <span className="leading-tight">{t.label}</span>
              {active === i && !hold && (
                <motion.span
                  key={`bar-${active}`}
                  className="absolute bottom-0 left-0 h-0.5 bg-[#16B763]/50"
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 6.5, ease: "linear" }}
                />
              )}
            </button>
          ))}
        </div>

        <div className="relative min-h-0 flex-1 overflow-hidden bg-white p-3 sm:p-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={TABS[active].id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="h-full"
            >
              <Active />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default HeroDemo;
