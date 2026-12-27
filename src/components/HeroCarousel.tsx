import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Play } from 'lucide-react';
import type { GameCategory, GameId, HeroSlide } from '../types/game';

interface HeroCarouselProps {
  slides: HeroSlide[];
  onPlayGame: (gameId: GameId) => void;
  onSelectCategory: (category: GameCategory) => void;
}

export function HeroCarousel({
  slides,
  onPlayGame,
  onSelectCategory,
}: HeroCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  const prevIndex = (activeIndex - 1 + slides.length) % slides.length;
  const nextIndex = (activeIndex + 1) % slides.length;
  const activeSlide = slides[activeIndex];
  const prevSlide = slides[prevIndex];
  const nextSlide = slides[nextIndex];

  const handleCta = (slide: HeroSlide) => {
    if (slide.targetGameId) {
      onPlayGame(slide.targetGameId);
    } else if (slide.targetCategory) {
      onSelectCategory(slide.targetCategory);
    }
  };

  return (
    <section
      className="relative w-full overflow-hidden py-5 md:py-7"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-label="Sorotan game gratis"
    >
      <div className="relative flex items-center justify-center gap-4 px-4 md:px-0">
        {/* Left peeking preview card (desktop only) */}
        <button
          type="button"
          onClick={() => setActiveIndex(prevIndex)}
          className="hidden xl:block relative w-44 2xl:w-56 h-[320px] rounded-2xl overflow-hidden shrink-0 border border-fuchsia-500/35 opacity-55 hover:opacity-80 transition-all duration-300 -ml-16 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400"
          aria-label={`Lihat banner ${prevSlide.headline}`}
        >
          <img
            src={prevSlide.image}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-right"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0D0419]/80 via-[#1D0736]/35 to-[#0D0419]/50" />
        </button>

        {/* Active Hero Banner */}
        <div className="relative w-full max-w-[1140px] h-[300px] sm:h-[340px] md:h-[380px] rounded-2xl overflow-hidden border border-fuchsia-400/45 shadow-[0_20px_70px_-15px_rgba(192,38,211,0.45)] shrink-0 bg-[#1B0833]">
          <img
            src={activeSlide.image}
            alt={`${activeSlide.headline} ${activeSlide.highlight}`}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center transition-opacity duration-300"
          />
          {/* Measured gradient scrim for crisp text legibility */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0E031D]/92 via-[#190633]/68 to-[#190633]/18" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0D0419]/80 via-transparent to-transparent" />

          <div className="absolute inset-0 flex flex-col justify-center px-6 sm:px-10 md:px-14 max-w-2xl">
            <p className="text-xs sm:text-sm font-medium text-fuchsia-200 tracking-wide mb-2">
              {activeSlide.kicker}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold leading-[1.08] text-white text-balance">
              {activeSlide.headline}
              <span className="block text-[#FACC15] mt-1">
                {activeSlide.highlight}
              </span>
            </h1>
            <p className="text-sm sm:text-base text-purple-100/90 mt-3 max-w-lg leading-relaxed line-clamp-2 sm:line-clamp-3">
              {activeSlide.subheadline}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => handleCta(activeSlide)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#C026D3] to-[#9333EA] hover:from-[#D946EF] hover:to-[#A855F7] text-white font-semibold text-sm shadow-lg shadow-fuchsia-700/35 transition-all duration-150 active:scale-[0.98] whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300"
              >
                <Play className="w-4 h-4 fill-current" />
                {activeSlide.ctaLabel}
              </button>
              <a
                href="#katalog-game"
                className="inline-flex items-center px-5 py-3 rounded-xl bg-[#1E0A38]/80 hover:bg-[#2C1050] text-purple-100 border border-fuchsia-400/35 font-semibold text-sm transition-colors whitespace-nowrap"
              >
                Jelajahi 12 Game
              </a>
            </div>
          </div>

          {/* Prev / Next arrows */}
          <button
            type="button"
            onClick={() => setActiveIndex(prevIndex)}
            aria-label="Slide sebelumnya"
            className="hidden sm:flex items-center justify-center w-10 h-10 rounded-full bg-[#120524]/70 hover:bg-[#9333EA] text-white border border-white/15 absolute left-3 top-1/2 -translate-y-1/2 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setActiveIndex(nextIndex)}
            aria-label="Slide berikutnya"
            className="hidden sm:flex items-center justify-center w-10 h-10 rounded-full bg-[#120524]/70 hover:bg-[#9333EA] text-white border border-white/15 absolute right-3 top-1/2 -translate-y-1/2 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Pagination dots */}
          <div className="absolute bottom-4 left-6 sm:left-10 md:left-14 flex items-center gap-2">
            {slides.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Tampilkan banner ${idx + 1}`}
                className={`h-2 rounded-full transition-all duration-200 cursor-pointer ${
                  idx === activeIndex
                    ? 'w-7 bg-[#FACC15]'
                    : 'w-2 bg-white/40 hover:bg-white/70'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Right peeking preview card (desktop only) */}
        <button
          type="button"
          onClick={() => setActiveIndex(nextIndex)}
          className="hidden xl:block relative w-44 2xl:w-56 h-[320px] rounded-2xl overflow-hidden shrink-0 border border-fuchsia-500/35 opacity-55 hover:opacity-80 transition-all duration-300 -mr-16 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400"
          aria-label={`Lihat banner ${nextSlide.headline}`}
        >
          <img
            src={nextSlide.image}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-left"
          />
          <div className="absolute inset-0 bg-gradient-to-l from-[#0D0419]/80 via-[#1D0736]/35 to-[#0D0419]/50" />
        </button>
      </div>
    </section>
  );
}
