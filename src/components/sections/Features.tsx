import {
  BarChart3,
  Bot,
  CalendarClock,
  CreditCard,
  FormInput,
  KanbanSquare,
  Megaphone,
  Repeat,
  UserRound,
  UsersRound,
} from "lucide-react";
import type { ReactNode } from "react";

interface Feature {
  icon: typeof Bot;
  title: string;
  text: string;
  detail: ReactNode;
  guide?: string;
  wide?: boolean;
}

const Pill = ({ children, tone = "gray" }: { children: ReactNode; tone?: "gray" | "green" | "amber" }) => {
  const tones = {
    gray: "bg-gray-50 text-gray-600 border-gray-100",
    green: "bg-[#16B763]/10 text-[#0f8f4c] border-[#16B763]/20",
    amber: "bg-amber-50 text-amber-700 border-amber-100",
  };
  return <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-medium ${tones[tone]}`}>{children}</span>;
};

const features: Feature[] = [
  {
    icon: Bot,
    title: "Atendente de IA no WhatsApp",
    text: "Você escreve o treinamento: quem é a empresa, o que vende, como responder e quando passar pra uma pessoa. Quando alguém do time assume a conversa, um cadeado pausa a IA só pra aquele lead.",
    detail: (
      <div className="flex flex-wrap gap-1.5">
        <Pill tone="green">IA ativa</Pill>
        <Pill>Pausar pra este lead</Pill>
      </div>
    ),
    guide: "A IA responde com o treinamento que você escreve. Quando alguém do time quer assumir, é só pausar pra aquele lead.",
    wide: true,
  },
  {
    icon: Repeat,
    title: "Follow-up automático",
    text: "Sequências com o intervalo que você quiser entre uma mensagem e outra. Na API oficial, cada etapa é um template aprovado.",
    detail: <Pill tone="green">Para quando o lead responde</Pill>,
  },
  {
    icon: CreditCard,
    title: "Eventos de pagamento",
    text: "Cada número tem um webhook pra Hotmart, Kiwify, Eduzz e Stripe. Pra cada evento você escolhe a mensagem e o que acontece com as sequências do lead.",
    detail: (
      <div className="flex flex-wrap gap-1.5">
        <Pill tone="amber">Pix gerado</Pill>
        <Pill tone="amber">Carrinho abandonado</Pill>
        <Pill tone="green">Compra aprovada</Pill>
      </div>
    ),
  },
  {
    icon: KanbanSquare,
    title: "CRM com quadros e bowtie",
    text: "Kanban por etapa, quadros de pós-venda e reativação, e o bowtie mostrando a conta inteira, da atração até a expansão do cliente.",
    detail: (
      <div className="flex h-7 items-end gap-1">
        {[100, 78, 56, 34, 22, 34, 52, 70].map((h, i) => (
          <span key={i} className={`w-full rounded-sm ${i === 4 ? "bg-[#16B763]" : "bg-[#16B763]/25"}`} style={{ height: `${h}%` }} />
        ))}
      </div>
    ),
  },
  {
    icon: UserRound,
    title: "Card do lead",
    text: "Mensagens, reuniões, notas e tarefas numa linha do tempo só. A IA do card reescreve observações e oportunidades a partir do histórico.",
    detail: <Pill>Linha do tempo completa</Pill>,
  },
  {
    icon: UsersRound,
    title: "Grupos com lembretes",
    text: "Boas-vindas no privado e lembrete de cada evento da semana, antes e depois do horário, pra cada pessoa que entra no grupo.",
    detail: (
      <div className="flex flex-wrap gap-1.5">
        <Pill>1 dia antes</Pill>
        <Pill>2 h antes</Pill>
        <Pill tone="green">Ao vivo agora</Pill>
      </div>
    ),
    guide: "Pra quem faz live toda semana, esse lembrete no privado ajuda bastante a encher a sala.",
  },
  {
    icon: BarChart3,
    title: "API oficial com métricas",
    text: "Templates com cabeçalho, variáveis e botões, validados antes de ir pra aprovação. Depois você vê enviados, entregues, lidos e cliques por botão.",
    detail: (
      <div className="grid grid-cols-3 gap-1.5 text-center">
        {[
          ["98,6%", "entregues"],
          ["81%", "lidos"],
          ["23%", "cliques"],
        ].map(([v, l]) => (
          <div key={l} className="rounded-lg bg-gray-50 py-1.5">
            <p className="text-xs font-semibold text-gray-800">{v}</p>
            <p className="text-[10px] text-gray-500">{l}</p>
          </div>
        ))}
      </div>
    ),
  },
  {
    icon: Megaphone,
    title: "Campanhas de envio em massa",
    text: "Prospecção ativa pra uma lista de contatos, com variações de texto e intervalo entre os envios, ou com template aprovado na API oficial. Quem responde já cai no Inbox.",
    detail: (
      <div>
        <div className="h-1.5 overflow-hidden rounded-full bg-gray-100">
          <div className="h-full w-[72%] rounded-full bg-[#16B763]" />
        </div>
        <p className="mt-1.5 text-[11px] text-gray-500">864 de 1.200 enviados</p>
      </div>
    ),
  },
  {
    icon: CalendarClock,
    title: "Reuniões no Meet com IA",
    text: "Agenda pelo card do lead, com convite e link do Meet. A transcrição cai no card certo e a IA resume e analisa a conversa.",
    detail: <Pill>Resumo e análise por SPIN ou BANT</Pill>,
    wide: true,
  },
  {
    icon: FormInput,
    title: "Formulário de captura",
    text: "Um popup de nome, e-mail e telefone que vai em qualquer página. Quem preenche vira lead, entra na sequência e segue pro checkout.",
    detail: <Pill tone="green">Checkout já preenchido</Pill>,
  },
];

const Features = () => (
  <section id="features" className="relative bg-white">
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary sm:text-sm">Funcionalidades</span>
        <h2 data-agent-type className="mt-5 text-3xl font-semibold leading-[1.1] tracking-tight text-gray-900 sm:text-4xl md:text-5xl">
          Tudo que a sua venda no WhatsApp precisa, do primeiro contato ao pós-venda
        </h2>
        <p className="mt-4 text-base font-light leading-relaxed text-gray-500 sm:text-lg">
          Cada parte funciona sozinha. O bom mesmo é quando elas conversam entre si, e aqui elas conversam.
        </p>
      </div>

      <div className="mt-12 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        {features.map((f) => (
          <article
            key={f.title}
            data-agent-build
            {...(f.guide ? { "data-guide": f.guide, "data-guide-mode": "point" } : {})}
            className={`flex flex-col rounded-3xl border border-gray-100 bg-[#FCFCFC] p-5 sm:p-6 ${f.wide ? "lg:col-span-2" : ""}`}
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F0FBF4]">
              <f.icon className="h-5 w-5 text-[#16B763]" aria-hidden />
            </span>
            <h3 className="mt-4 text-lg font-semibold tracking-tight text-gray-900">{f.title}</h3>
            <p className="mt-2 flex-1 text-sm font-light leading-relaxed text-gray-500">{f.text}</p>
            <div className="mt-4">{f.detail}</div>
          </article>
        ))}
      </div>

      <p className="mx-auto mt-8 max-w-3xl text-center text-sm font-light leading-relaxed text-gray-500">
        E ainda tem gatilhos por palavra-chave, respostas prontas no Inbox, equipe com histórico de atividade e
        MCP pra operar tudo com um agente de IA, como o Claude ou o n8n.
      </p>
    </div>
  </section>
);

export default Features;
