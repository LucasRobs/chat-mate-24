import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const faqs = [
  {
    q: "Preciso trocar meu número de WhatsApp?",
    a: "Não. Você conecta o número que já usa: pelo QR Code ou código de pareamento na API não oficial, ou pelo cadastro da Meta na API oficial. Dá pra ter mais de um número na mesma conta, conforme o plano.",
  },
  {
    q: "Qual a diferença entre a API oficial e a não oficial?",
    a: "Na não oficial o número entra pelo QR Code e manda texto livre. Na oficial, da Meta, o número entra pelo cadastro da Meta e inicia conversas com templates aprovados, com métricas de entrega, leitura e clique. Você pode ter os dois tipos na mesma conta.",
  },
  {
    q: "Dá pra fazer prospecção ativa pela followop?",
    a: "Dá. Você monta uma campanha de envio em massa pra uma lista de contatos, com variações de texto e um intervalo entre um envio e outro. Na API oficial, a campanha usa um template aprovado pela Meta. Quem responde cai no Inbox, a IA já atende e o lead entra no CRM.",
  },
  {
    q: "A IA responde sozinha? E se eu quiser assumir a conversa?",
    a: "Ela responde seguindo o treinamento que você escreve: quem é a empresa, o que vende, como falar e quando passar pra uma pessoa. No Inbox tem um cadeado que pausa a IA pra um lead específico quando alguém do time assume.",
  },
  {
    q: "Funciona com Hotmart, Kiwify, Eduzz e Stripe?",
    a: "Funciona. Cada número tem um webhook pra colar no gateway. Pra cada evento (compra aprovada, carrinho abandonado, pix ou boleto gerado, compra recusada) você escolhe a mensagem e o que acontece com as sequências do lead. Outros sistemas que mandam webhook também conectam.",
  },
  {
    q: "Como funciona o teste de 15 dias?",
    a: "Você cria a conta, escolhe o plano e cadastra o cartão no checkout. A cobrança só começa depois dos 15 dias, e não tem fidelidade: dá pra cancelar quando quiser.",
  },
  {
    q: "Os templates da API oficial têm custo?",
    a: "Os templates da API oficial são cobrados pela própria Meta, separado da mensalidade da followop. Na API não oficial esse custo não existe.",
  },
  {
    q: "Dá pra operar a followop com um agente de IA?",
    a: "Dá. A followop tem servidor MCP com mais de 100 ferramentas. O Claude, o Cursor, o n8n ou um agente seu entram na conta e montam o funil do começo ao fim, e tudo fica registrado no histórico de atividade.",
  },
];

const Faq = () => (
  <section id="faq" className="relative bg-white">
    <div className="mx-auto max-w-3xl px-4 sm:px-6">
      <div className="text-center">
        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary sm:text-sm">Dúvidas</span>
        <h2
          data-agent-type
          data-guide="Separei aqui as dúvidas que mais chegam pra gente. Pode abrir à vontade."
          className="mt-5 text-3xl font-semibold leading-[1.1] tracking-tight text-gray-900 sm:text-4xl"
        >
          Perguntas que sempre aparecem
        </h2>
      </div>
      <Accordion type="single" collapsible className="mt-10">
        {faqs.map((f, i) => (
          <AccordionItem key={f.q} value={`q${i}`} data-agent-build className="border-gray-100">
            <AccordionTrigger className="py-5 text-left text-base font-medium text-gray-900 hover:no-underline">
              {f.q}
            </AccordionTrigger>
            <AccordionContent className="text-[15px] font-light leading-relaxed text-gray-600">{f.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  </section>
);

export default Faq;
