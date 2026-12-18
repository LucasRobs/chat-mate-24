/**
 * Diretor da equipe de cursores.
 *
 * Marcações que os componentes usam (atributos no JSX):
 *   data-agent-type         título que a Nina digita
 *   data-agent-build        bloco que o Téo desenha na hora, do canto ao canto (a Nina ajuda)
 *   data-agent-fill         container com números [data-fill] que a Nina faz subir
 *   data-agent-bars         gráfico cujas barras (filhos diretos) o Téo levanta
 *   data-agent-paint        botão que chega em rascunho e o Téo liga
 *   data-agent-metric       número que o Téo circula (data-agent-say = o que ele fala)
 *   data-agent-checks       lista cujos ícones [data-check] a Nina confere um por um
 *   data-agent-cta          CTA que a equipe rodeia quando não tem obra (data-agent-say = fala do Téo)
 *   data-guide="..."        comentário que a Lia deixa, estilo Google Docs (data-guide-mode="point" pra blocos)
 *
 * Estado visual pendente vai em atributo (data-agent-pending), nunca em className, porque
 * o React reescreve className quando o componente renderiza de novo.
 */
import { useEffect, useLayoutEffect, useRef } from "react";
import { AskCard, TourPill, centerOn, scrollToY, typeAsk, type TourState } from "./guidedTour";
import { BUILDERS, GUIDE, HELP_KINDS, TALK, type AgentDef, type TaskKind } from "./agents";
import {
  Cancelled,
  PACE,
  circleMetric,
  CommentThread,
  Cursor,
  drawBlock,
  fillNumbers,
  glideRead,
  highlightLines,
  Overlay,
  paintButton,
  parseFill,
  raiseBars,
  sleep,
  tickChecks,
  typeText,
  writeComment,
  zeroFill,
  type FillItem,
  type Signal,
} from "./cursorRuntime";
import { demo, TOUR, type ScreenId } from "@/components/platform-demo/demoStore";
import "./cursor-agents.css";

const SELECTORS: [TaskKind, string][] = [
  ["type", "[data-agent-type]"],
  ["build", "[data-agent-build]"],
  ["fill", "[data-agent-fill]"],
  ["bars", "[data-agent-bars]"],
  ["paint", "[data-agent-paint]"],
  ["metric", "[data-agent-metric]"],
  ["checks", "[data-agent-checks]"],
];

interface Task {
  el: HTMLElement;
  kind: TaskKind;
  claimed: boolean;
  done: boolean;
  seenAt: number;
  signal: Signal | null;
  nodes?: { node: Text; full: string }[];
  fills?: FillItem[];
  /** coloca o elemento no estado final; pode ser chamado mais de uma vez */
  finalize: () => void;
  /** tira só o estado pendente (pra animação de chegada) */
  release: () => void;
}

const isBot = () =>
  /bot|crawl|spider|slurp|lighthouse|inspectiontool|facebookexternalhit|whatsapp|preview/i.test(navigator.userAgent);

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** a equipe só entra quando faz sentido */
const shouldRun = () => typeof window !== "undefined" && !reduced() && !isBot();

function prepare(el: HTMLElement, kind: TaskKind): Task {
  const setPending = (v: string | null) => {
    if (v) el.setAttribute("data-agent-pending", v);
    else el.removeAttribute("data-agent-pending");
  };
  const task: Task = {
    el,
    kind,
    claimed: false,
    done: false,
    seenAt: 0,
    signal: null,
    finalize: () => {},
    release: () => setPending(null),
  };

  if (kind === "type") {
    const nodes: { node: Text; full: string }[] = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let n: Node | null;
    while ((n = walker.nextNode())) {
      const t = n as Text;
      if (t.nodeValue && t.nodeValue.trim()) nodes.push({ node: t, full: t.nodeValue });
    }
    if (!nodes.length) {
      task.done = true;
      return task;
    }
    const align = getComputedStyle(el).textAlign;
    el.style.setProperty("--agent-skel-x", align === "center" ? "50%" : align === "right" ? "100%" : "0%");
    el.style.minHeight = `${el.getBoundingClientRect().height}px`;
    nodes.forEach((x) => (x.node.nodeValue = ""));
    task.nodes = nodes;
    setPending("type");
    task.finalize = () => {
      if (task.done) return;
      task.done = true;
      nodes.forEach((x) => (x.node.nodeValue = x.full));
      el.style.minHeight = "";
      el.style.removeProperty("--agent-skel-x");
      el.removeAttribute("data-agent-anim");
      setPending(null);
    };
    return task;
  }

  if (kind === "build") {
    setPending("build");
    task.release = () => {
      el.setAttribute("data-agent-anim", "built");
      setPending(null);
      window.setTimeout(() => {
        if (el.getAttribute("data-agent-anim") === "built") el.removeAttribute("data-agent-anim");
      }, 700);
    };
    task.finalize = () => {
      if (task.done) return;
      task.done = true;
      if (el.hasAttribute("data-agent-pending")) task.release();
    };
    return task;
  }

  if (kind === "fill") {
    const holders = el.hasAttribute("data-fill")
      ? [el]
      : Array.from(el.querySelectorAll<HTMLElement>("[data-fill]"));
    const fills: FillItem[] = [];
    holders.forEach((h) => {
      const t = h.firstChild;
      if (t && t.nodeType === Node.TEXT_NODE && h.childNodes.length === 1) {
        const f = parseFill(t as Text);
        if (f) fills.push(f);
      }
    });
    if (!fills.length) {
      task.done = true;
      return task;
    }
    fills.forEach(zeroFill);
    task.fills = fills;
    setPending("fill");
    task.finalize = () => {
      if (task.done) return;
      task.done = true;
      fills.forEach((f) => (f.node.nodeValue = f.full));
      setPending(null);
    };
    return task;
  }

  if (kind === "checks") {
    if (!el.querySelector("[data-check]")) {
      task.done = true;
      return task;
    }
    setPending("checks");
    task.finalize = () => {
      if (task.done) return;
      task.done = true;
      setPending(null);
      el.querySelectorAll("[data-agent-on]").forEach((i) => i.removeAttribute("data-agent-on"));
    };
    return task;
  }

  if (kind === "bars" || kind === "paint") {
    setPending(kind);
    task.finalize = () => {
      if (task.done) return;
      task.done = true;
      setPending(null);
    };
    return task;
  }

  // metric: nada pra preparar, só a fala
  task.finalize = () => {
    task.done = true;
  };
  return task;
}

const vh = () => window.innerHeight;
const vw = () => window.innerWidth;
const NAV = 70;

const inWork = (r: DOMRect) => r.height > 0 && r.top < vh() * 0.88 && r.bottom > NAV + 8;
const offScreen = (r: DOMRect) => r.bottom < NAV - 20 || r.top > vh() - 8;

export default function CursorAgents() {
  const layerRef = useRef<HTMLDivElement>(null);
  const tasksRef = useRef<Task[]>([]);
  const active = useRef(false);

  // prepara tudo antes da primeira pintura, pra não piscar a página pronta
  useLayoutEffect(() => {
    if (!shouldRun()) return;
    active.current = true;
    const tasks: Task[] = [];
    for (const [kind, sel] of SELECTORS) {
      document.querySelectorAll<HTMLElement>(sel).forEach((el) => tasks.push(prepare(el, kind)));
    }
    tasksRef.current = tasks.filter((t) => !t.done);
    document.documentElement.classList.add("agents-on");
    return () => {
      tasksRef.current.forEach((t) => {
        if (t.signal) t.signal.cancelled = true;
        t.finalize();
      });
      tasksRef.current = [];
      document.documentElement.classList.remove("agents-on");
      active.current = false;
    };
  }, []);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer || !active.current) return;
    let alive = true;
    const tasks = () => tasksRef.current;
    const overlay = new Overlay();

    const lia = new Cursor(GUIDE, layer, { x: -40, y: vh() * 0.45 });
    const crew = BUILDERS.map((d, i) => new Cursor(d, layer, { x: vw() + 40, y: 90 + i * 46 }));
    const all = [lia, ...crew];

    // ---------------- tarefas ----------------
    const finalizeTask = (t: Task) => {
      if (t.signal) t.signal.cancelled = true;
      t.finalize();
    };

    const pick = (def: AgentDef): Task | null => {
      let best: Task | null = null;
      let bestScore = Infinity;
      for (const t of tasks()) {
        if (t.done || t.claimed) continue;
        const own = def.kinds.includes(t.kind);
        const help = !own && HELP_KINDS.includes(t.kind);
        if (!own && !help) continue;
        // espera o bloco de fora ficar pronto antes de mexer no que está dentro
        const parentPending = t.el.parentElement?.closest("[data-agent-pending]");
        if (parentPending) continue;
        if (t.kind === "metric" && t.el.querySelector("[data-agent-pending]")) continue;
        const r = t.el.getBoundingClientRect();
        if (!inWork(r)) continue;
        const score = (own ? 0 : 100000) + r.top;
        if (score < bestScore) {
          bestScore = score;
          best = t;
        }
      }
      return best;
    };

    // ---------------- conversa da equipe ----------------
    const teo = crew.find((c) => c.def.id === "teo")!;
    const nina = crew.find((c) => c.def.id === "nina")!;
    const any = <T,>(arr: readonly T[]) => arr[Math.floor(Math.random() * arr.length)];
    let talking = false;
    let lastTalk = -1e9;
    const talkTimers: number[] = [];
    /** uma fala e a resposta, com intervalo entre as conversas pra não poluir a tela */
    const talk = (lines: [Cursor, string][], opts: { force?: boolean; gap?: number } = {}) => {
      const now = performance.now();
      if (talking || (!opts.force && now - lastTalk < (opts.gap ?? 11000))) return false;
      talking = true;
      lastTalk = now;
      let at = 0;
      lines.forEach(([c, text]) => {
        const ms = 1300 + text.length * 38;
        talkTimers.push(window.setTimeout(() => alive && c.say(text, ms), at));
        at += ms * 0.75 + 200;
      });
      talkTimers.push(
        window.setTimeout(() => {
          talking = false;
          lastTalk = performance.now();
        }, at),
      );
      return true;
    };
    const pair = (a: Cursor, b: Cursor, lines: readonly (readonly [string, string])[], opts?: { force?: boolean; gap?: number }) => {
      const [x, y] = any(lines);
      return talk(
        [
          [a, x],
          [b, y],
        ],
        opts,
      );
    };
    const maybeQuip = (c: Cursor) => {
      if (Math.random() < 0.6 || !c.def.quips.length) return;
      talk([[c, any(c.def.quips)]], { gap: 14000 });
    };
    // primeiro a dupla combina o trabalho; os comentários soltos vêm depois
    lastTalk = performance.now();
    talkTimers.push(window.setTimeout(() => alive && pair(teo, nina, TALK.start, { force: true }), 700));

    const run = async (c: Cursor, t: Task, s: Signal) => {
      switch (t.kind) {
        case "type":
          // continua marcado como em obra (a Lia espera), mas sem o rascunho cinza
          t.el.setAttribute("data-agent-pending", "typing");
          await typeText(c, t.el, t.nodes ?? [], s);
          break;
        case "build":
          await drawBlock(c, t.el, t.release, overlay, s, c.def.color);
          break;
        case "fill":
          await fillNumbers(c, t.el, t.fills ?? [], s);
          break;
        case "bars":
          await raiseBars(c, t.el, t.release, s);
          break;
        case "paint":
          await paintButton(c, t.el, t.release, s);
          break;
        case "metric":
          await circleMetric(c, t.el, overlay, s, c.def.color, t.el.dataset.agentSay);
          break;
        case "checks":
          await tickChecks(c, t.el, s);
          break;
      }
    };

    const builderLoop = async (c: Cursor) => {
      // entra na tela um de cada vez
      await new Promise((r) => window.setTimeout(r, 250 + crew.indexOf(c) * 180));
      while (alive) {
        const t = pick(c.def);
        if (!t) {
          await new Promise((r) => window.setTimeout(r, 180));
          continue;
        }
        t.claimed = true;
        const s: Signal = { cancelled: false };
        t.signal = s;
        c.busy = true;
        c.parked = false;
        c.goal = null;
        c.pointAt = null;
        c.flip = null;
        // só comenta o próprio trabalho, não quando está ajudando outro
        if (t.kind !== "metric" && c.def.kinds.includes(t.kind)) maybeQuip(c);
        try {
          await run(c, t, s);
        } catch (e) {
          if (!(e instanceof Cancelled)) console.error("[agentes]", e);
        } finally {
          t.signal = null;
          t.finalize();
          c.busy = false;
          c.anchor = null;
          c.setMode("arrow");
        }
        // passa a vez: o Téo desenhou um bloco com texto dentro, a Nina escreve
        if (c === teo && t.kind === "build" && t.el.querySelector('[data-agent-pending="type"]')) {
          pair(teo, nina, TALK.handoff, { gap: 9000 });
        } else if (c === nina && t.kind === "type" && /^H[12]$/.test(t.el.tagName) && teo.busy) {
          pair(nina, teo, TALK.titleDone, { gap: 9000 });
        }
      }
    };

    // ---------------- Lia ----------------
    const said = new WeakSet<Element>();
    const recent: Element[] = [];
    let liaSignal: Signal | null = null;
    let liaTarget: Element | null = null;

    const pendingNear = (el: Element) =>
      !!el.closest("[data-agent-pending]") || !!el.querySelector("[data-agent-pending]");

    const pickGuide = (): HTMLElement | null => {
      const list = document.querySelectorAll<HTMLElement>("[data-guide]");
      for (const el of Array.from(list)) {
        if (said.has(el)) continue;
        const r = el.getBoundingClientRect();
        if (!r.height || r.top < NAV || r.top > vh() * 0.7 || r.bottom < NAV + 40) continue;
        // comentário fora de ordem confunde: se o anterior ainda está em obra, ela espera
        if (pendingNear(el)) return null;
        return el;
      }
      return null;
    };

    const pickReadable = (): HTMLElement | null => {
      const list = document.querySelectorAll<HTMLElement>("main p, main li, main h3, main td");
      const ok: HTMLElement[] = [];
      for (const el of Array.from(list)) {
        if (recent.includes(el)) continue;
        if (el.closest("[data-demo]")) continue;
        if ((el.textContent ?? "").trim().length < 24) continue;
        const r = el.getBoundingClientRect();
        if (r.width < 120 || r.top < NAV + 10 || r.bottom > vh() - 30) continue;
        if (pendingNear(el)) continue;
        ok.push(el);
      }
      if (!ok.length) return null;
      // prefere o que está mais perto do meio da tela, onde a pessoa costuma estar lendo
      ok.sort((a, b) => Math.abs(a.getBoundingClientRect().top - vh() * 0.45) - Math.abs(b.getBoundingClientRect().top - vh() * 0.45));
      return ok[Math.floor(Math.random() * Math.min(3, ok.length))];
    };

    const threads: CommentThread[] = [];
    const speak = async (el: HTMLElement, s: Signal, text = el.dataset.guide ?? "") => {
      const mode = el.dataset.guideMode === "point" ? "point" : "text";
      let pending: Awaited<ReturnType<typeof highlightLines>> | null = null;
      let thread: CommentThread | null = null;
      try {
        if (mode === "point") {
          const r = el.getBoundingClientRect();
          await lia.moveTo({ el, dx: Math.max(16, r.width - 40), dy: 22 }, 800, s);
        } else {
          pending = await highlightLines(lia, el, overlay, s, "#FBBF24", 2);
        }
        thread = new CommentThread(overlay, el, GUIDE, mode);
        if (pending) {
          thread.adoptMarks(pending.marks, pending.mark);
          pending = null;
        }
        thread.place();
        threads.push(thread);
        // na apresentação a câmera garante que o comentário também apareça
        if (tour === "on") {
          await sleep(60, s);
          const cr = thread.root.querySelector(".agent-comment__card")?.getBoundingClientRect();
          if (cr && cr.bottom > vh() - 24) await scrollToY(window.scrollY + cr.bottom - vh() + 40, s);
        }
        await writeComment(lia, thread, text, s);
        const p = thread.caret();
        const br = thread.body.getBoundingClientRect();
        lia.anchor = { el: thread.body, dx: p.x - br.left + 2, dy: p.y - br.top };
        // tempo pra pessoa ler antes do comentário recolher
        await sleep(Math.max(3500, Math.min(8000, text.length * 55)) * PACE, s);
      } finally {
        if (pending) pending.clear();
        if (thread) {
          thread.text.nodeValue = text;
          thread.settle();
        }
      }
    };

    // ---------------- apresentação da plataforma ----------------
    const demoRoot = () => document.querySelector<HTMLElement>("[data-demo]");
    const demoInView = () => {
      const el = demoRoot();
      if (!el || el.closest("[data-agent-pending]")) return false;
      const r = el.getBoundingClientRect();
      const seen = Math.min(r.bottom, vh()) - Math.max(r.top, NAV);
      return seen > Math.min(r.height, vh() - NAV) * 0.55;
    };
    const visibleIn = (sel: string) =>
      Array.from(document.querySelectorAll<HTMLElement>(sel)).find((e) => e.getBoundingClientRect().width > 0) ?? null;
    const demoNote = (id: ScreenId) => visibleIn(`[data-demo-note="${id}"]`);

    /** o que a Lia faz na demonstração agora: comentar a tela aberta ou abrir a próxima */
    const demoStep = (): { go: ScreenId | null } | null => {
      if (!demoInView()) return null;
      if (!demo.annotated.has(demo.screen) && demoNote(demo.screen)) return { go: null };
      if (demo.userTookOver) return null;
      // na apresentação guiada ela mostra só algumas telas e segue descendo
      if (tour === "on" && demoShown >= DEMO_IN_TOUR) return null;
      const next = TOUR.find((id) => !demo.annotated.has(id));
      return next ? { go: next } : null;
    };

    const runDemo = async (step: { go: ScreenId | null }, s: Signal) => {
      if (step.go) {
        const nav = visibleIn(`[data-demo-nav="${step.go}"]`);
        if (!nav) return;
        // no celular o menu é uma faixa que rola de lado: traz o botão pra vista antes
        const strip = nav.parentElement;
        if (strip && strip.scrollWidth > strip.clientWidth + 4) {
          strip.scrollTo({ left: nav.offsetLeft - strip.clientWidth / 2 + nav.offsetWidth / 2, behavior: "smooth" });
          await sleep(350, s);
        }
        const r = nav.getBoundingClientRect();
        await lia.moveTo({ el: nav, dx: Math.min(60, r.width * 0.4), dy: r.height * 0.55 }, 700, s);
        await sleep(160, s);
        if (demo.userTookOver) return;
        await lia.press(s);
        demo.go(step.go);
        await sleep(550 * PACE, s);
      }
      const id = demo.screen;
      const note = demoNote(id);
      if (!note || demo.annotated.has(id)) return;
      demo.annotated.add(id);
      if (tour === "on") demoShown++;
      liaTarget = note;
      await speak(note, s, note.dataset.demoText ?? "");
      // deixa a tela parada um instante antes de seguir pra próxima
      await sleep(900 * PACE, s);
    };

    // ---------------- apresentação guiada ----------------
    const DEMO_IN_TOUR = 4;
    let tour: TourState = "idle";
    let tourStarted = false;
    let demoShown = 0;
    let askSignal: Signal | null = null;
    let tourSignal: Signal | null = null;
    let lookedHere = false;
    let heroDoneAt = 0;
    const pill = new TourPill(GUIDE, () => {
      if (tour === "on") setTour("paused");
      else {
        tourStarted = true;
        setTour("on");
      }
    });
    const setTour = (t: TourState) => {
      tour = t;
      if (t !== "on" && tourSignal) tourSignal.cancelled = true;
      pill.show(tour, tourStarted);
    };

    /** a primeira dobra terminou: tudo comentado e a equipe parada */
    const heroDone = () => {
      const hero = document.querySelector("#inicio");
      if (!hero || window.scrollY > vh() * 0.4) return false;
      // conta só o que dá pra ver sem rolar: o resto ela mostra descendo
      const unsaid = Array.from(hero.querySelectorAll("[data-guide]")).some((g) => {
        const r = g.getBoundingClientRect();
        return !said.has(g) && r.height > 0 && r.top < vh() * 0.7;
      });
      const building = tasks().some((t) => !t.done && hero.contains(t.el) && inWork(t.el.getBoundingClientRect()));
      if (unsaid || building) {
        heroDoneAt = 0;
        return false;
      }
      if (!heroDoneAt) heroDoneAt = performance.now();
      return performance.now() - heroDoneAt > 900 ? true : "soon";
    };

    const askToContinue = async () => {
      setTour("asking");
      const s: Signal = { cancelled: false };
      askSignal = s;
      liaSignal = s;
      lia.busy = true;
      lia.goal = null;
      const card = new AskCard(GUIDE);
      try {
        await sleep(250, s);
        const q: Signal = { cancelled: false };
        const watch = window.setInterval(() => {
          if (card.early || s.cancelled) q.cancelled = true;
        }, 60);
        try {
          await typeAsk(lia, card, "Posso continuar? Eu vou descendo a página e te mostrando o resto.", q);
          const r = card.yes.getBoundingClientRect();
          await lia.moveTo({ el: card.yes, dx: r.width * 0.55, dy: r.height * 0.6 }, 600, q);
        } catch (e) {
          if (!(e instanceof Cancelled) || s.cancelled) throw e;
        } finally {
          window.clearInterval(watch);
        }
        card.text.nodeValue = "Posso continuar? Eu vou descendo a página e te mostrando o resto.";
        const ans = await card.ask(5000, s);
        if (ans === "wait") {
          tourStarted = true;
          setTour("paused");
          card.root.classList.remove("is-asking");
          card.root.classList.add("is-answered");
          card.text.nodeValue = "Combinado, te espero. Quando quiser, é só clicar em Continuar com a Lia.";
          await sleep(3200, s);
        } else {
          if (ans === "timeout") await lia.press(s);
          tourStarted = true;
          setTour("on");
        }
      } catch (e) {
        if (!(e instanceof Cancelled)) console.error("[agentes]", e);
        if (tour === "asking") setTour("off");
      } finally {
        askSignal = null;
        liaSignal = null;
        lia.anchor = null;
        lia.setMode("arrow");
        void card.close();
      }
    };

    /** desce até o próximo trecho da página, depois de a equipe montar o que está na tela */
    const advance = async () => {
      const s: Signal = { cancelled: false };
      tourSignal = s;
      liaSignal = s;
      lia.busy = true;
      lia.goal = null;
      try {
        const t0 = performance.now();
        while (performance.now() - t0 < 12500 && tasks().some((t) => !t.done && inWork(t.el.getBoundingClientRect()))) {
          if (pickGuide()) return;
          await sleep(200, s);
        }
        if (pickGuide()) return;
        // sem comentário aqui: ela dá uma lida rápida antes de descer
        if (!lookedHere) {
          lookedHere = true;
          const el = pickReadable();
          if (el) {
            recent.push(el);
            if (recent.length > 5) recent.shift();
            await centerOn(el.closest("article") ?? el, s, NAV);
            liaTarget = el;
            await glideRead(lia, el, s);
            liaTarget = null;
          }
          await sleep(500 * PACE, s);
          return;
        }
        const y0 = window.scrollY;
        const max = document.documentElement.scrollHeight - vh();
        if (y0 >= max - 4) {
          setTour("done");
          return;
        }
        // próxima parada: o próximo bloco abaixo do meio da tela, centralizado
        const mid = NAV + (vh() - NAV) / 2;
        const next = Array.from(document.querySelectorAll<HTMLElement>("main h2, [data-guide], [data-demo], main article"))
          .filter((el) => {
            const r = el.getBoundingClientRect();
            return r.height > 0 && r.top + r.height / 2 > mid + 80 && !said.has(el);
          })
          .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)[0];
        let to = max;
        if (next) {
          const r = next.getBoundingClientRect();
          to = y0 + (r.height > vh() - NAV - 80 ? r.top - NAV - 24 : r.top + r.height / 2 - mid);
        }
        to = Math.min(to, y0 + vh() * 0.75, max);
        lia.anchor = null;
        lia.goalSpeed = 2.2;
        lia.busy = false;
        lia.goal = { x: Math.max(24, vw() * 0.08), y: vh() * 0.55 };
        if (Math.random() < 0.35) pair(lia, Math.random() < 0.5 ? nina : teo, TALK.advance, { gap: 16000 });
        await scrollToY(to, s);
        lookedHere = false;
        await sleep(450 * PACE, s);
      } catch (e) {
        if (!(e instanceof Cancelled)) console.error("[agentes]", e);
      } finally {
        if (tourSignal === s) tourSignal = null;
        liaSignal = null;
        liaTarget = null;
        lia.anchor = null;
        lia.setMode("arrow");
      }
    };

    const guideLoop = async () => {
      await new Promise((r) => window.setTimeout(r, 500));
      while (alive) {
        const step = demoStep();
        if (step) {
          const s: Signal = { cancelled: false };
          liaSignal = s;
          liaTarget = demoRoot();
          lia.busy = true;
          lia.goal = null;
          try {
            const root = demoRoot();
            if (tour === "on" && root) await centerOn(root, s, NAV);
            await runDemo(step, s);
          } catch (e) {
            if (!(e instanceof Cancelled)) console.error("[agentes]", e);
          } finally {
            liaSignal = null;
            liaTarget = null;
            lia.anchor = null;
            lia.setMode("arrow");
          }
          continue;
        }
        const g = pickGuide();
        if (!g && tour === "idle") {
          const h = heroDone();
          if (h === true) {
            await askToContinue();
            continue;
          }
          if (h === "soon") {
            await new Promise((r) => window.setTimeout(r, 200));
            continue;
          }
        }
        if (!g && tour === "on") {
          await advance();
          continue;
        }
        const target = g ?? pickReadable();
        if (!target) {
          // nada pra ler na tela: passeia pela lateral esperando
          lia.busy = false;
          lia.anchor = null;
          lia.goalSpeed = 1.6;
          lia.goal = { x: Math.max(24, vw() * (0.06 + Math.random() * 0.12)), y: vh() * (0.35 + Math.random() * 0.35) };
          await new Promise((r) => window.setTimeout(r, 900));
          continue;
        }
        const s: Signal = { cancelled: false };
        liaSignal = s;
        liaTarget = target;
        lia.busy = true;
        lia.goal = null;
        try {
          if (g) {
            said.add(g);
            if (tour === "on") await centerOn(g, s, NAV, vw() < 768 ? 150 : 0);
            await speak(g, s);
          } else {
            recent.push(target);
            if (recent.length > 5) recent.shift();
            await glideRead(lia, target, s);
            await sleep((500 + Math.random() * 500) * PACE, s);
          }
        } catch (e) {
          if (!(e instanceof Cancelled)) console.error("[agentes]", e);
        } finally {
          liaSignal = null;
          liaTarget = null;
          lia.anchor = null;
          lia.setMode("arrow");
        }
      }
    };

    // ---------------- órbita na CTA e estacionamento ----------------
    let cta: HTMLElement | null = null;
    let lastCta: HTMLElement | null = null;
    let ctaSince = 0;
    let idleTalked = 0;
    const saidCta = new WeakSet<Element>();
    let phase = 0;
    let lastScan = 0;
    /** cartões de comentário abertos: a equipe não para em cima deles */
    let openCards: DOMRect[] = [];
    const keepOff = (p: { x: number; y: number }) => {
      for (const r of openCards) {
        const m = 34;
        if (p.x > r.left - m && p.x < r.right + m && p.y > r.top - m && p.y < r.bottom + m) {
          const opts = [
            { x: r.left - m, y: p.y, d: p.x - (r.left - m) },
            { x: r.right + m, y: p.y, d: r.right + m - p.x },
            { x: p.x, y: r.top - m, d: p.y - (r.top - m) },
            { x: p.x, y: r.bottom + m, d: r.bottom + m - p.y },
          ].filter((o) => o.x > 8 && o.x < vw() - 30 && o.y > NAV && o.y < vh() - 20);
          opts.sort((a, b) => a.d - b.d);
          if (opts[0]) return { x: opts[0].x, y: opts[0].y };
        }
      }
      return p;
    };

    const scanCta = () => {
      let best: HTMLElement | null = null;
      let bestD = Infinity;
      document.querySelectorAll<HTMLElement>("[data-agent-cta]").forEach((el) => {
        if (el.hasAttribute("data-agent-pending")) return;
        const r = el.getBoundingClientRect();
        if (!r.height || r.top < NAV + 30 || r.bottom > vh() - 40) return;
        const d = Math.abs(r.top + r.height / 2 - vh() / 2);
        if (d < bestD) {
          bestD = d;
          best = el;
        }
      });
      return best as HTMLElement | null;
    };

    const orbitPoint = (r: DOMRect, t: number) => {
      const pad = vw() < 640 ? 20 : 26;
      const a = r.width / 2 + pad;
      const b = r.height / 2 + pad;
      const ang = t * Math.PI * 2;
      const c = Math.cos(ang);
      const s = Math.sin(ang);
      // superelipse: contorno arredondado colado no botão
      const x = r.left + r.width / 2 + a * Math.sign(c) * Math.pow(Math.abs(c), 0.5);
      const y = r.top + r.height / 2 + b * Math.sign(s) * Math.pow(Math.abs(s), 0.5);
      return {
        x: Math.max(12, Math.min(vw() - 40, x)),
        y: Math.max(NAV + 6, Math.min(vh() - 30, y)),
      };
    };

    const dock = (i: number) =>
      vw() < 768
        ? { x: vw() - 28, y: vh() * 0.36 + i * 40 }
        : { x: vw() - 128, y: vh() * 0.3 + i * 56 };

    // ---------------- loop de animação ----------------
    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (now - lastScan > 200) {
        lastScan = now;
        cta = scanCta();
        // obra que ficou pra trás (a pessoa já passou) ou que esperou demais fica pronta na hora
        for (const t of tasks()) {
          if (t.done) continue;
          const r = t.el.getBoundingClientRect();
          if (t.claimed) {
            if (t.signal && offScreen(r)) t.signal.cancelled = true;
            continue;
          }
          if (r.height && r.bottom < 0) {
            t.finalize();
            continue;
          }
          if (inWork(r)) {
            if (!t.seenAt) t.seenAt = now;
            else if (now - t.seenAt > 12000) t.finalize();
          }
        }
        if (liaSignal && liaTarget && offScreen(liaTarget.getBoundingClientRect())) liaSignal.cancelled = true;
        // o elemento em que ela estava sumiu (a pessoa trocou de tela na demonstração)
        if (liaSignal && lia.anchor && !lia.anchor.el.getBoundingClientRect().width) liaSignal.cancelled = true;
        threads.forEach((th) => th.place());
        openCards = Array.from(document.querySelectorAll(".agent-comment.is-open .agent-comment__card")).map((el) =>
          el.getBoundingClientRect(),
        );
      }

      const idle = crew.filter((c) => !c.busy);
      if (cta) {
        const r = cta.getBoundingClientRect();
        const perim = Math.PI * (r.width + r.height + 60);
        phase = (phase + (dt * 52) / perim) % 1;
        // os dois rodando a CTA há um tempo: trocam uma ideia (poucas vezes por visita)
        if (idle.length === crew.length && ctaSince && now - ctaSince > 9000 && idleTalked < 2 && !lia.busy) {
          const [x, y] = Math.random() < 0.5 ? [teo, nina] : [nina, teo];
          if (pair(x, y, TALK.idle, { gap: 15000 })) {
            idleTalked++;
            ctaSince = now;
          }
        }
        idle.forEach((c, i) => {
          const p = orbitPoint(r, phase + i / idle.length);
          c.parked = false;
          c.goalSpeed = 6;
          c.goal = keepOff(p);
          const inside = p.x > r.left && p.x < r.right && p.y > r.top && p.y < r.bottom;
          c.pointAt = inside
            ? { x: r.left + r.width / 2, y: r.top + r.height / 2 }
            : { x: Math.max(r.left, Math.min(r.right, p.x)), y: Math.max(r.top, Math.min(r.bottom, p.y)) };
          c.flip = { x: p.x < r.left + r.width / 2, y: p.y < r.top + r.height / 2 };
        });
        if (cta !== lastCta) {
          lastCta = cta;
          if (!teo.busy && !saidCta.has(cta) && cta.dataset.agentSay) {
            saidCta.add(cta);
            talk(
              [
                [teo, cta.dataset.agentSay],
                [nina, any(TALK.ctaReply)],
              ],
              { gap: 6000 },
            );
          }
          ctaSince = now;
        }
      } else {
        lastCta = null;
        idle.forEach((c) => {
          c.parked = true;
          c.goalSpeed = 3;
          c.goal = keepOff(dock(crew.indexOf(c)));
          c.pointAt = null;
          c.flip = null;
        });
      }

      all.forEach((c) => c.step(dt));
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    crew.forEach((c) => void builderLoop(c));
    void guideLoop();

    // ---------------- a pessoa sempre manda ----------------
    // se ela for mexer num bloco ainda em obra, ele fica pronto na hora
    // passar o mouse num botão em rascunho liga ele; clicar ou focar qualquer bloco em obra
    // deixa ele pronto. Rolar a página não conta, senão a obra some debaixo do mouse parado.
    const takeOver = (e: Event) => {
      const el = (e.target as Element | null)?.closest?.("[data-agent-pending]");
      if (!el) return;
      if (e.type === "pointerover") {
        const pe = e as PointerEvent;
        if (pe.pointerType !== "mouse" || el.getAttribute("data-agent-pending") !== "paint") return;
      }
      tasks()
        .filter((t) => !t.done && (t.el === el || t.el.contains(el) || el.contains(t.el)))
        .forEach(finalizeTask);
    };
    document.addEventListener("pointerover", takeOver, { passive: true });
    document.addEventListener("focusin", takeOver);
    document.addEventListener("click", takeOver, { capture: true });

    // a pessoa rolou, tocou ou clicou na página: a apresentação para e ela segue no ritmo dela
    const SCROLL_KEYS = ["ArrowDown", "ArrowUp", "PageDown", "PageUp", " ", "Home", "End"];
    const userMoves = (e: Event) => {
      if (!e.isTrusted) return;
      const el = e.target as Element | null;
      if (el?.closest?.(".agent-ask, .agent-tour-pill, .agent-comment")) return;
      if (e.type === "keydown" && !SCROLL_KEYS.includes((e as KeyboardEvent).key)) return;
      if (tour === "asking") {
        if (askSignal) askSignal.cancelled = true;
        setTour("off");
      } else if (tour === "on") setTour("off");
      else if (tour === "idle" && e.type !== "pointerdown") setTour("off");
    };
    const INPUTS = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
    INPUTS.forEach((t) => window.addEventListener(t, userMoves, { passive: true, capture: true }));

    const onVisibility = () => {
      if (document.hidden) all.forEach((c) => c.quiet());
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      document.removeEventListener("pointerover", takeOver);
      document.removeEventListener("focusin", takeOver);
      document.removeEventListener("click", takeOver, { capture: true });
      document.removeEventListener("visibilitychange", onVisibility);
      INPUTS.forEach((t) => window.removeEventListener(t, userMoves, { capture: true }));
      talkTimers.forEach((id) => window.clearTimeout(id));
      if (liaSignal) liaSignal.cancelled = true;
      if (askSignal) askSignal.cancelled = true;
      if (tourSignal) tourSignal.cancelled = true;
      pill.destroy();
      document.querySelectorAll(".agent-ask").forEach((n) => n.remove());
      tasks().forEach(finalizeTask);
      all.forEach((c) => c.destroy());
      threads.forEach((th) => th.destroy());
      overlay.destroy();
    };
  }, []);

  return <div ref={layerRef} className="agent-layer" aria-hidden="true" />;
}
