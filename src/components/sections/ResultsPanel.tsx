import { Button } from "@/components/ui/button";
import { ArrowRight, TrendingUp } from "lucide-react";
import { REGISTER_URL } from "./Hero";

/* Painel com dados de uma conta de exemplo. */

const kpis = [
  { l: "Vendas no mês", v: "R$ 126.400", d: "+18% sobre novembro" },
  { l: "Recuperado por follow-up e eventos", v: "R$ 38.940", d: "31% das vendas do mês", metric: true },
  { l: "Leads atendidos", v: "3.412", d: "92% pela IA" },
  { l: "Primeira resposta, média", v: "6 s", d: "de dia e de madrugada" },
];

const bars = [38, 52, 44, 61, 58, 73, 49, 66, 80, 71, 86, 77, 92, 100];

const bowtie = [
  { f: "Atração", n: "2.840" },
  { f: "Educação", n: "1.920" },
  { f: "Seleção", n: "860" },
  { f: "Venda", n: "214", main: true },
  { f: "Implantação", n: "198" },
  { f: "Adoção", n: "171" },
  { f: "Expansão", n: "46" },
];
const bowtieW = [100, 78, 56, 34, 46, 62, 78];

const templates = [
  { l: "Enviados", v: "12.480" },
  { l: "Entregues", v: "98,6%" },
  { l: "Lidos", v: "81,2%" },
  { l: "Cliques no botão", v: "23,4%" },
];

const ResultsPanel = () => (
  <section id="painel" className="relative bg-gradient-to-b from-gray-50/70 to-white">
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary sm:text-sm">Resultados</span>
        <h2 data-agent-type className="mt-5 text-3xl font-semibold leading-[1.1] tracking-tight text-gray-900 sm:text-4xl md:text-5xl">
          Você enxerga a operação inteira num painel
        </h2>
        <p className="mt-4 text-base font-light leading-relaxed text-gray-500 sm:text-lg">
          Quanto entrou, quanto voltou pelo follow-up, como anda o funil e como estão os seus templates. Tudo se atualiza
          sozinho conforme os leads andam.
        </p>
      </div>

      <div
        data-agent-build
        data-guide-mode="point"
        data-guide="Esses números são de uma conta de exemplo, só pra você ver como o painel organiza tudo."
        className="mt-12 overflow-hidden rounded-3xl border border-gray-200/70 bg-white shadow-xl shadow-gray-200/50"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            <img src="/lovable-uploads/followop.png" alt="" className="h-5 w-5 rounded-full object-contain" />
            <span className="text-sm font-semibold text-gray-800">Visão geral</span>
            <span className="text-sm text-gray-400">· Dezembro</span>
          </div>
          <span className="rounded-full border border-amber-100 bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-700">
            Conta de exemplo
          </span>
        </div>

        <div className="space-y-3 p-3 sm:space-y-4 sm:p-6">
          <div data-agent-fill className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
            {kpis.map((k) => (
              <div key={k.l} className="rounded-2xl border border-gray-100 bg-white p-3 sm:p-4">
                <p className="text-[11px] leading-tight text-gray-500 sm:text-xs">{k.l}</p>
                <p className="mt-2 text-xl font-semibold leading-none text-gray-900 sm:text-2xl">
                  <span
                    data-fill
                    {...(k.metric
                      ? { "data-agent-metric": true, "data-agent-say": "Esse é o número que eu mais gosto de mostrar" }
                      : {})}
                  >
                    {k.v}
                  </span>
                </p>
                <p className="mt-2 flex items-center gap-1 text-[11px] text-[#0f8f4c]">
                  <TrendingUp className="h-3 w-3" /> {k.d}
                </p>
              </div>
            ))}
          </div>

          <div className="grid gap-3 sm:gap-4 lg:grid-cols-5">
            <div className="rounded-2xl border border-gray-100 p-4 lg:col-span-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-800">Vendas por dia</p>
                <p className="text-[11px] text-gray-400">últimos 14 dias</p>
              </div>
              <div data-agent-bars className="mt-4 flex h-36 items-end gap-1.5 sm:h-44 sm:gap-2">
                {bars.map((h, i) => (
                  <div
                    key={i}
                    className={`flex-1 rounded-t-md ${i === bars.length - 1 ? "bg-[#16B763]" : "bg-[#16B763]/30"}`}
                    style={{ height: `${h}%`, transitionDelay: `${i * 45}ms` }}
                  />
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-gray-100 p-4 lg:col-span-2">
              <p className="text-sm font-medium text-gray-800">Bowtie da conta</p>
              <p className="text-[11px] text-gray-400">da atração até a expansão</p>
              <div data-agent-fill className="mt-3 space-y-1.5">
                {bowtie.map((b, i) => (
                  <div key={b.f} className="flex items-center gap-2">
                    <span className="w-20 shrink-0 text-[11px] text-gray-500">{b.f}</span>
                    <div className="h-3.5 flex-1">
                      <div
                        className={`mx-auto h-full rounded ${b.main ? "bg-[#16B763]" : i < 3 ? "bg-[#16B763]/25" : "bg-[#3B82F6]/25"}`}
                        style={{ width: `${bowtieW[i]}%` }}
                      />
                    </div>
                    <span data-fill className={`w-11 shrink-0 text-right text-xs ${b.main ? "font-semibold text-gray-900" : "text-gray-700"}`}>
                      {b.n}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-100 p-4">
            <p className="text-sm font-medium text-gray-800">Templates da API oficial, no mês</p>
            <div data-agent-fill className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {templates.map((t) => (
                <div key={t.l} className="rounded-xl bg-gray-50 px-3 py-2.5">
                  <p className="text-[11px] text-gray-500">{t.l}</p>
                  <p data-fill className="mt-1 text-lg font-semibold text-gray-900">
                    {t.v}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-10 flex justify-center">
        <Button asChild variant="apple" size="lg" className="h-auto px-8 py-4 text-base font-medium">
          <a
            href={REGISTER_URL}
            target="_blank"
            rel="noopener noreferrer"
            data-agent-paint
            data-agent-cta
            data-agent-say="Esse painel pode ser o da sua empresa"
            data-track="painel_teste_gratis"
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

export default ResultsPanel;
