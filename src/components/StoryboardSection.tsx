import { Leaf } from "lucide-react";
import type { SceneItem } from "../data/commercial";
import { formatTimecode } from "../data/commercial";

interface StoryboardSectionProps {
  scenes: SceneItem[];
  currentTime: number;
  onSelectScene: (startSec: number) => void;
  onUpdateSceneKicker: (sceneId: string, kicker: string) => void;
}

export function StoryboardSection({
  scenes,
  currentTime,
  onSelectScene,
  onUpdateSceneKicker,
}: StoryboardSectionProps) {
  return (
    <section
      id="cenas"
      className="mx-auto w-full max-w-[1200px] border-t border-[#D8E0D6] px-6 py-16 lg:px-10"
    >
      <div className="mb-10 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="mb-2 text-xs font-medium tracking-[0.14em] text-[#4A5D54] uppercase">
            Estrutura Narrativa
          </p>
          <h2 className="font-display text-3xl font-semibold tracking-tight text-[#111D18] sm:text-4xl">
            Sequência das 7 cenas
          </h2>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-[#4A5D54]">
          Clique em qualquer plano para saltar imediatamente para esse momento do
          anúncio ou personalize o título discreto exibido no canto superior.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {scenes.map((scene) => {
          const isActive =
            currentTime >= scene.startSec &&
            (scene.order === scenes.length
              ? currentTime <= scene.endSec
              : currentTime < scene.endSec);

          return (
            <article
              key={scene.id}
              className="group flex flex-col"
            >
              <button
                type="button"
                onClick={() => onSelectScene(scene.startSec)}
                className={`relative mb-3 aspect-[16/9] w-full overflow-hidden rounded-lg border text-left transition-all duration-200 ${
                  isActive
                    ? "border-[#0F3D2E] ring-2 ring-[#0F3D2E]/20"
                    : "border-[#D8E0D6] hover:border-[#4A5D54]"
                }`}
              >
                {scene.isOutro ? (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-[#0F3D2E] px-4 text-center">
                    <span className="text-[9px] tracking-[0.22em] text-[#C8A96A]">
                      PROJECTO
                    </span>
                    <span className="font-display text-xl font-semibold tracking-[0.06em] text-[#F7F8F5]">
                      CORPO LEVE
                    </span>
                    <span className="mt-1.5 h-[1px] w-10 bg-[#C8A96A]/70" />
                    <span className="mt-1.5 text-[10px] text-[#DCE6DF]">
                      A sua transformação começa hoje!
                    </span>
                  </div>
                ) : scene.imageUrl ? (
                  <img
                    src={scene.imageUrl}
                    alt={scene.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[#0F3D2E] text-[#C8A96A]">
                    <Leaf className="h-6 w-6" />
                  </div>
                )}
              </button>

              <div className="flex items-center gap-2 font-mono text-[11px] text-[#4A5D54] tabular-nums">
                <span>
                  {formatTimecode(scene.startSec)}–{formatTimecode(scene.endSec)}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-sans">{scene.motionLabel}</span>
              </div>

              <h3 className="mt-1.5 text-[15px] font-semibold leading-snug text-[#111D18]">
                {String(scene.order).padStart(2, "0")}. {scene.title}
              </h3>

              {!scene.isOutro ? (
                <label className="mt-2.5 block">
                  <span className="sr-only">Legenda do canto para cena {scene.order}</span>
                  <input
                    type="text"
                    value={scene.kicker}
                    maxLength={32}
                    onChange={(e) => onUpdateSceneKicker(scene.id, e.target.value)}
                    className="w-full border-b border-[#D8E0D6] bg-transparent py-1 text-xs text-[#4A5D54] transition-colors focus:border-[#0F3D2E] focus:text-[#111D18] focus:outline-none"
                  />
                </label>
              ) : (
                <p className="mt-2 text-xs text-[#4A5D54]">
                  Fundo verde floresta com assinatura em dourado suave.
                </p>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
