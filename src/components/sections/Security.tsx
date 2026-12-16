import { CheckCircle2, QrCode } from "lucide-react";

const points = [
  "Conexão estável e autorizada, dentro das regras do WhatsApp",
  "Templates aprovados pela própria Meta, com métricas de entrega e leitura",
  "Vários números na mesma conta, cada um com o seu webhook e o seu treinamento",
];

const Security = () => (
  <section id="seguranca" className="relative bg-white !py-16 sm:!py-24">
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
      <div
        data-agent-build
        className="grid items-center gap-10 overflow-hidden rounded-[2.5rem] border border-gray-100 bg-white/80 p-7 shadow-sm sm:p-12 md:grid-cols-2"
      >
        <div>
          <div className="flex items-center gap-3">
            <img src="/lovable-uploads/c5206104-ee78-44ed-b432-e4d2a4bb0863.png" alt="Meta" className="h-6 w-auto" />
            <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">Parceira oficial da Meta</span>
          </div>
          <h2 data-agent-type className="mt-4 text-2xl font-semibold leading-snug tracking-tight text-gray-900 sm:text-3xl">
            Na API oficial do WhatsApp Business, do jeito certo
          </h2>
          <p
            data-guide="Essa é a parte de segurança. A API oficial é o caminho que a própria Meta oferece pra empresa conversar com cliente."
            className="mt-3 text-sm font-light leading-relaxed text-gray-600 sm:text-base"
          >
            A followop é parceira da Meta e trabalha com a API oficial. Seu número conversa pelo canal que a própria Meta
            oferece pra empresas.
          </p>
          <ul data-agent-checks className="mt-5 space-y-3 text-sm text-gray-700">
            {points.map((p) => (
              <li key={p} className="flex items-start gap-2">
                <CheckCircle2 data-check className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
                <span>{p}</span>
              </li>
            ))}
          </ul>
          <p className="mt-5 flex items-start gap-2 text-xs text-gray-500">
            <QrCode className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            Se preferir começar mais simples, também dá pra conectar pelo QR Code, na API não oficial.
          </p>
        </div>
        <div className="hidden items-center justify-center md:flex">
          <img
            src="/lovable-uploads/c5206104-ee78-44ed-b432-e4d2a4bb0863.png"
            alt=""
            className="w-full max-w-xs object-contain"
            loading="lazy"
          />
        </div>
      </div>
    </div>
  </section>
);

export default Security;
