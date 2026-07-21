import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Shirt, Sparkles, Wand2 } from 'lucide-react';

const categories = [
  {
    name: 'Retro',
    slug: 'Retro',
    image: '/category-england.jpg',
    secondaryImage: '/category-argentina.jpg',
    desc: 'Classic stripes',
    count: 18,
    icon: Wand2,
  },
  {
    name: 'Imported Retro',
    slug: 'Imported Retro',
    image: '/category-barcelona.jpg',
    secondaryImage: '/category-brazil-blue.jpg',
    desc: 'Legacy imports',
    count: 14,
    icon: Shirt,
  },
  {
    name: 'BD Premium',
    slug: 'BD Premium',
    image: '/category-argentina.jpg',
    secondaryImage: '/category-brazil-yellow.jpg',
    desc: 'Local premium picks',
    count: 26,
    icon: Sparkles,
  },
  {
    name: 'Imported Fan',
    slug: 'Imported Fan',
    image: '/category-spain.jpg',
    secondaryImage: '/category-brazil-blue.jpg',
    desc: 'Fan-favorite imports',
    count: 21,
    icon: Wand2,
  },
  {
    name: 'FAN Edition',
    slug: 'FAN Edition',
    image: '/category-brazil-yellow.jpg',
    secondaryImage: '/category-brazil-blue.jpg',
    desc: 'Everyday supporter kits',
    count: 30,
    icon: Shirt,
  },
  {
    name: 'Imported Player Edition',
    slug: 'Imported Player Edition',
    image: '/category-imported-player-edition.jpg',
    secondaryImage: '/category-spain.jpg',
    desc: 'Match-ready imports',
    count: 19,
    icon: Sparkles,
  },
];

const CategorySection: React.FC = () => {
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="section-label">Categories</p>
            <h2 className="section-title mt-3">Browse by collection</h2>
          </div>
          <p className="section-copy">
            Explore the store through curated category cards with premium imagery and quick access to each collection.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:grid-cols-3 sm:gap-4 xl:grid-cols-3">
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <div
                key={cat.name}
                className="group relative overflow-hidden rounded-[20px] border border-white/70 bg-white/80 shadow-[0_16px_45px_rgba(15,23,42,0.08)] backdrop-blur-xl sm:rounded-[30px]"
              >
                <Link
                  to={`/shop?category=${encodeURIComponent(cat.slug)}`}
                  className="relative block aspect-[3/4] overflow-hidden sm:aspect-[4/3]"
                >
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/78 via-slate-950/20 to-transparent" />

                  <div className="absolute left-2 top-2 rounded-full border border-white/15 bg-white/12 p-1.5 text-white backdrop-blur-md transition-transform duration-500 group-hover:scale-110 sm:left-5 sm:top-5 sm:p-3">
                    <Icon className="h-3.5 w-3.5 sm:h-5 sm:w-5" />
                  </div>

                  <div className="absolute bottom-0 left-0 right-0 p-2.5 sm:p-5">
                    <div className="space-y-1">
                      <p className="text-[8px] font-black uppercase tracking-[0.3em] text-emerald-100/90 sm:text-[10px] sm:tracking-[0.32em]">
                          {cat.desc}
                      </p>
                      <h3 className="text-sm font-black tracking-tight text-emerald-50 sm:text-2xl">{cat.name}</h3>
                    </div>
                  </div>

                  <div className="absolute bottom-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-emerald-950 shadow-lg transition-all duration-300 group-hover:translate-x-1 group-hover:bg-rose-600 group-hover:text-white sm:bottom-5 sm:right-5 sm:h-12 sm:w-12">
                    <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default CategorySection;
