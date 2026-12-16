/**
 * A equipe que monta a página na frente do visitante.
 *
 * Lia é a guia: nunca estaciona, passeia pelos textos e deixa comentários (estilo Google Docs)
 * pra quem está lendo. Os outros cinco constroem cada seção. Sem obra pra fazer, rodeiam a CTA que estiver
 * na tela apontando pra ela; sem CTA na tela, estacionam no canto e esperam.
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
    id: "nina",
    name: "Nina",
    role: "redatora",
    color: "#8B5CF6",
    kinds: ["type"],
    quips: ["Deixa que eu escrevo esse", "Título saindo", "Essa frase é minha"],
  },
  {
    id: "teo",
    name: "Téo",
    role: "designer",
    color: "#3B82F6",
    kinds: ["build"],
    quips: ["Alinhando aqui", "Esse bloco vai pra cá", "Encaixou"],
  },
  {
    id: "max",
    name: "Max",
    role: "analista",
    color: "#EC4899",
    kinds: ["fill", "bars", "metric"],
    quips: ["Números conferidos", "Deixa que eu atualizo isso"],
  },
  {
    id: "caio",
    name: "Caio",
    role: "vendas",
    color: "#16B763",
    kinds: ["paint"],
    quips: ["Botão ligado", "Esse botão eu deixo pronto"],
  },
  {
    id: "bia",
    name: "Bia",
    role: "revisora",
    color: "#0EA5E9",
    kinds: ["checks"],
    quips: ["Conferindo item por item", "Tudo certo por aqui"],
  },
];

/** quem ajuda em quê quando não tem trabalho próprio */
export const HELP_KINDS: TaskKind[] = ["build"];
