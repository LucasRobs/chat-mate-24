import { Button } from "@/components/ui/button";
import { ArrowRight, Bot, Clock3, CreditCard, Megaphone, MessageCircle, Repeat } from "lucide-react";
import { REGISTER_URL } from "./Hero";

const moments = [
  {
    step: "Quando você quer cliente novo",
    icon: Megaphone,
    title: "A campanha vai atrás de quem ainda não te conhece",
    text: "Você sobe a lista, escreve a mensagem com variações e escolhe o intervalo entre um envio e outro. Quem responde cai no Inbox, a IA já atende e o lead entra no CRM.",
    metric: { v: "142", l: "conversas abertas na última campanha" },
    ui: (
      <div>
        <div className="flex items-center justify-between text-[10px] text-gray-500">
          <span className="font-medium text-gray-700">Lista de interessados</span>
          <span>864 de 1.200</span>
        </div>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-gray-100">
          <div className="h-full w-[72%] rounded-full bg-[#16B763]" />
        </div>
        <p className="mt-1.5 text-[10px] text-gray-400">Intervalo de 40 a 90 s entre os envios</p>
      </div>
    ),
  },
  {
    step: "Quando o lead chama",
    icon: MessageCircle,
    title: "A IA responde na hora",
    text: "Ela usa o treinamento que você escreveu: quem é a empresa, o que vende, como falar. Tira dúvida, qualifica e chama alguém do time quando precisa de gente.",
    metric: { v: "6 s", l: "tempo médio da primeira resposta" },
    ui: (
      <div className="space-y-1.5">
        <div className="w-fit max-w-[85%] rounded-xl rounded-bl-sm bg-gray-100 px-2.5 py-1.5 text-[11px] text-gray-700">
          Vocês atendem sábado?
        </div>
        <div className="ml-auto w-fit max-w-[85%] rounded-xl rounded-br-sm bg-[#DCF8C6] px-2.5 py-1.5 text-[11px] text-gray-800">
          Atendemos sim, das 9h às 13h. Quer que eu já veja um horário pra você?
        </div>
        <p className="flex items-center justify-end gap-1 text-[10px] text-gray-400">
          <Bot className="h-3 w-3" /> IA
        </p>
      </div>
    ),
  },
  {
    step: "Quando o lead some",
    icon: Repeat,
    title: "O follow-up retoma a conversa",
    text: "Você define as mensagens e o intervalo entre elas. Se o lead responde, a sequência para sozinha pra ele, e ninguém recebe mensagem repetida.",
    metric: { v: "38%", l: "dos leads respondem durante a sequência" },
    ui: (
      <div className="flex items-center gap-1.5">
        {["Hoje", "+1 dia", "+3 dias"].map((d, i) => (
          <div key={d} className="flex flex-1 items-center gap-1.5">
            <div className={`flex-1 rounded-lg border px-2 py-1.5 text-center text-[10px] ${i === 1 ? "border-[#16B763]/40 bg-[#16B763]/10 text-[#0f8f4c]" : "border-gray-100 bg-gray-50 text-gray-600"}`}>
              <Clock3 className="mx-auto mb-0.5 h-3 w-3" />
              {d}
            </div>
            {i < 2 && <span className="text-[10px] text-gray-300">→</span>}
          </div>
        ))}
      </div>
    ),
  },
  {
    step: "Quando o pagamento fica pendente",
    icon: CreditCard,
    title: "Cada evento dispara a mensagem certa",
    text: "Pix gerado, boleto, carrinho abandonado ou compra recusada: você escolhe o que mandar em cada um. Compra aprovada já vira ganho no CRM.",
    metric: { v: "R$ 38.940", l: "recuperados no mês" },
    ui: (
      <div className="flex flex-wrap items-center gap-1 text-[10px]">
        <span className="rounded-md bg-amber-50 px-2 py-1 font-medium text-amber-700">Pix gerado</span>
        <span className="text-gray-300">→</span>
        <span className="rounded-md bg-gray-50 px-2 py-1 text-gray-600">mensagem com o código</span>
        <span className="text-gray-300">→</span>
        <span className="rounded-md bg-[#16B763]/10 px-2 py-1 font-medium text-[#0f8f4c]">Pago</span>
      </div>
    ),
  },
];

const HowItWorks = () => (
  <section id="como-funciona" className="relative bg-gradient-to-b from-white to-gray-50/70">
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary sm:text-sm">Como funciona</span>
        <h2
          data-agent-type
          className="mt-5 text-3xl font-semibold leading-[1.1] tracking-tight text-gray-900 sm:text-4xl md:text-5xl"
        >
          Quatro momentos em que a followop trabalha por você
        </h2>
        <p className="mt-4 text-base font-light leading-relaxed text-gray-500 sm:text-lg">
          Do primeiro contato com quem ainda não te conhece até o pagamento. Em cada um deles tem uma parte da plataforma cuidando do lead.
        </p>
      </div>

      <div className="mt-12 grid gap-4 sm:gap-5 md:grid-cols-2">
        {moments.map((m, i) => (
          <article
            key={m.title}
            data-agent-build
            {...(i === 0
              ? {
                  "data-guide": "Esse é o lado da prospecção ativa. Além de responder quem chega, a followop vai atrás de lead novo.",
                  "data-guide-mode": "point",
                }
              : i === 3
                ? {
                    "data-guide": "Repara nesse aqui. Pix gerado e não pago costuma ser a venda mais perto de acontecer.",
                    "data-guide-mode": "point",
                  }
                : {})}
            className="flex flex-col rounded-3xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6"
          >
            <div className="flex items-center gap-2 text-xs font-medium text-gray-500">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F0FBF4]">
                <m.icon className="h-3.5 w-3.5 text-[#16B763]" />
              </span>
              {m.step}
            </div>
            <h3 className="mt-4 text-lg font-semibold text-gray-900 sm:text-xl">{m.title}</h3>
            <p className="mt-2 text-sm font-light leading-relaxed text-gray-500">{m.text}</p>
            <div className="mt-5 rounded-2xl border border-gray-100 bg-gray-50/50 p-3">{m.ui}</div>
            <div data-agent-fill className="mt-4 flex items-baseline gap-2 border-t border-gray-100 pt-4">
              <span data-fill className="text-2xl font-semibold text-[#16B763]">
                {m.metric.v}
              </span>
              <span className="text-xs text-gray-500">{m.metric.l}</span>
            </div>
          </article>
        ))}
      </div>
      <p className="mt-4 text-center text-xs text-gray-400">Métricas de uma conta de exemplo.</p>

      <div className="mt-10 flex justify-center">
        <Button asChild variant="apple" size="lg" className="h-auto px-8 py-4 text-base font-medium">
          <a
            href={REGISTER_URL}
            target="_blank"
            rel="noopener noreferrer"
            data-agent-paint
            data-agent-cta
            data-agent-say="Dá pra ver isso funcionando na sua conta, 15 dias sem pagar"
            data-track="como_funciona_teste_gratis"
          >
            Testar 15 dias grátis
            <span className="ml-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#2D2D4A] p-1 text-white">
              <ArrowRight size={12} />
            </span>
          </a>
        </Button>
      </div>
    </div>
  </section>
);

export default HowItWorks;
