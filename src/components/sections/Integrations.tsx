import { Webhook } from "lucide-react";

const logos = [
  { name: "Meta", src: "/lovable-uploads/Meta_Logo.png", h: "h-6 sm:h-7" },
  { name: "Hotmart", src: "/lovable-uploads/d2eb300a-216a-4188-86fe-e79f877db05c.png", h: "h-8 sm:h-10" },
  { name: "Kiwify", src: "/lovable-uploads/71fbeaff-0928-4752-9ae7-7f042a270e23.png", h: "h-7 sm:h-9" },
  { name: "Eduzz", src: "/lovable-uploads/74050f6a-3a71-4162-b5e1-547d7624bf8c.png", h: "h-7 sm:h-9" },
];

const Integrations = () => (
  <section id="integracoes" className="relative bg-white !py-14 sm:!py-20">
    <div className="mx-auto max-w-5xl px-4 text-center sm:px-6">
      <p
        data-guide="Se você vende pela Hotmart, Kiwify, Eduzz ou Stripe, a conexão é colar um link de webhook na plataforma."
        className="text-sm font-medium text-gray-500 sm:text-base"
      >
        Conecta com o que você já usa pra vender
      </p>
      <div className="mt-7 grid grid-cols-2 items-center gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
        {logos.map((l) => (
          <div
            key={l.name}
            data-agent-build
            className="flex h-16 items-center justify-center rounded-2xl border border-gray-100 bg-white px-4 shadow-sm sm:h-20"
          >
            <img src={l.src} alt={l.name} className={`${l.h} w-auto max-w-full object-contain`} loading="lazy" />
          </div>
        ))}
        <div
          data-agent-build
          className="flex h-16 items-center justify-center rounded-2xl border border-gray-100 bg-white px-4 shadow-sm sm:h-20"
        >
          <span className="text-xl font-semibold tracking-tight text-gray-700 sm:text-2xl">Stripe</span>
        </div>
        <div
          data-agent-build
          className="flex h-16 items-center justify-center gap-2 rounded-2xl border border-dashed border-gray-200 bg-gray-50/60 px-3 sm:h-20"
        >
          <Webhook className="h-4 w-4 shrink-0 text-gray-500" />
          <span className="text-left text-[11px] font-medium leading-tight text-gray-600 sm:text-xs">
            e qualquer sistema que mande webhook
          </span>
        </div>
      </div>
    </div>
  </section>
);

export default Integrations;
