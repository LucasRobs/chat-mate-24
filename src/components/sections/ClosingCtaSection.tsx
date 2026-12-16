import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { REGISTER_URL } from "./Hero";

const WHATSAPP_URL =
  "https://api.whatsapp.com/send?phone=+5585994314736&text=Ol%C3%A1%2C%20quero%20conhecer%20a%20followop";

const ClosingCtaSection = () => (
  <section id="comecar" className="relative w-full bg-white">
    <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
      <h2
        data-agent-type
        data-guide="Foi bom te mostrar tudo isso. Se fizer sentido pra você, o botão verde tá logo aqui embaixo, e a equipe toda fica por perto."
        className="text-3xl font-semibold leading-[1.1] tracking-tight text-gray-900 sm:text-4xl md:text-5xl"
      >
        Bora colocar a followop <br className="hidden sm:block" />
        <span className="text-[#16B763]">no seu WhatsApp?</span>
      </h2>
      <p className="mx-auto mt-5 max-w-xl text-base font-light text-gray-500 sm:text-lg">
        São 15 dias pra testar com os seus leads de verdade. Sem fidelidade, e a cobrança só começa depois do teste.
      </p>

      <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
        <Button asChild variant="apple" size="lg" className="h-auto w-full px-9 py-4 text-base font-medium sm:w-auto">
          <a
            href={REGISTER_URL}
            target="_blank"
            rel="noopener noreferrer"
            data-agent-paint
            data-agent-cta
            data-agent-say="Tá tudo pronto. É só clicar"
            data-track="final_teste_gratis"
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
          <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" data-track="final_whatsapp">
            Falar com a equipe no WhatsApp
          </a>
        </Button>
      </div>
    </div>
  </section>
);

export default ClosingCtaSection;
