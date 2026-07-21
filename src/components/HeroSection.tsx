import React, { Suspense } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useIsMobile } from '@/hooks/use-mobile';

const slides = [
  {
    eyebrow: 'Limited edition drops',
    title: 'Exclusive products for you',
    subtitle: 'Premium quality gear inspired by your favourite teams and modern everyday style.',
    image: '/hero_player_new.jpg',
    badge: 'New drop',
    cta: 'Shop now',
    href: '/shop',
  },
  {
    eyebrow: 'New arrivals',
    title: 'Fresh additions every week',
    subtitle: 'Browse the newest arrivals with faster discovery and smoother checkout.',
    image: '/brand_story.jpg',
    badge: 'Latest',
    cta: 'View new',
    href: '/shop?featured=true',
  },
  {
    eyebrow: 'Electronics',
    title: 'Smart essentials, elevated',
    subtitle: 'Accessories and tech picks presented in a premium storefront experience.',
    image: '/promo_banner.jpg',
    badge: 'Tech',
    cta: 'Browse tech',
    href: '/shop?category=Phone%20Accessories',
  },
  {
    eyebrow: 'Fashion',
    title: 'Clean silhouettes, bold style',
    subtitle: 'A polished collection for everyday wear, gifting, and elevated basics.',
    image: '/hero_player.jpg',
    badge: 'Style',
    cta: 'Explore style',
    href: '/shop?category=Misc',
  },
];

const heroTagline = 'NO.1 Sports Fashion in Bangladesh + imported quality + authentic products';
const HeroDesktopCarousel = React.lazy(() => import('./HeroDesktopCarousel'));

const HeroSection: React.FC = () => {
  const navigate = useNavigate();
  const isMobile = useIsMobile();

  if (isMobile) {
    const slide = slides[0];

    return (
      <section className="relative overflow-hidden bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.12),transparent_18%),radial-gradient(circle_at_70%_30%,rgba(255,255,255,0.06),transparent_22%),linear-gradient(135deg,#07150f_0%,#123526_42%,#2f140f_100%)] pt-14 text-white sm:pt-24">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.08)_25%,transparent_25%,transparent_50%,rgba(255,255,255,0.08)_50%,rgba(255,255,255,0.08)_75%,transparent_75%,transparent)] bg-[length:42px_42px]" />
        </div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-5 py-4 lg:grid-cols-[1.05fr_0.95fr] lg:py-10">
            <div className="space-y-4 lg:pr-2">
              <div className="flex items-center gap-3 pb-1 sm:gap-4">
                <img
                  src="/logo.png"
                  alt="OheBRO logo"
                  className="h-11 w-11 rounded-2xl border border-white/10 object-cover shadow-[0_14px_40px_rgba(0,0,0,0.24)] sm:h-14 sm:w-14"
                />
                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.32em] text-white/45 sm:text-[10px] sm:tracking-[0.38em]">
                    Premium store
                  </p>
                  <h2 className="bg-gradient-to-r from-emerald-200 via-white to-amber-200 bg-clip-text text-2xl font-black italic tracking-[0.22em] text-transparent sm:text-4xl">
                    OheBRO
                  </h2>
                </div>
              </div>

              <p className="max-w-2xl text-[9px] font-black uppercase tracking-[0.3em] text-white/60 sm:text-sm sm:tracking-[0.36em]">
                {heroTagline}
              </p>

              <h1 className="max-w-3xl text-3xl font-black uppercase leading-[0.9] tracking-tight sm:text-6xl lg:text-[7.5rem]">
                <span className="block text-emerald-200 drop-shadow-[0_12px_40px_rgba(0,0,0,0.35)]">
                  Exclusive
                </span>
                <span className="block text-rose-200" style={{ WebkitTextStroke: '1.5px rgba(220, 252, 231, 0.95)' }}>
                  products
                </span>
                <span className="block text-emerald-200 drop-shadow-[0_12px_40px_rgba(0,0,0,0.35)]">
                  for you
                </span>
              </h1>

              <p className="max-w-xl text-sm leading-7 text-white/72 sm:text-base">
                Smooth browsing, fast checkout, and a premium collection curated for mobile shoppers.
              </p>

              <div className="flex gap-3 pt-2">
                <Button
                  onClick={() => navigate('/shop')}
                  className="h-11 rounded-full bg-white px-5 text-sm font-semibold text-slate-950 transition-all active:scale-[0.99]"
                >
                  Shop now
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  onClick={() => navigate('/categories')}
                  className="h-11 rounded-full border-white/15 bg-white/5 px-5 text-sm font-semibold text-white transition-all active:scale-[0.99]"
                >
                  Categories
                </Button>
              </div>
            </div>

            <div className="relative flex min-h-[320px] items-end justify-center">
              <div className="absolute inset-0 rounded-[40px] bg-[radial-gradient(circle_at_center,rgba(255,96,113,0.22),transparent_36%)] blur-3xl" />
              <div className="relative w-full max-w-[420px] overflow-hidden rounded-[28px] border border-white/10 bg-black/25 shadow-[0_30px_90px_rgba(0,0,0,0.35)]">
                <img
                  src={slide.image}
                  alt={slide.title}
                  className="aspect-[4/5] h-full w-full object-cover object-center"
                  loading="eager"
                  decoding="async"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-black/5 to-black/55" />
                <div className="absolute left-4 right-4 bottom-4 rounded-[24px] border border-white/10 bg-black/50 p-4 backdrop-blur-md">
                  <p className="text-[9px] font-black uppercase tracking-[0.28em] text-white/55">
                    {slide.badge}
                  </p>
                  <h2 className="mt-1 text-xl font-black uppercase tracking-tight text-emerald-50">
                    {slide.title}
                  </h2>
                  <p className="mt-2 text-xs leading-5 text-white/70">
                    {slide.subtitle}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="relative overflow-hidden bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.12),transparent_18%),radial-gradient(circle_at_70%_30%,rgba(255,255,255,0.06),transparent_22%),linear-gradient(135deg,#07150f_0%,#123526_42%,#2f140f_100%)] pt-14 text-white sm:pt-24">
      <div className="absolute inset-0 opacity-20">
        <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.08)_25%,transparent_25%,transparent_50%,rgba(255,255,255,0.08)_50%,rgba(255,255,255,0.08)_75%,transparent_75%,transparent)] bg-[length:42px_42px]" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid min-h-[calc(68svh-4rem)] items-center gap-5 py-4 sm:min-h-[calc(100svh-6rem)] lg:grid-cols-[1.05fr_0.95fr] lg:py-10">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-4 lg:pr-2"
          >
            <div className="flex items-center gap-3 pb-1 sm:gap-4">
              <img
                src="/logo.png"
                alt="OheBRO logo"
                className="h-11 w-11 rounded-2xl border border-white/10 object-cover shadow-[0_14px_40px_rgba(0,0,0,0.24)] sm:h-14 sm:w-14"
              />
              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.32em] text-white/45 sm:text-[10px] sm:tracking-[0.38em]">
                  Premium store
                </p>
                <h2 className="bg-gradient-to-r from-emerald-200 via-white to-amber-200 bg-clip-text text-2xl font-black italic tracking-[0.22em] text-transparent sm:text-4xl">
                  OheBRO
                </h2>
              </div>
            </div>

            <p className="max-w-2xl text-[9px] font-black uppercase tracking-[0.3em] text-white/60 sm:text-sm sm:tracking-[0.36em]">
              {heroTagline}
            </p>

            <h1 className="max-w-3xl text-3xl font-black uppercase leading-[0.9] tracking-tight sm:text-6xl lg:text-[7.5rem]">
              <span className="block text-emerald-200 drop-shadow-[0_12px_40px_rgba(0,0,0,0.35)]">
                Exclusive
              </span>
              <span className="block text-rose-200" style={{ WebkitTextStroke: '1.5px rgba(220, 252, 231, 0.95)' }}>
                products
              </span>
              <span className="block text-emerald-200 drop-shadow-[0_12px_40px_rgba(0,0,0,0.35)]">
                for you
              </span>
            </h1>

            <div className="hidden max-w-md grid-cols-2 gap-4 pt-4 sm:grid sm:grid-cols-3 sm:gap-6">
              {[
                { value: '200+', label: 'Styles' },
                { value: '50+', label: 'Teams' },
                { value: '4.9★', label: 'Rating' },
              ].map((stat) => (
                <div key={stat.label}>
                  <div className="text-2xl font-black leading-none text-[#fff8ea] sm:text-3xl">{stat.value}</div>
                  <p className="mt-2 text-[9px] font-black uppercase tracking-[0.3em] text-white/45">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>

          <Suspense fallback={<div className="min-h-[300px] lg:min-h-[720px]" />}>
            <HeroDesktopCarousel />
          </Suspense>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
