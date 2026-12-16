import { Check, Minus } from "lucide-react";

const rows = [
  { label: "Prospecção", manual: "Mandar mensagem uma por uma no celular", followop: "Campanha pra lista inteira, com intervalo entre os envios" },
  { label: "Primeira resposta", manual: "Quando alguém vê a mensagem", followop: "Na hora, inclusive de madrugada" },
  { label: "Follow-up", manual: "Depende de alguém lembrar", followop: "Sequência que para quando o lead responde" },
  { label: "Pix e carrinho", manual: "Fica pra depois", followop: "Mensagem certa pra cada evento do gateway" },
  { label: "Funil", manual: "Planilha e memória", followop: "CRM com quadros e bowtie" },
  { label: "Lives e eventos", manual: "Aviso manual no grupo", followop: "Lembrete no privado pra cada pessoa" },
  { label: "Reuniões", manual: "Anotação solta", followop: "Resumo e análise por IA no card do lead" },
];

const Comparison = () => (
  <section id="comparativo" className="relative bg-white">
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary sm:text-sm">Antes e depois</span>
        <h2 data-agent-type className="mt-5 text-3xl font-semibold leading-[1.1] tracking-tight text-gray-900 sm:text-4xl md:text-5xl">
          O que muda no seu dia a dia
        </h2>
        <p
          data-guide="Quase todo mundo começa pela coluna da esquerda. A ideia aqui é te levar pra da direita sem complicação."
          className="mt-4 text-base font-light leading-relaxed text-gray-500 sm:text-lg"
        >
          O mesmo WhatsApp, as mesmas pessoas do time. Muda o que fica no automático e o que você passa a enxergar.
        </p>
      </div>

      {/* celular: cartões */}
      <div className="mt-10 space-y-2.5 sm:hidden">
        {rows.map((r) => (
          <div key={r.label} data-agent-build className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
            <p className="text-sm font-semibold text-gray-900">{r.label}</p>
            <p className="mt-2 flex items-start gap-2 text-xs text-gray-500">
              <Minus className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gray-300" /> {r.manual}
            </p>
            <p className="mt-1.5 flex items-start gap-2 text-xs font-medium text-[#0f8f4c]">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {r.followop}
            </p>
          </div>
        ))}
      </div>

      {/* desktop: tabela */}
      <div data-agent-build className="mt-12 hidden overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-lg sm:block">
        <table className="w-full text-left text-sm sm:text-base">
          <thead>
            <tr className="bg-gray-50">
              <th className="w-1/4 p-4 font-normal text-gray-500" />
              <th className="w-[37.5%] p-4 font-medium text-gray-500">Do jeito manual</th>
              <th className="w-[37.5%] bg-[#16B763]/5 p-4 font-semibold text-[#0f8f4c]">Com a followop</th>
            </tr>
          </thead>
          <tbody data-agent-checks>
            {rows.map((r) => (
              <tr key={r.label}>
                <td className="border-t border-gray-100 p-4 font-medium text-gray-900">{r.label}</td>
                <td className="border-t border-gray-100 p-4 font-light text-gray-500">{r.manual}</td>
                <td className="border-t border-gray-100 bg-[#16B763]/5 p-4 text-gray-800">
                  <span className="flex items-start gap-2">
                    <Check data-check className="mt-1 h-4 w-4 shrink-0 text-[#16B763]" /> {r.followop}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </section>
);

export default Comparison;
