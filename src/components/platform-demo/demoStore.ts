/**
 * Estado da demonstração da plataforma, compartilhado entre o componente (React)
 * e a Lia (o diretor dos agentes, fora do React).
 */
export type ScreenId =
  | "overview"
  | "whatsapps"
  | "agents"
  | "inbox"
  | "mass-send"
  | "flows"
  | "templates"
  | "forms"
  | "groups"
  | "triggers"
  | "files"
  | "clients";

/** ordem em que a Lia apresenta a plataforma */
export const TOUR: ScreenId[] = [
  "overview",
  "inbox",
  "clients",
  "flows",
  "mass-send",
  "templates",
  "agents",
  "whatsapps",
  "forms",
  "groups",
  "triggers",
];

type Listener = () => void;

class DemoStore {
  screen: ScreenId = "overview";
  /** a pessoa clicou em alguma coisa da demonstração: a Lia não troca mais de tela */
  userTookOver = false;
  /** telas que a Lia já comentou */
  annotated = new Set<ScreenId>();
  private listeners = new Set<Listener>();

  go(id: ScreenId, byUser = false) {
    if (byUser) this.userTookOver = true;
    if (this.screen === id) return;
    this.screen = id;
    this.listeners.forEach((l) => l());
  }

  takeOver() {
    this.userTookOver = true;
  }

  subscribe = (l: Listener) => {
    this.listeners.add(l);
    return () => {
      this.listeners.delete(l);
    };
  };

  getScreen = () => this.screen;
}

export const demo = new DemoStore();
