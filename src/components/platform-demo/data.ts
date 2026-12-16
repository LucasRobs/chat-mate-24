/**
 * Operação fictícia usada na demonstração: "Inglês Lumi", escola de inglês online
 * que vende turmas pela Hotmart, faz aula ao vivo toda quarta e atende pelo WhatsApp.
 * Nomes, números e valores são inventados.
 */

export const ACCOUNT = { initials: "IL", rank: "Ouro", rankPct: 26 };

export const INSTANCES = [
  {
    id: "comercial",
    name: "Lumi · Comercial",
    profile: "Inglês Lumi",
    number: "+55 11 98734-2210",
    assistant: "Sofia · Atendimento Lumi",
    kind: "API oficial",
    color: "#6366f1",
    online: true,
  },
  {
    id: "suporte",
    name: "Lumi · Suporte aos alunos",
    profile: "Lumi Suporte",
    number: "+55 11 97412-5588",
    assistant: "Nico · Suporte ao aluno",
    kind: "WhatsApp Lite",
    color: "#f59e0b",
    online: true,
  },
  {
    id: "eventos",
    name: "Lumi · Lives",
    profile: "Lumi Ao Vivo",
    number: "+55 11 96650-1903",
    assistant: "Sofia · Atendimento Lumi",
    kind: "WhatsApp Lite",
    color: "#10b981",
    online: true,
  },
];

export const CONVERSATIONS = [
  { name: "Marina Costa", tags: ["Turma março", "Quente"], last: "Acabei de pagar! Muito obrigada", time: "09:42", unread: 0, inst: "#6366f1", active: true },
  { name: "Rafael Lima", tags: ["Lead novo"], last: "Tem parcelamento em 12x?", time: "09:38", unread: 2, inst: "#6366f1" },
  { name: "Pedro Alves", tags: ["Live quarta"], last: "Que horas começa a aula?", time: "09:31", unread: 1, inst: "#10b981" },
  { name: "Júlia Martins", tags: ["Aluna"], last: "Obrigada, teacher!", time: "09:21", unread: 0, inst: "#f59e0b" },
  { name: "Ana Beatriz Souza", tags: ["Pix pendente"], last: "Vou pagar no almoço", time: "08:57", unread: 0, inst: "#6366f1" },
  { name: "Camila Rocha", tags: ["Quente", "Turma março"], last: "Pode me mandar o link?", time: "Ontem", unread: 3, inst: "#6366f1" },
  { name: "Lucas Ferreira", tags: ["Carrinho"], last: "Consegui finalizar", time: "Ontem", unread: 0, inst: "#6366f1" },
  { name: "Diego Santos", tags: ["Formulário"], last: "Oi, vim pelo site", time: "Ontem", unread: 0, inst: "#6366f1" },
  { name: "Fernanda Lopes", tags: ["Aluna"], last: "Recebi o certificado", time: "Seg", unread: 0, inst: "#f59e0b" },
];

export type Msg =
  | { from: "lead" | "instance"; text: string; time: string; ai?: boolean }
  | { from: "event"; title: string; text: string; time: string };

export const CHAT: Msg[] = [
  { from: "lead", text: "Oi! Vi o anúncio do curso. Ainda tem vaga pra turma de março?", time: "09:12" },
  {
    from: "instance",
    ai: true,
    text: "Oi, Marina! Tem sim. A turma de março começa dia 10, com aula ao vivo toda quarta às 20h, e tudo fica gravado. Quer que eu te mande o link com o valor à vista e no parcelado?",
    time: "09:12",
  },
  { from: "lead", text: "Quero sim. Dá pra parcelar?", time: "09:14" },
  {
    from: "instance",
    ai: true,
    text: "Dá sim, em até 12x de R$ 49,70 no cartão. O link é este: lumi.com.br/turma-marco",
    time: "09:14",
  },
  { from: "event", title: "Compra aprovada", text: "Hotmart · Curso Inglês Lumi · R$ 497,00", time: "09:40" },
  {
    from: "instance",
    ai: true,
    text: "Bem-vinda à turma, Marina! Seu acesso já chegou no e-mail. Qualquer dúvida, é só me chamar por aqui.",
    time: "09:41",
  },
  { from: "lead", text: "Acabei de pagar! Muito obrigada", time: "09:42" },
];

export const STAGES = [
  {
    id: "contato",
    title: "Contato Inicial",
    color: "#8b5cf6",
    count: 42,
    leads: [
      { name: "Carla Mendes", phone: "+55 21 99102-3344", assignee: "Sofia (IA)", value: "R$ 497,00", priority: "Média", due: "em 2h" },
      { name: "João Pereira", phone: "+55 31 98877-1020", assignee: "Sofia (IA)", value: "R$ 497,00", priority: "Baixa", due: "amanhã" },
      { name: "Diego Santos", phone: "+55 11 94455-6677", assignee: "Bruna", value: "R$ 997,00", priority: "Alta", due: "em 30 min" },
    ],
  },
  {
    id: "negociacao",
    title: "Negociação",
    color: "#f97316",
    count: 17,
    leads: [
      { name: "Camila Rocha", phone: "+55 11 97001-2234", assignee: "Bruna", value: "R$ 997,00", priority: "Alta", due: "em 1h" },
      { name: "Rafael Lima", phone: "+55 41 99232-8811", assignee: "Sofia (IA)", value: "R$ 497,00", priority: "Média", due: "hoje" },
    ],
  },
  {
    id: "oferta",
    title: "Oferta Feita",
    color: "#3b82f6",
    count: 9,
    leads: [
      { name: "Ana Beatriz Souza", phone: "+55 85 98810-4521", assignee: "Bruna", value: "R$ 497,00", priority: "Alta", due: "pix pendente" },
      { name: "Thiago Moura", phone: "+55 51 99654-7788", assignee: "Rodrigo", value: "R$ 1.497,00", priority: "Média", due: "amanhã" },
    ],
  },
  {
    id: "pix",
    title: "Pagamento",
    color: "#10b981",
    count: 31,
    leads: [{ name: "Marina Costa", phone: "+55 11 98321-4470", assignee: "Sofia (IA)", value: "R$ 497,00", priority: "Baixa", due: "ganho" }],
  },
];

export const FLOWS = [
  {
    name: "Carrinho abandonado · Turma março",
    official: true,
    instance: "Lumi · Comercial",
    steps: [
      { delay: "10 min", text: "carrinho_turma_marco" },
      { delay: "1 dia", text: "depoimento_aluna_video" },
      { delay: "2 dias", text: "bonus_aula_conversacao" },
      { delay: "3 dias", text: "ultimas_vagas_marco" },
    ],
  },
  {
    name: "Boas-vindas do formulário",
    official: false,
    steps: [
      { delay: "imediato", text: "Oi, {nome}! Vi que você se cadastrou pra aula grátis. Quer que eu já te mande o link?" },
      { delay: "2 horas", text: "Separei um vídeo de 2 minutos mostrando como é a aula por dentro." },
      { delay: "1 dia", text: "{nome}, ainda dá tempo de garantir a vaga com bônus. Posso reservar a sua?" },
    ],
  },
  {
    name: "Pix gerado e não pago",
    official: false,
    steps: [
      { delay: "15 min", text: "Seu pix ficou gerado aqui. Quer que eu reenvie o código?" },
      { delay: "6 horas", text: "Ainda dá pra pagar com esse pix até meia-noite, viu?" },
    ],
  },
];

export const CAMPAIGNS = [
  { name: "Reativação · alunos 2025", status: "sending", total: 1200, sent: 864, next: "23s" },
  { name: "Convite live de quarta", status: "completed", total: 2380, sent: 2380 },
  { name: "Lembrete turma março", status: "completed", total: 940, sent: 940 },
  { name: "Pesquisa de satisfação", status: "paused", total: 610, sent: 214 },
];

export const TEMPLATES = [
  {
    name: "carrinho_turma_marco",
    status: "Aprovado",
    body: "Oi, {{1}}! Vi que você começou a inscrição na turma de março e não terminou. Ficou alguma dúvida? Posso te ajudar por aqui.",
    sent: 3184,
    delivered: 3141,
    read: 2587,
    failed: 43,
    buttons: [
      { label: "Quero terminar a inscrição", clicks: 742 },
      { label: "Tenho uma dúvida", clicks: 318 },
    ],
  },
  {
    name: "lembrete_live_quarta",
    status: "Aprovado",
    body: "{{1}}, a aula ao vivo de hoje começa às 20h. Já deixa o link salvo pra entrar na hora certa.",
    sent: 2380,
    delivered: 2361,
    read: 1990,
    failed: 19,
    buttons: [{ label: "Entrar na aula", clicks: 1104 }],
  },
];

export const AGENTS = [
  {
    name: "Sofia · Atendimento Lumi",
    excerpt:
      "Você é a Sofia, da escola Inglês Lumi. Responda com simpatia, tire dúvidas sobre turmas, horários e valores, e envie o link da Hotmart quando a pessoa pedir. Se ela quiser falar com alguém, avise a Bruna.",
    instances: ["Lumi · Comercial", "Lumi · Lives"],
    color: "#6366f1",
  },
  {
    name: "Nico · Suporte ao aluno",
    excerpt:
      "Você ajuda alunos já matriculados: acesso à plataforma, certificado, reposição de aula. Para pedidos de reembolso, chame alguém do time.",
    instances: ["Lumi · Suporte aos alunos"],
    color: "#f59e0b",
  },
];

export const FORMS = [
  { name: "Aula grátis de conversação", url: "lumi.com.br/aula-gratis", flow: "Boas-vindas do formulário", color: "#00af6b", leads: 1286 },
  { name: "Lista de espera · turma abril", url: "lumi.com.br/lista-abril", flow: "Carrinho abandonado · Turma março", color: "#6366f1", leads: 412 },
];

export const GROUPS = [
  {
    name: "Inglês Lumi · Aula ao vivo de quarta",
    sub: "1.284 participantes · entrou hoje: 37",
    instance: "Lumi · Lives",
    events: ["Quarta 20h · lembrete 1 dia antes", "Quarta 20h · 2h antes", "Quarta 20h · ao vivo agora"],
  },
  {
    name: "Alunos turma fevereiro",
    sub: "212 participantes",
    instance: "Lumi · Suporte aos alunos",
    events: ["Plantão de dúvidas · sexta 18h"],
  },
];

export const TRIGGERS = [
  { name: "Quero a vaga", sub: "Lumi · Comercial", keywords: ["QUERO", "vaga", "inscrição"], actions: ["Mover para Negociação", "Avisar a Bruna"], active: true },
  { name: "Sair da lista", sub: "Todas as instâncias", keywords: ["SAIR", "parar"], actions: ["Bloquear número", "Confirmar saída"], active: true },
  { name: "Link da aula", sub: "Lumi · Lives", keywords: ["link", "aula"], actions: ["Enviar link da live"], active: true },
];

/** mensagens por dia (30 dias), atendimentos e o mês de comparação */
export const ACTIVITY = {
  messages: [412, 438, 455, 401, 389, 470, 512, 498, 466, 520, 541, 503, 488, 560, 574, 532, 515, 590, 612, 584, 560, 603, 628, 611, 596, 640, 655, 630, 618, 672],
  attendances: [58, 61, 63, 55, 52, 66, 72, 70, 64, 73, 76, 70, 68, 78, 80, 74, 72, 82, 85, 81, 78, 84, 88, 85, 83, 89, 91, 88, 86, 94],
  comparison: [340, 352, 368, 330, 322, 390, 410, 402, 380, 420, 431, 400, 395, 445, 452, 430, 418, 470, 480, 462, 450, 482, 495, 488, 470, 505, 512, 498, 490, 520],
};
