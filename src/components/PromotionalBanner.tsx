import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { Button } from './ui/button';

const perks = [
  { label: 'Secure checkout', icon: ShieldCheck },
  { label: 'Express dispatch', icon: Truck },
  { label: 'Curated selection', icon: Sparkles },
];

const PromotionalBanner: React.FC = () => {
  const navigate = useNavigate();

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 28, filter: 'blur(10px)' }}
        whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        viewport={{ once: true, amount: 0.18 }}
        transition={{ duration: 0.7 }}
        className="premium-card-dark relative overflow-hidden rounded-[34px] border-white/10 p-6 sm:p-8 lg:p-10"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(16,185,129,0.18),_transparent_30%),radial-gradient(circle_at_bottom_left,_rgba(212,175,55,0.12),_transparent_28%)]" />

        <div className="relative grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div className="space-y-4">
            <p className="section-label text-white/55">Luxury shopping experience</p>
            <h2 className="max-w-2xl text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-5xl">
              Curated drops, polished presentation, and a faster path to checkout.
            </h2>
            <p className="max-w-xl text-sm leading-7 text-white/70 sm:text-base">
              Built to feel premium without getting in the way of shopping. Fast loading, refined surfaces, and responsive interactions on every screen.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              {perks.map(({ label, icon: Icon }) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-xs font-semibold text-white/80 backdrop-blur-md"
                >
                  <Icon className="h-3.5 w-3.5 text-emerald-400" />
                  {label}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-col items-start gap-4 rounded-[30px] border border-white/10 bg-white/5 p-5 backdrop-blur-md">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-slate-950 shadow-lg">
                <Sparkles className="h-5 w-5 text-emerald-500" />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.32em] text-white/45">
                  This week's highlight
                </p>
                <h3 className="text-xl font-black tracking-tight text-white">Fresh drops every week</h3>
              </div>
            </div>

            <div className="grid w-full grid-cols-2 gap-3">
              <div className="rounded-[24px] border border-white/10 bg-white/5 p-4">
                <p className="text-[10px] font-black uppercase tracking-[0.28em] text-white/40">Top sale</p>
                <p className="mt-1 text-2xl font-black text-white">40%</p>
                <p className="text-xs text-white/60">off selected items</p>
              </div>
              <div className="rounded-[24px] border border-white/10 bg-white/5 p-4">
                <p className="text-[10px] font-black uppercase tracking-[0.28em] text-white/40">Shipping</p>
                <p className="mt-1 text-2xl font-black text-white">24h</p>
                <p className="text-xs text-white/60">dispatch in Dhaka</p>
              </div>
            </div>

            <Button
              onClick={() => navigate('/shop')}
              className="mt-2 h-12 rounded-full bg-white px-5 text-sm font-semibold text-slate-950 transition-all hover:-translate-y-0.5 hover:bg-slate-100"
            >
              Explore collection
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </motion.div>
    </section>
  );
};

export default PromotionalBanner;
