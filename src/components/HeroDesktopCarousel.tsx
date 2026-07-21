import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, EffectFade, Pagination } from 'swiper/modules';
import type { Swiper as SwiperClass } from 'swiper';

import 'swiper/css';
import 'swiper/css/effect-fade';
import 'swiper/css/pagination';

type HeroSlide = {
  title: string;
  subtitle: string;
  image: string;
  badge: string;
  href: string;
};

const slides: HeroSlide[] = [
  {
    title: 'Exclusive products for you',
    subtitle: 'Premium quality gear inspired by your favourite teams and modern everyday style.',
    image: '/hero_player_new.jpg',
    badge: 'New drop',
    href: '/shop',
  },
  {
    title: 'Fresh additions every week',
    subtitle: 'Browse the newest arrivals with faster discovery and smoother checkout.',
    image: '/brand_story.jpg',
    badge: 'Latest',
    href: '/shop?featured=true',
  },
  {
    title: 'Smart essentials, elevated',
    subtitle: 'Accessories and tech picks presented in a premium storefront experience.',
    image: '/promo_banner.jpg',
    badge: 'Tech',
    href: '/shop?category=Phone%20Accessories',
  },
  {
    title: 'Clean silhouettes, bold style',
    subtitle: 'A polished collection for everyday wear, gifting, and elevated basics.',
    image: '/hero_player.jpg',
    badge: 'Style',
    href: '/shop?category=Misc',
  },
];

const tickerItems = [
  'new season',
  'limited edition',
  'premium drops',
  'free shipping',
  'fast checkout',
  'wishlist ready',
];

const HeroDesktopCarousel: React.FC = () => {
  const navigate = useNavigate();
  const [swiper, setSwiper] = useState<SwiperClass | null>(null);

  return (
    <div className="relative flex min-h-[300px] items-end justify-center lg:min-h-[720px]">
      <div className="absolute inset-0 rounded-[40px] bg-[radial-gradient(circle_at_center,rgba(255,96,113,0.22),transparent_36%)] blur-3xl" />

      <div className="relative w-full max-w-[540px]">
        <Swiper
          modules={[Autoplay, EffectFade, Pagination]}
          effect="fade"
          fadeEffect={{ crossFade: true }}
          loop
          autoplay={{ delay: 5000, disableOnInteraction: false, pauseOnMouseEnter: true }}
          pagination={{ clickable: true }}
          onSwiper={setSwiper}
          className="hero-red-swiper overflow-visible"
        >
          {slides.map((slide) => (
            <SwiperSlide key={slide.title}>
              <motion.div
                initial={{ opacity: 0.96 }}
                animate={{ opacity: 1 }}
                className="relative aspect-[4/5] min-h-[300px] overflow-hidden rounded-[26px] border border-white/10 bg-black/25 shadow-[0_30px_90px_rgba(0,0,0,0.35)] sm:aspect-[5/6] sm:min-h-[560px] sm:rounded-[36px] lg:min-h-[620px]"
              >
                <img
                  src={slide.image}
                  alt={slide.title}
                  className="absolute inset-0 h-full w-full object-cover object-center opacity-95"
                  loading={slide === slides[0] ? 'eager' : 'lazy'}
                  decoding="async"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-black/5 to-black/55" />

                <div className="absolute left-4 right-4 top-4 flex items-start justify-between gap-3 sm:left-6 sm:right-6 sm:top-6">
                  <div className="rounded-full bg-emerald-100 px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.28em] text-emerald-950 shadow-lg sm:px-4 sm:py-2 sm:text-[10px] sm:tracking-[0.3em]">
                    {slide.badge}
                  </div>
                  <div className="hidden items-center gap-2 sm:flex">
                    <button
                      type="button"
                      onClick={() => swiper?.slidePrev()}
                      className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white backdrop-blur-md transition-all hover:bg-white/20"
                      aria-label="Previous slide"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => swiper?.slideNext()}
                      className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white backdrop-blur-md transition-all hover:bg-white/20"
                      aria-label="Next slide"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </div>
                </div>

                <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6">
                  <div className="flex items-end justify-between gap-4">
                    <div className="max-w-[280px] space-y-1.5 sm:max-w-[340px] sm:space-y-2">
                      <p className="text-[9px] font-black uppercase tracking-[0.28em] text-white/55 sm:text-[10px] sm:tracking-[0.32em]">
                        Featured edit
                      </p>
                      <h2 className="text-lg font-black uppercase tracking-tight text-emerald-50 sm:text-3xl lg:text-4xl">
                        {slide.title}
                      </h2>
                    </div>

                    <div className="hidden rounded-[28px] bg-black/85 px-4 py-3 text-white shadow-2xl sm:block">
                      <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/45">
                        Starting from
                      </p>
                      <p className="mt-1 text-2xl font-black tracking-tight">1250Tk</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            </SwiperSlide>
          ))}
        </Swiper>

        <div className="mt-3 hidden rounded-full border border-white/10 bg-white/5 p-2 backdrop-blur-md sm:block">
          <div className="hero-red-ticker overflow-hidden">
            <div className="hero-red-ticker-track">
              {Array.from({ length: 3 }).map((_, loopIndex) => (
                <React.Fragment key={loopIndex}>
                  {tickerItems.map((item) => (
                    <span key={`${loopIndex}-${item}`} className="flex items-center gap-5 text-[10px] font-black uppercase tracking-[0.35em] text-white/65">
                      {item}
                      <span className="text-white/20">✦</span>
                    </span>
                  ))}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .hero-red-swiper .swiper-pagination {
          bottom: 20px !important;
        }
        .hero-red-swiper .swiper-pagination-bullet {
          width: 10px;
          height: 10px;
          background: rgba(255,255,255,0.35);
          opacity: 1;
          transition: transform 200ms ease, background 200ms ease;
        }
        .hero-red-swiper .swiper-pagination-bullet-active {
          background: #fff8ea;
          transform: scale(1.15);
        }
        .hero-red-ticker {
          white-space: nowrap;
          text-align: left;
        }
        .hero-red-ticker-track {
          display: inline-flex;
          gap: 2rem;
          min-width: max-content;
          animation: ticker-scroll 30s linear infinite;
          padding-left: 0;
        }
        .hero-red-ticker:hover .hero-red-ticker-track {
          animation-play-state: paused;
        }
        @keyframes ticker-scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
};

export default HeroDesktopCarousel;
