export function BrandOutroShowcase() {
  const pillars = [
    {
      index: "01",
      title: "Alimentação equilibrada",
      body: "Receitas reais, combinações práticas e orientação nutricional pensadas para sustentar resultados sem extremos.",
    },
    {
      index: "02",
      title: "Movimento para todos os corpos",
      body: "Treinos acessíveis, caminhadas e mobilidade respeitando o ritmo de homens e mulheres com diferentes tipos de corpo.",
    },
    {
      index: "03",
      title: "Autoestima e qualidade de vida",
      body: "Hábitos consistentes de hidratação, descanso e cuidado pessoal que transformam energia, confiança e bem-estar.",
    },
  ];

  return (
    <section
      id="marca"
      className="mx-auto w-full max-w-[1200px] border-t border-[#D8E0D6] px-6 py-16 lg:px-10"
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
        {/* Signature Green End Card Preview */}
        <div className="relative flex min-h-[340px] flex-col items-center justify-center overflow-hidden rounded-xl bg-[#0F3D2E] px-8 py-14 text-center lg:col-span-6">
          {/* Architectural inner border */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-5 border border-[#C8A96A]/35"
          />

          {/* Minimalist leaf emblem SVG */}
          <svg
            width="44"
            height="44"
            viewBox="0 0 48 48"
            fill="none"
            aria-hidden="true"
            className="mb-5 text-[#C8A96A]"
          >
            <circle cx="24" cy="24" r="21" stroke="currentColor" strokeWidth="1.5" />
            <path
              d="M15 32C22 14 33 16 33 16C33 16 31 28 15 32Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M16 31C22 25 26 21 30 19"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
          </svg>

          <p className="text-xs font-medium tracking-[0.28em] text-[#C8A96A]">
            PROJECTO
          </p>
          <p className="font-display mt-1 text-[clamp(2.2rem,3.6vw,3.3rem)] leading-none font-semibold tracking-[0.08em] text-[#F7F8F5]">
            CORPO LEVE
          </p>

          <div
            aria-hidden="true"
            className="my-6 h-[1px] w-28 bg-[#C8A96A]/80"
          />

          <p className="text-[15px] tracking-wide text-[#E5ECE7]">
            A sua transformação começa hoje!
          </p>
        </div>

        {/* Brand Pillars */}
        <div className="flex flex-col justify-between gap-8 lg:col-span-6 lg:pl-4">
          <div>
            <p className="mb-2 text-xs font-medium tracking-[0.14em] text-[#4A5D54] uppercase">
              Identidade da Campanha
            </p>
            <h2
              className="font-display text-3xl font-semibold tracking-tight text-[#111D18] sm:text-4xl"
              style={{ textWrap: "balance" }}
            >
              Direção visual moderna, realista e humana
            </h2>
            <p className="mt-3 max-w-[54ch] text-[15px] leading-relaxed text-[#4A5D54]">
              Cada enquadramento valoriza tons verdes orgânicos, luz natural e
              protagonistas reais, culminando no encerramento oficial sobre fundo
              verde floresta.
            </p>
          </div>

          <div className="divide-y divide-[#D8E0D6] border-t border-b border-[#D8E0D6]">
            {pillars.map((pillar) => (
              <div key={pillar.index} className="py-5">
                <h3 className="text-[15px] font-semibold text-[#111D18]">
                  {pillar.index}. {pillar.title}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-[#4A5D54]">
                  {pillar.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
