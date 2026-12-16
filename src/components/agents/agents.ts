/** A equipe de cursores que acompanha o visitante pelo site. */
export interface AgentDef {
  id: string;
  name: string;
  role: string;
  color: string;
  /** posição de descanso (fração da tela) */
  home: { x: number; y: number };
}

export const AGENTS: AgentDef[] = [
  { id: "lia", name: "Lia", role: "guia de leitura", color: "#F59E0B", home: { x: 0.07, y: 0.38 } },
  { id: "nina", name: "Nina", role: "redatora", color: "#8B5CF6", home: { x: 0.9, y: 0.2 } },
  { id: "teo", name: "Téo", role: "designer", color: "#3B82F6", home: { x: 0.92, y: 0.66 } },
  { id: "caio", name: "Caio", role: "closer", color: "#16B763", home: { x: 0.1, y: 0.76 } },
  { id: "max", name: "Max", role: "analista", color: "#EC4899", home: { x: 0.5, y: 0.88 } },
];
