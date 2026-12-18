/**
 * A equipe que monta a página na frente do visitante: três cursores que trabalham juntos e conversam.
 *
 * Lia é a guia: passeia pelos textos e deixa comentários (estilo Google Docs) pra quem está lendo.
 * Téo desenha: blocos, gráficos, botões. Nina escreve: títulos, números, listas.
 * Sem obra pra fazer, os dois rodeiam a CTA que estiver na tela; sem CTA na tela, estacionam no canto.
 */
export type TaskKind = "type" | "build" | "fill" | "bars" | "paint" | "metric" | "checks";

export interface AgentDef {
  id: string;
  name: string;
  role: string;
  color: string;
  /** tarefas que são dele, em ordem de preferência */
  kinds: TaskKind[];
  /** frases curtas que ele solta quando pega um trabalho novo */
  quips: string[];
}

export const GUIDE: AgentDef = {
  id: "lia",
  name: "Lia",
  role: "guia da followop",
  color: "#F59E0B",
  kinds: [],
  quips: [],
};

export const BUILDERS: AgentDef[] = [
  {
    id: "teo",
    name: "Téo",
    role: "desenha",
    color: "#3B82F6",
    kinds: ["build", "bars", "paint", "metric"],
    quips: ["Desenhando esse aqui", "Esse bloco vai pra cá", "Encaixou"],
  },
  {
    id: "nina",
    name: "Nina",
    role: "escreve",
    color: "#8B5CF6",
    kinds: ["type", "fill", "checks"],
    quips: ["Deixa que eu escrevo", "Título saindo", "Conferindo os números"],
  },
];

/** o que um ajuda o outro a fazer quando não tem trabalho próprio (texto é só da Nina) */
export const HELP_KINDS: TaskKind[] = ["build", "fill", "checks", "bars"];

/** conversas da equipe: cada par é fala e resposta */
export const TALK = {
  start: [
    ["Começando pelo topo", "A headline é minha"],
    ["Bora, Nina. Eu desenho, você escreve", "Fechado"],
  ],
  handoff: [
    ["Nina, o bloco tá desenhado. O texto é seu", "Deixa comigo"],
    ["Pronto, Nina, pode escrever", "Já vou"],
    ["Caixa no lugar, Nina", "Escrevendo"],
  ],
  titleDone: [
    ["Título no ar, Téo", "Valeu, tô fechando os blocos"],
    ["Escrevi o título, Téo", "Boa, os cards vêm agora"],
  ],
  ctaReply: ["Isso aí", "Tá prontinho", "Agora é com você"],
  idle: [
    ["Tudo montado por aqui", "Agora é com a Lia"],
    ["Ficou bonito esse pedaço", "Ficou. A Lia explica o resto"],
  ],
  advance: [
    ["Bora pra próxima, gente", "Já tô lá"],
    ["Próxima parte, Téo", "Desenhando"],
    ["Nina, vamos descer", "Vamos"],
  ],
} as const;
