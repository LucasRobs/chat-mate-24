import PlatformDemo from "@/components/platform-demo/PlatformDemo";

const PlatformTour = () => (
  <section id="plataforma" className="relative bg-white !pb-16 !pt-6 sm:!pb-24 sm:!pt-8">
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
      <div className="mx-auto mb-8 max-w-2xl text-center">
        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary sm:text-sm">A plataforma por dentro</span>
        <h2 data-agent-type className="mt-5 text-2xl font-semibold leading-[1.15] tracking-tight text-gray-900 sm:text-4xl">
          Veja como uma escola de inglês usa a followop no dia a dia
        </h2>
        <p className="mt-3 text-sm font-light leading-relaxed text-gray-500 sm:text-base">
          A Lia vai abrindo cada tela e deixando um comentário. Se preferir, clica no menu e explora do seu jeito.
        </p>
      </div>
      <div data-agent-build>
        <PlatformDemo />
      </div>
      <p className="mt-3 text-center text-xs text-gray-400">Telas reais da plataforma, com uma operação de exemplo.</p>
    </div>
  </section>
);

export default PlatformTour;
