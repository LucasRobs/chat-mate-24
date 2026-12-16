/**
 * A equipe de cursores. Cada seção marcada com data-stage vira uma cena:
 *   data-stage-trigger   elemento que dispara a cena quando aparece na tela
 *   data-agent-type      título que a Nina digita
 *   data-agent-build     blocos que o Téo arrasta pro lugar
 *   data-agent-read      texto que a Lia marca pra leitura
 *   data-agent-metric    número que o Max circula (data-agent-say = o que ele fala)
 *   data-agent-cta       botão que o Caio aponta e clica (data-agent-say, data-agent-click="false")
 *   data-agent-gather    no fim da cena a equipe se junta em volta desse elemento
 */
import { useEffect, useLayoutEffect, useRef } from "react";
import { AGENTS } from "./agents";
import {
  buildBlocks,
  Cancelled,
  circleElement,
  clickElement,
  Cursor,
  highlightText,
  Overlay,
  prepareBuild,
  prepareTyping,
  restoreBuild,
  restoreTyping,
  sleep,
  typeText,
  type Signal,
} from "./cursorRuntime";
import "./cursor-agents.css";

const reduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Team = Record<string, Cursor>;

async function runStage(root: HTMLElement, team: Team, overlay: Overlay, s: Signal) {
  const q = <T extends Element>(sel: string) => Array.from(root.querySelectorAll<T>(sel));
  const { nina, teo, lia, max, caio } = team;
  const track = async (c: Cursor, fn: () => Promise<void>) => {
    c.busy = true;
    try {
      await fn();
    } finally {
      c.busy = false;
      c.anchor = null;
      c.setMode("arrow");
    }
  };

  // 1. redatora escreve o título enquanto o designer encaixa os blocos
  await Promise.all([
    track(nina, async () => {
      for (const el of q<HTMLElement>("[data-agent-type]")) await typeText(nina, el, s);
    }),
    track(teo, async () => {
      const blocks = q<HTMLElement>("[data-agent-build]");
      if (!blocks.length) return;
      await sleep(500, s);
      await buildBlocks(teo, blocks, s);
    }),
  ]);

  // 2. guia marca o que ler; analista circula o número
  await Promise.all([
    track(lia, async () => {
      for (const el of q<HTMLElement>("[data-agent-read]")) {
        if (el.offsetParent === null) continue; // escondido nesse breakpoint
        await highlightText(lia, el, overlay, s, lia.def.color);
      }
    }),
    track(max, async () => {
      const el = q<HTMLElement>("[data-agent-metric]").find((e) => e.offsetParent !== null);
      if (!el) return;
      await sleep(700, s);
      if (el.dataset.agentSay) max.say(el.dataset.agentSay, 3200);
      await circleElement(max, el, overlay, s, max.def.color);
    }),
  ]);

  // 3. closer aponta onde comprar
  await track(caio, async () => {
    const el = q<HTMLElement>("[data-agent-cta]").find((e) => e.offsetParent !== null);
    if (!el) return;
    await clickElement(caio, el, s, { say: el.dataset.agentSay, click: el.dataset.agentClick !== "false" });
  });

  // 4. a equipe se junta
  const g = q<HTMLElement>("[data-agent-gather]").find((e) => e.offsetParent !== null);
  if (g) {
    const r = g.getBoundingClientRect();
    const spots = [
      { dx: -36, dy: r.height / 2 },
      { dx: r.width + 30, dy: r.height / 2 - 10 },
      { dx: r.width * 0.25, dy: -34 },
      { dx: r.width * 0.75, dy: r.height + 30 },
      { dx: r.width * 0.5, dy: r.height + 36 },
    ];
    await Promise.all(
      Object.values(team).map((c, i) => track(c, async () => {
        await sleep(i * 120, s);
        await c.moveTo({ el: g, ...spots[i % spots.length] }, 700, s);
        c.anchor = { el: g, ...spots[i % spots.length] };
        await sleep(2600, s);
      })),
    );
  }
}

export default function CursorAgents() {
  const layerRef = useRef<HTMLDivElement>(null);
  const enabled = useRef(false);

  // esconde títulos e desloca blocos antes da primeira pintura
  useLayoutEffect(() => {
    if (reduced()) return;
    enabled.current = true;
    document.querySelectorAll<HTMLElement>("[data-agent-type]").forEach(prepareTyping);
    document.querySelectorAll<HTMLElement>("[data-agent-build]").forEach((el, i) => prepareBuild(el, i));
    return () => {
      document.querySelectorAll<HTMLElement>("[data-agent-type]").forEach(restoreTyping);
      document.querySelectorAll<HTMLElement>("[data-agent-build]").forEach(restoreBuild);
    };
  }, []);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer || !enabled.current) return;

    const overlay = new Overlay(document.body);
    const team: Team = {};
    AGENTS.forEach((a) => (team[a.id] = new Cursor(a, layer)));

    const mouse = { x: -1, y: -1, active: false };
    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    // loop dos cursores livres
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      Object.values(team).forEach((c) => {
        if (!c.busy || c.anchor) c.idle(dt, now, mouse);
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    // cenas
    const stages = Array.from(document.querySelectorAll<HTMLElement>("[data-stage]"));
    const state = new Map<HTMLElement, { done: boolean; signal: Signal | null }>();
    stages.forEach((st) => state.set(st, { done: false, signal: null }));

    let current: HTMLElement | null = null;
    const cancel = (st: HTMLElement) => {
      const s = state.get(st)!;
      if (s.signal) s.signal.cancelled = true;
      s.signal = null;
      if (current === st) current = null;
    };
    const start = (st: HTMLElement) => {
      const s = state.get(st)!;
      if (s.done || s.signal) return;
      if (current && current !== st) cancel(current);
      current = st;
      const signal: Signal = { cancelled: false };
      s.signal = signal;
      runStage(st, team, overlay, signal)
        .then(() => {
          s.done = true;
        })
        .catch((e) => {
          if (!(e instanceof Cancelled)) console.error(e);
          // cena interrompida: garante que nada ficou pela metade
          st.querySelectorAll<HTMLElement>("[data-agent-type]").forEach(restoreTyping);
          st.querySelectorAll<HTMLElement>("[data-agent-build]").forEach(restoreBuild);
        })
        .finally(() => {
          if (s.signal === signal) s.signal = null;
          if (current === st) current = null;
          Object.values(team).forEach((c) => c.quiet());
        });
    };

    const triggerObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const st = (e.target as HTMLElement).closest<HTMLElement>("[data-stage]");
          if (st) start(st);
        });
      },
      { threshold: 0.9, rootMargin: "-6% 0px -6% 0px" },
    );
    const rootObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) cancel(e.target as HTMLElement);
        });
      },
      { threshold: 0 },
    );
    stages.forEach((st) => {
      const trig = st.querySelector<HTMLElement>("[data-stage-trigger]") ?? st;
      triggerObs.observe(trig);
      rootObs.observe(st);
    });

    const onVisibility = () => {
      if (document.hidden && current) cancel(current);
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(raf);
      triggerObs.disconnect();
      rootObs.disconnect();
      stages.forEach(cancel);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVisibility);
      overlay.destroy();
      layer.innerHTML = "";
    };
  }, []);

  return <div ref={layerRef} className="agent-layer" aria-hidden />;
}
