/**
 * A plataforma da Followop por dentro: o layout da V1 (menu lateral, cabeçalho, telas)
 * com dados de uma operação fictícia. A tela é desenhada em 1280x800 e reduzida pra caber.
 *
 * A Lia (CursorAgents) apresenta tela por tela clicando no menu. Se a pessoa clicar em
 * qualquer coisa aqui dentro, a Lia para de trocar de tela e só comenta as telas novas
 * que a própria pessoa abrir.
 */
import { HelpCircle, Medal } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ACCOUNT } from "./data";
import { demo } from "./demoStore";
import { SCREENS } from "./screens";
import { cx } from "./ui";
import "./platform-demo.css";

const DESIGN_W = 1280;
const DESIGN_H = 800;
const SIDEBAR_W = 256;

const Sidebar = ({ current }: { current: string }) => (
  <aside className="flex h-full w-64 shrink-0 flex-col border-r border-zinc-200 bg-white text-black">
    <div className="flex h-16 shrink-0 items-center border-b border-gray-200 px-4">
      <div className="flex w-full items-center justify-center">
        <img src="/lovable-uploads/followop.png" alt="" className="mr-2 h-8 w-8" />
        <span className="text-2xl italic text-black">followop</span>
      </div>
    </div>
    <nav className="flex-1 overflow-hidden px-4 py-6">
      <div className="flex flex-col items-start space-y-2">
        {SCREENS.map((s) => {
          const on = current === s.id;
          return (
            <button
              key={s.id}
              type="button"
              data-demo-nav={s.id}
              onClick={() => demo.go(s.id, true)}
              className={cx(
                "flex h-10 w-full items-center justify-start gap-3 rounded-md px-4 text-base font-medium transition-colors duration-200",
                on ? "bg-[#00af6b] text-white" : "text-black hover:bg-gray-100 hover:text-[#00af6b]",
              )}
            >
              <s.icon className="h-5 w-5" />
              {s.label}
            </button>
          );
        })}
      </div>
    </nav>
    <div className="px-4 py-4">
      <span className="flex h-10 w-full items-center gap-3 rounded-md px-4 text-sm font-medium">
        <HelpCircle className="h-5 w-5" /> Suporte
      </span>
    </div>
  </aside>
);

const Header = () => (
  <header className="flex h-16 shrink-0 items-center justify-end border-b border-zinc-200 bg-white px-4">
    <div className="flex items-center gap-2">
      <span className="flex h-10 w-[190px] items-center gap-2 rounded-full border border-zinc-200 bg-white px-2.5 py-1.5 shadow-sm">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-yellow-500 text-white shadow-sm">
          <Medal className="h-4 w-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center justify-between gap-2 text-[11px] font-semibold leading-3">
            <span>{ACCOUNT.rank}</span>
            <span>{ACCOUNT.rankPct}%</span>
          </span>
          <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-zinc-100">
            <span className="block h-full rounded-full bg-yellow-500" style={{ width: `${ACCOUNT.rankPct}%` }} />
          </span>
        </span>
      </span>
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#33334F] text-sm text-white">{ACCOUNT.initials}</span>
    </div>
  </header>
);

export default function PlatformDemo() {
  const screen = useSyncExternalStore(demo.subscribe, demo.getScreen, demo.getScreen);
  const boxRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: DESIGN_W, mobile: false });

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const measure = () => setBox({ w: el.clientWidth, mobile: el.clientWidth < 720 });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // no celular o menu lateral some (como na plataforma) e a navegação vai pra baixo da tela
  const designW = box.mobile ? DESIGN_W - SIDEBAR_W : DESIGN_W;
  const scale = Math.min(1, box.w / designW);
  const current = SCREENS.find((s) => s.id === screen) ?? SCREENS[0];

  // qualquer clique da pessoa aqui dentro tira a Lia do comando
  const onPointer = (e: React.PointerEvent) => {
    if (e.isTrusted) demo.takeOver();
  };

  return (
    <div data-demo className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white text-left shadow-2xl shadow-gray-200/60">
      <div className="flex items-center gap-3 border-b border-gray-100 bg-[#FAFAFA] px-4 py-2.5">
        <div className="flex gap-2">
          <span className="h-3 w-3 rounded-full bg-red-400" />
          <span className="h-3 w-3 rounded-full bg-amber-400" />
          <span className="h-3 w-3 rounded-full bg-green-400" />
        </div>
        <div className="mx-auto flex min-w-0 max-w-md flex-1 items-center justify-center gap-2 rounded-md bg-white px-3 py-1 text-xs text-gray-500 ring-1 ring-gray-100">
          <img src="/lovable-uploads/followop.png" alt="" className="h-3.5 w-3.5 rounded-full" />
          <span className="truncate">followop.com.br/dashboard/{current.path}</span>
        </div>
        <span className="hidden w-12 sm:block" />
      </div>

      <div ref={boxRef} onPointerDown={onPointer} className="relative overflow-hidden" style={{ height: DESIGN_H * scale }}>
        <div
          className="demo-app absolute left-0 top-0 flex bg-white text-zinc-950 antialiased"
          style={{
            width: designW,
            height: DESIGN_H,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
            fontWeight: 400,
            lineHeight: 1.5,
            fontFamily:
              'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
          }}
        >
          {!box.mobile && <Sidebar current={screen} />}
          <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
            <Header />
            <div className="relative min-h-0 flex-1 overflow-hidden bg-white">
              {SCREENS.map((s) => (
                <div
                  key={s.id}
                  aria-hidden={s.id !== screen}
                  className={cx("absolute inset-0", s.id === screen ? "block" : "hidden", s.full ? "flex flex-col" : "overflow-y-auto")}
                >
                  {s.full ? <s.C /> : <div className="mx-auto w-full max-w-7xl p-8">{<s.C />}</div>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {box.mobile && (
        <div className="flex gap-1.5 overflow-x-auto border-t border-gray-100 p-2 [scrollbar-width:none]">
          {SCREENS.map((s) => (
            <button
              key={s.id}
              type="button"
              data-demo-nav={s.id}
              onClick={() => demo.go(s.id, true)}
              className={cx(
                "flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium",
                screen === s.id ? "bg-[#00af6b] text-white" : "bg-gray-100 text-gray-700",
              )}
            >
              <s.icon className="h-3.5 w-3.5" />
              {s.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
