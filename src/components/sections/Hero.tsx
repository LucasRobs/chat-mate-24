import { Button } from "@/components/ui/button";
import { ArrowRight, Bot, CreditCard, Repeat, ShieldCheck } from "lucide-react";
import HeroDemo from "./HeroDemo";

export const REGISTER_URL = "https://www.followop.com.br/register";

const MetaBadge = () => (
  <div className="mx-auto flex max-w-fit items-center gap-2 text-xs text-gray-700">
    <img
      src="/lovable-uploads/c5206104-ee78-44ed-b432-e4d2a4bb0863.png"
      alt="Meta"
      className="h-5 w-5 object-contain"
    />
    <span className="flex flex-wrap items-center gap-x-1 sm:text-sm">
      <span className="font-semibold text-[#0668E1]">Meta</span>
      <span>Business Partner</span>
      <span className="hidden text-gray-400 sm:inline">|</span>
      <span className="hidden text-gray-500 sm:inline">API oficial do WhatsApp Business</span>
    </span>
  </div>
);

const chips = [
  { icon: ShieldCheck, t: "API oficial da Meta" },
  { icon: Bot, t: "IA que responde a qualquer hora" },
  { icon: Repeat, t: "Follow-up que para quando o lead responde" },
  { icon: CreditCard, t: "Hotmart, Kiwify, Eduzz e Stripe" },
];

const Hero = () => (
  <section id="inicio" className="relative overflow-hidden bg-white pb-16 pt-28 sm:pb-24 sm:pt-32">
    <div className="absolute inset-0 bg-grid-pattern opacity-[0.03]" />

    <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
      <MetaBadge />

      <div className="mx-auto mt-7 flex max-w-3xl flex-col items-center text-center">
        <h1
          data-agent-type
          data-guide="Oi! Eu sou a Lia. Enquanto o pessoal monta a página, eu vou te mostrando a followop. Pode rolar no seu ritmo."
          className="text-[2.1rem] font-semibold leading-[1.08] tracking-tight text-gray-900 sm:text-5xl md:text-6xl"
        >
          Responda, acompanhe e venda pelo WhatsApp <span className="text-[#16B763]">num lugar só</span>
        </h1>

        <p className="mt-5 text-lg font-medium text-gray-700 sm:text-xl">
          CRM, follow-up automático e atendente de IA, rodando na API oficial da Meta.
        </p>

        <p
          data-guide="Resumindo: a ideia é que nenhum lead fique esperando resposta ou esquecido no meio do caminho."
          className="mt-4 max-w-2xl text-base font-light leading-relaxed text-gray-500 sm:text-lg"
        >
          O lead chama e a IA responde na hora, do jeito que você treinou. Se ele não fecha, o follow-up continua a
          conversa. Se o pix fica pendente, chega a mensagem certa. E você acompanha cada um no CRM.
        </p>

        <div className="mt-8 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
          <Button
            asChild
            variant="apple"
            size="lg"
            className="h-auto w-full px-8 py-4 text-base font-medium sm:w-auto"
          >
            <a
              href={REGISTER_URL}
              target="_blank"
              rel="noopener noreferrer"
              data-agent-paint
              data-agent-cta
              data-agent-say="Quando quiser, é só começar por aqui"
              data-track="hero_teste_gratis"
            >
              Testar 15 dias grátis
              <span className="ml-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#2D2D4A] p-1 text-white">
                <ArrowRight size={12} />
              </span>
            </a>
          </Button>
          <Button
            asChild
            variant="outline"
            size="lg"
            className="h-auto w-full rounded-full border-gray-300 px-8 py-4 text-base font-medium text-gray-900 hover:bg-gray-50 sm:w-auto"
          >
            <a href="#como-funciona" data-track="hero_ver_como_funciona">
              Ver como funciona
            </a>
          </Button>
        </div>
        <p className="mt-3 text-xs text-gray-500 sm:text-sm">
          Sem fidelidade. Você cadastra o cartão e a cobrança só começa depois do teste.
        </p>

        <div className="mt-9 grid w-full max-w-3xl grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
          {chips.map((c) => (
            <div
              key={c.t}
              data-agent-build
              className="flex flex-col items-center gap-2 rounded-xl border border-gray-100 bg-white/80 px-3 py-3 text-center shadow-sm"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F0FBF4]">
                <c.icon className="h-4 w-4 text-[#16B763]" />
              </span>
              <p className="text-[11px] font-medium leading-snug text-gray-800 sm:text-xs">{c.t}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto mt-12 w-full max-w-5xl sm:mt-16">
        <div
          data-agent-build
          data-guide-mode="point"
          data-guide="Essa é a plataforma por dentro. Pode clicar nas abas, fica à vontade."
        >
          <HeroDemo />
        </div>
        <p className="mt-3 text-center text-xs text-gray-400">Telas da plataforma com dados de exemplo.</p>
      </div>
    </div>
  </section>
);

export default Hero;
