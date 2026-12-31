import React, { useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Leaf,
  Lightbulb,
  Sprout,
  Compass,
  Utensils,
  Heart,
  LayoutGrid,
  BookOpen,
} from 'lucide-react';
import { BRAND, IMAGES, STORY_SCENES, StoryScene } from '../../data/prakritiCatalog';
import { usePersistentState, warmResponsiveImage } from '../../utils/storageAndCache';
import { CachedImage } from './CachedImage';

const STEP_ICONS = [Leaf, Lightbulb, Sprout, Compass, Utensils, Heart];

const SceneVisual: React.FC<{ scene: StoryScene; large?: boolean }> = ({
  scene,
  large = false,
}) => {
  return (
    <div
      className={`relative w-full overflow-hidden rounded-xl sm:rounded-2xl border border-[#E2D5BE] bg-[#F3EAD7] aspect-[16/9] ${
        large ? 'shadow-[0_12px_28px_rgba(38,58,27,0.10)]' : ''
      }`}
    >
      <CachedImage
        src={scene.illustration}
        alt={scene.illustrationAlt}
        sizes={large ? '(max-width: 1024px) 100vw, 58vw' : '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw'}
        className={`h-full w-full object-cover object-center transition-transform duration-300 ${
          large ? '' : 'group-hover:scale-[1.03]'
        }`}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-12 sm:h-16 bg-gradient-to-t from-[#1E2F15]/50 via-[#1E2F15]/10 to-transparent"
      />
      <span className="absolute bottom-2.5 left-3 font-numeric text-[10.5px] sm:text-[11px] font-medium tracking-wider text-[#FBF7EE] drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)]">
        Scene 0{scene.number} · {scene.label}
      </span>
    </div>
  );
};

export const ComicStorySection: React.FC = () => {
  const [activeIdx, setActiveIdx] = usePersistentState<number>('story_scene_idx', 0);
  const [viewMode, setViewMode] = usePersistentState<'interactive' | 'grid'>(
    'story_view_mode',
    'interactive'
  );

  const safeIdx = activeIdx >= 0 && activeIdx < STORY_SCENES.length ? activeIdx : 0;
  const current = STORY_SCENES[safeIdx];

  // Warm only the adjacent scenes at responsive width for instant Next/Prev switching
  useEffect(() => {
    const targetWidth = window.innerWidth < 1024 ? window.innerWidth : 780;
    const prevIdx = safeIdx <= 0 ? STORY_SCENES.length - 1 : safeIdx - 1;
    const nextIdx = safeIdx >= STORY_SCENES.length - 1 ? 0 : safeIdx + 1;
    warmResponsiveImage(STORY_SCENES[nextIdx].illustration, targetWidth);
    warmResponsiveImage(STORY_SCENES[prevIdx].illustration, targetWidth);
  }, [safeIdx]);

  const handlePrev = () =>
    setActiveIdx((i) => (i <= 0 ? STORY_SCENES.length - 1 : i - 1));
  const handleNext = () =>
    setActiveIdx((i) => (i >= STORY_SCENES.length - 1 ? 0 : i + 1));

  return (
    <section
      id="our-story"
      className="relative border-t border-b border-[#E2D5BE] parchment-surface overflow-hidden [content-visibility:auto] [contain-intrinsic-size:auto_760px]"
    >
      {/* FULL-FRAME UNCROPPED STORY BANNER */}
      <div className="mx-auto max-w-[1440px] bg-[#F6EFE1]">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left Editorial Column */}
          <div className="relative z-10 lg:col-span-5 flex flex-col justify-center px-4 sm:px-6 lg:pl-16 lg:pr-8 pt-7 pb-4 sm:py-12 lg:py-16 lg:pb-24">
            <p className="font-numeric text-[10.5px] sm:text-[11px] tracking-[0.16em] text-[#6E4F33] mb-1.5 sm:mb-2">
              Traditional · Innovative · Everyday Kitchens
            </p>
            <div className="h-px w-20 sm:w-36 bg-[#C88A1E]/60 mb-3 sm:mb-5" />
            <h2 className="font-editorial text-[1.9rem] sm:text-[3.1rem] lg:text-[3.25rem] leading-[1.06] font-semibold text-[#263A1B] text-balance">
              The Roots of a New Beginning
            </h2>
            <p className="mt-2.5 sm:mt-3 text-[13.5px] sm:text-[15.5px] leading-[1.52] text-[#3B4232] max-w-md">
              A six-scene illustrated journey from grandmother’s kitchen to CV’s polyhouse — exploring soil, grow bags, hydroponic trials, and rare black turmeric.
            </p>
            <div className="mt-4 sm:mt-7 flex flex-wrap items-center gap-2.5 sm:gap-3">
              <a
                href="#story-reader"
                onClick={() => setViewMode('interactive')}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#263A1B] px-5 sm:px-6 py-2.5 text-[13px] sm:text-[13.5px] font-medium text-[#FBF7EE] hover:bg-[#324A24] transition-colors whitespace-nowrap shrink-0"
              >
                <BookOpen className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                <span>Explore Story</span>
              </a>
              <button
                type="button"
                onClick={() =>
                  setViewMode((m) => (m === 'interactive' ? 'grid' : 'interactive'))
                }
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#263A1B]/35 bg-[#FBF7EE] px-4 sm:px-5 py-2.5 text-[12.5px] sm:text-[13px] font-medium text-[#263A1B] hover:bg-[#F3EAD7] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <LayoutGrid className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                <span>
                  {viewMode === 'interactive' ? 'All 6 Scenes' : 'Scene Reader'}
                </span>
              </button>
            </div>
          </div>

          {/* Right Full-Frame Illustrated Art — exact 16:9 ratio, zero clipping */}
          <div className="relative lg:col-span-7 flex items-center px-4 sm:px-6 lg:px-0 lg:pr-10 pb-5 sm:pb-14 lg:py-10 lg:pb-20">
            <div className="relative w-full aspect-[16/9] overflow-hidden rounded-xl sm:rounded-2xl border border-[#DFD1B7] bg-[#F3EAD7] sm:shadow-[0_14px_34px_rgba(38,58,27,0.12)]">
              <CachedImage
                src={IMAGES.story05}
                alt="Illustrated Kerala heritage kitchen gathering grandmother, two cousins, and hydroponics mentor CV around a wooden table of turmeric, black turmeric, peppercorns, cardamom, and warm herbal tea"
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="h-full w-full object-cover object-center"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 6-STEP JOURNEY BAR — sits cleanly below banner on mobile (no overlap), floats on sm+ desktop */}
      <div className="relative z-20 mx-auto max-w-[1220px] px-4 sm:px-6 pt-3 sm:pt-0 sm:-mt-11">
        <div className="border-y border-[#E5D7BE] py-2 sm:rounded-full sm:border sm:border-[#E5D7BE] sm:bg-[#FBF7EE] sm:shadow-[0_10px_28px_rgba(38,58,27,0.10)] sm:px-5 sm:py-3.5">
          <div className="flex overflow-x-auto no-scrollbar gap-2 sm:gap-0 sm:grid sm:grid-cols-3 lg:grid-cols-6 sm:divide-x sm:divide-[#E5D7BE]">
            {STORY_SCENES.map((scene, idx) => {
              const isActive = idx === safeIdx;
              const Icon = STEP_ICONS[idx] || Leaf;
              return (
                <button
                  key={scene.number}
                  type="button"
                  onClick={() => {
                    setActiveIdx(idx);
                    setViewMode('interactive');
                    document
                      .getElementById('story-reader')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={`flex shrink-0 flex-row sm:flex-col items-center justify-center gap-1.5 sm:gap-1 px-3 sm:px-2 py-1.5 sm:py-2 text-center rounded-full sm:rounded-none transition-colors cursor-pointer whitespace-nowrap sm:whitespace-normal ${
                    isActive
                      ? 'text-[#FBF7EE] bg-[#263A1B] sm:text-[#263A1B] sm:bg-transparent'
                      : 'text-[#5D5A4F] bg-[#F3EAD7]/55 sm:bg-transparent hover:text-[#263A1B]'
                  }`}
                >
                  <span
                    className={`inline-flex h-6 w-6 sm:h-8 sm:w-8 items-center justify-center rounded-full shrink-0 transition-colors ${
                      isActive
                        ? 'bg-[#E9C982]/20 text-[#E9C982] sm:bg-[#263A1B] sm:text-[#E9C982]'
                        : 'bg-[#F3EAD7] text-[#4E603B]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                  </span>
                  <span className="text-[11.5px] sm:text-[12px] font-medium leading-[1.2]">
                    {scene.number}. {scene.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* INTERACTIVE 6-SCENE READER & ALL-SCENES GALLERY */}
      <div
        id="story-reader"
        className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10 py-6 sm:py-16"
      >
        {viewMode === 'interactive' ? (
          <div className="space-y-5 sm:space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-center">
              <div className="lg:col-span-7">
                <SceneVisual scene={current} large />
              </div>

              <div className="lg:col-span-5 flex flex-col justify-between sm:rounded-2xl sm:border sm:border-[#E2D5BE] sm:bg-[#FBF7EE] px-0.5 pt-1 sm:p-7 sm:shadow-[0_8px_24px_rgba(38,58,27,0.05)]">
                <div>
                  <p className="font-numeric text-[10.5px] sm:text-[11px] tracking-[0.12em] text-[#6E4F33] mb-1.5">
                    Scene 0{current.number} of 06 · {current.subtitle}
                  </p>
                  <h3 className="font-editorial text-[1.6rem] sm:text-[2rem] leading-[1.15] font-semibold text-[#263A1B] mb-2 text-balance">
                    {current.title}
                  </h3>
                  <p className="text-[13.5px] sm:text-[15px] leading-[1.58] text-[#4B4E42] mb-4">
                    {current.caption}
                  </p>

                  <div className="space-y-3 border-t border-[#E2D5BE] pt-4">
                    {current.dialogue.map((line, i) => (
                      <div
                        key={i}
                        className="border-l-2 border-[#C88A1E]/70 pl-3.5 py-0.5"
                      >
                        <p className="font-numeric text-[10px] font-medium uppercase tracking-[0.1em] text-[#6A2C2E] mb-0.5">
                          {line.speaker}
                        </p>
                        <p className="font-editorial italic text-[16.5px] sm:text-[17.5px] leading-[1.35] text-[#263A1B]">
                          &ldquo;{line.text}&rdquo;
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-[#E2D5BE] flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={handlePrev}
                    className="inline-flex min-h-[42px] items-center gap-1 rounded-full border border-[#D8C9AE] px-4 py-2 text-[13px] font-medium text-[#263A1B] hover:bg-[#F3EAD7] cursor-pointer transition-colors whitespace-nowrap shrink-0"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Prev</span>
                  </button>
                  <span className="font-numeric text-[11.5px] text-[#6E685B] tabular-nums">
                    0{current.number} / 06
                  </span>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex min-h-[42px] items-center gap-1 rounded-full bg-[#263A1B] px-5 py-2 text-[13px] font-medium text-[#FBF7EE] hover:bg-[#324A24] cursor-pointer transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {/* Compact horizontal filmstrip on mobile, 6-column row on desktop */}
            <div className="flex overflow-x-auto no-scrollbar gap-2.5 pb-1 lg:grid lg:grid-cols-6 lg:gap-3">
              {STORY_SCENES.map((scene, idx) => {
                const isActive = idx === safeIdx;
                return (
                  <button
                    key={scene.number}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    aria-label={`Jump to Scene ${scene.number}: ${scene.title}`}
                    className={`group shrink-0 w-32 sm:w-36 lg:w-auto text-left rounded-xl p-1.5 transition-colors cursor-pointer border ${
                      isActive
                        ? 'border-[#263A1B] bg-[#FBF7EE] shadow-sm'
                        : 'border-[#E2D5BE] bg-[#FBF7EE]/60 hover:border-[#C88A1E]'
                    }`}
                  >
                    <div className="aspect-[16/9] w-full overflow-hidden rounded-lg bg-[#F3EAD7]">
                      <CachedImage
                        src={scene.illustration}
                        alt=""
                        decorative
                        sizes="150px"
                        className="h-full w-full object-cover object-center transition-transform duration-200 group-hover:scale-[1.04]"
                      />
                    </div>
                    <p
                      className={`mt-1 px-0.5 text-[11px] leading-tight truncate ${
                        isActive
                          ? 'font-semibold text-[#263A1B]'
                          : 'font-medium text-[#5D5A4F]'
                      }`}
                    >
                      {scene.number}. {scene.label}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {STORY_SCENES.map((scene, idx) => (
              <article
                key={scene.number}
                onClick={() => {
                  setActiveIdx(idx);
                  setViewMode('interactive');
                }}
                className="group cursor-pointer rounded-2xl border border-[#E2D5BE] bg-[#FBF7EE] p-3.5 sm:p-4 flex flex-col hover:border-[#C88A1E] transition-transform transition-colors hover:-translate-y-0.5"
              >
                <SceneVisual scene={scene} />
                <div className="pt-3 px-0.5 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="font-numeric text-[10.5px] text-[#6E4F33] mb-0.5">
                      Scene 0{scene.number} · {scene.subtitle}
                    </p>
                    <h3 className="font-editorial text-[1.35rem] font-semibold text-[#263A1B] mb-1">
                      {scene.title}
                    </h3>
                    <p className="text-[13px] leading-[1.5] text-[#4B4E42] line-clamp-3">
                      {scene.caption}
                    </p>
                  </div>
                  <p className="mt-2.5 pt-2.5 border-t border-[#E2D5BE] font-editorial italic text-[14.5px] text-[#263A1B] line-clamp-2">
                    &ldquo;{scene.dialogue[0].text}&rdquo;
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Signature Closing Quote */}
        <blockquote className="mt-8 sm:mt-14 pt-6 sm:pt-10 border-t border-[#D8C9AE] text-center max-w-3xl mx-auto">
          <p className="font-editorial italic text-[1.32rem] sm:text-[2.15rem] leading-[1.3] text-[#263A1B] text-balance">
            &ldquo;{BRAND.storyEnding}&rdquo;
          </p>
          <footer className="mt-2 font-numeric text-[10px] sm:text-[11px] tracking-[0.14em] text-[#6E4F33]">
            {BRAND.name} · {BRAND.tagline}
          </footer>
        </blockquote>
      </div>
    </section>
  );
};
