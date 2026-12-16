import { Star } from "lucide-react";
import { testimonials } from "./Testimonials";

const TestimonialsGrid = () => (
  <section id="depoimentos" className="relative bg-gray-50/60">
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary sm:text-sm">Depoimentos</span>
        <h2 data-agent-type className="mt-5 text-3xl font-semibold leading-[1.1] tracking-tight text-gray-900 sm:text-4xl md:text-5xl">
          Quem usa conta melhor que a gente
        </h2>
      </div>

      <div className="mt-12 grid gap-4 md:grid-cols-3">
        {testimonials.map((t, i) => (
          <figure key={t.id} data-agent-build className="flex flex-col rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex gap-0.5" aria-label={`${t.rating} de 5 estrelas`}>
              {Array.from({ length: 5 }).map((_, k) => (
                <Star key={k} className={`h-4 w-4 ${k < t.rating ? "fill-yellow-500 text-yellow-500" : "text-gray-300"}`} />
              ))}
            </div>
            <blockquote
              {...(i === 0
                ? { "data-guide": "Repara que os três falam de trazer de volta quem quase comprou. É um ótimo lugar pra começar." }
                : {})}
              className="mt-4 flex-1 text-[15px] leading-relaxed text-gray-700"
            >
              "{t.content}"
            </blockquote>
            <figcaption className="mt-5 flex items-center gap-3 border-t border-gray-100 pt-4">
              <img src={t.image} alt={t.name} className="h-10 w-10 rounded-full border border-gray-100 object-cover" loading="lazy" />
              <div>
                <p className="text-sm font-semibold text-gray-900">{t.name}</p>
                <p className="text-xs text-gray-500">{t.role}</p>
              </div>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  </section>
);

export default TestimonialsGrid;
