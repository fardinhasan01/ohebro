import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { BadgePercent, Gift, Rocket, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useIsMobile } from '@/hooks/use-mobile';

const banners = [
  {
    title: 'Free delivery on selected orders',
    subtitle: 'Fast dispatch, premium packaging, and simple returns.',
    href: '/shop',
    icon: Rocket,
  },
  {
    title: 'Fresh weekly drops now live',
    subtitle: 'Discover new arrivals before they sell out.',
    href: '/shop?featured=true',
    icon: BadgePercent,
  },
  {
    title: 'Secure checkout and support',
    subtitle: 'Shop confidently with trusted payment flow.',
    href: '/checkout',
    icon: ShieldCheck,
  },
  {
    title: 'Gift-ready selections',
    subtitle: 'Curated picks made for birthdays and special occasions.',
    href: '/categories',
    icon: Gift,
  },
];

const TopBanner: React.FC = () => {
  const [active, setActive] = useState(0);
  const isMobile = useIsMobile();

  useEffect(() => {
    if (isMobile) return;
    const id = window.setInterval(() => {
      setActive((prev) => (prev + 1) % banners.length);
    }, 4200);
    return () => window.clearInterval(id);
  }, [isMobile]);

  const banner = banners[active];
  const Icon = banner.icon;

  return (
    <div className="top-banner-premium border-b border-white/10">
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-3 py-2 sm:px-6 lg:px-8">
        <div className="flex min-w-0 flex-1 items-center gap-3 text-[10px] font-black uppercase tracking-[0.24em] text-white/90 sm:tracking-[0.3em]">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/15 backdrop-blur-md">
            <Icon className="h-3.5 w-3.5" />
          </span>
          <span className="hidden sm:inline">NO.1 Sports Fashion in Bangladesh + imported quality + authentic products</span>
          <span className="sm:hidden">No.1 Sports Fashion in BD</span>
        </div>

        {isMobile ? (
          <Link to={banner.href} className="group flex min-w-0 flex-1 items-center gap-3 rounded-full bg-white/10 px-3 py-2 text-center backdrop-blur-md transition-all hover:bg-white/15 sm:px-4">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/15">
              <Icon className="h-4 w-4" />
            </span>
            <div className="min-w-0 text-left">
              <p className="text-[11px] font-semibold leading-tight text-white sm:text-sm">{banner.title}</p>
              <p className="text-[10px] text-white/70 sm:text-xs">{banner.subtitle}</p>
            </div>
          </Link>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={banner.title}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.3 }}
              className="flex min-w-0 flex-1 items-center justify-center"
            >
              <Link to={banner.href} className="group flex max-w-3xl min-w-0 items-center gap-3 rounded-full bg-white/10 px-3 py-2 text-center backdrop-blur-md transition-all hover:bg-white/15 sm:px-4">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/15">
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 text-left">
                  <p className="text-[11px] font-semibold leading-tight text-white sm:text-sm">{banner.title}</p>
                  <p className="text-[10px] text-white/70 sm:text-xs">{banner.subtitle}</p>
                </div>
              </Link>
            </motion.div>
          </AnimatePresence>
        )}

        <Button
          asChild
          variant="ghost"
          className="hidden rounded-full border border-white/15 bg-white/10 px-4 text-[10px] font-black uppercase tracking-[0.28em] text-white hover:bg-white/15 sm:inline-flex"
        >
          <Link to="/shop">Shop now</Link>
        </Button>
      </div>
    </div>
  );
};

export default TopBanner;
