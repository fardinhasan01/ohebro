import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { onValue, ref } from 'firebase/database';
import { motion } from 'framer-motion';
import CountUp from 'react-countup';
import { Star, Quote, ShieldCheck, Trophy, Sparkles, ShoppingBag } from 'lucide-react';
import { useInView } from 'react-intersection-observer';

import ProductCard, { Product } from '@/components/ProductCard';
import ProductDetailModal from '@/components/ProductDetailModal';
import HeroSection from '@/components/HeroSection';
import CategorySection from '@/components/CategorySection';
import Footer from '@/components/Footer';
import SectionReveal from '@/components/SectionReveal';
import { useCart } from '@/context/CartContext';
import { useRecentlyViewed } from '@/hooks/useRecentlyViewed';
import { useToast } from '@/hooks/use-toast';
import { database } from '@/lib/firebase';
import { snapshotToArray } from '@/lib/rtdb';

const testimonials = [
  {
    name: 'Arafat Islam',
    role: 'Frequent shopper',
    comment:
      'The shopping experience feels polished and trustworthy. Everything loads quickly and the product cards look fantastic.',
  },
  {
    name: 'Mahima Akter',
    role: 'Gift buyer',
    comment:
      'The new layout makes it so much easier to browse, compare, and checkout. It feels like a premium brand now.',
  },
  {
    name: 'Tanvir Hasan',
    role: 'Tech enthusiast',
    comment:
      'Clean design, smooth interactions, and a really nice product presentation. The mobile experience is especially strong.',
  },
];

const Index: React.FC = () => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { toast } = useToast();
  const { recent, addRecent } = useRecentlyViewed();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const { ref: statsRef, inView: statsInView } = useInView({
    triggerOnce: true,
    threshold: 0.12,
  });

  const stats = [
    { value: 500, suffix: '+', label: 'Premium products', accent: 'from-emerald-500 to-teal-400' },
    { value: 15, suffix: 'K+', label: 'Happy customers', accent: 'from-rose-500 to-orange-400' },
    { value: 10, suffix: '/10', label: 'Average rating', accent: 'from-slate-950 to-slate-700' },
  ];

  useEffect(() => {
    const productsRef = ref(database, 'products');
    const unsubscribe = onValue(
      productsRef,
      (snapshot) => {
        try {
          const firebaseProducts = snapshotToArray<Record<string, unknown>>(snapshot.val())
            .map((product) => {
              const mainPrice = Number(product.mainPrice ?? product.price ?? 0);
              return {
                ...product,
                id: String(product.id),
                name: String(product.name || ''),
                mainPrice,
                price: mainPrice,
                offerPrice: product.offerPrice ?? null,
                mainImageUrl:
                  (product.mainImageUrl as string) ||
                  (product.mainImage as string) ||
                  (product.imageUrl as string) ||
                  (product.image as string) ||
                  '',
                mainImage:
                  (product.mainImageUrl as string) ||
                  (product.mainImage as string) ||
                  (product.imageUrl as string) ||
                  (product.image as string) ||
                  '',
                category: String(product.category || 'General'),
                stock: Number(product.stock ?? 0),
                inStock: product.inStock ?? true,
                rating: Number(product.rating ?? 4.5),
                featured: Boolean(product.featured),
                createdAt: Number(product.createdAt ?? 0),
              } as Product;
            })
            .sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));

          setProducts(firebaseProducts);
        } catch (error) {
          console.error('Error loading products:', error);
          setProducts([]);
        } finally {
          setLoading(false);
        }
      },
      (error) => {
        console.error('Error loading products:', error);
        setProducts([]);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const featuredProducts = useMemo(
    () => products.filter((product) => product.featured || (product.rating ?? 0) >= 4.7).slice(0, 8),
    [products]
  );
  const topSellingProducts = useMemo(
    () => products.filter((product) => (product.stock ?? 0) > 0).slice(0, 8),
    [products]
  );
  const newArrivals = useMemo(() => products.slice(0, 8), [products]);

  const handleAddToCart = (product: Product) => {
    addToCart({
      id: String(product.id),
      name: product.name,
      mainImageUrl: product.mainImageUrl || product.mainImage || '',
      mainImage: product.mainImageUrl || product.mainImage || '',
      price: product.price ?? product.mainPrice ?? 0,
      offerPrice: product.offerPrice,
      quantity: 1,
    });
    toast({ title: 'Added to cart', description: `${product.name} was added to your cart.` });
  };

  const handleDirectOrder = (product: Product) => {
    navigate('/checkout', {
      state: {
        buyNowItem: {
          id: String(product.id),
          name: product.name,
          price: product.price,
          offerPrice: product.offerPrice,
          quantity: 1,
          mainImageUrl: product.mainImageUrl || product.mainImage,
          imageUrl: product.mainImageUrl || product.mainImage,
        },
      },
    });
  };

  const handleProductClick = (product: Product) => {
    addRecent({
      id: String(product.id),
      name: product.name,
      mainImageUrl: product.mainImageUrl || product.mainImage || '',
      price: product.price ?? product.mainPrice ?? 0,
      offerPrice: product.offerPrice,
      category: product.category || 'General',
      rating: product.rating || 4.5,
    });
    setSelectedProduct(product);
    setIsProductModalOpen(true);
  };

  return (
    <div className="min-h-screen overflow-x-hidden text-slate-950">
      <HeroSection />
      <CategorySection />

      <SectionReveal className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8" direction="left">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="section-label">Top selling</p>
            <h2 className="section-title mt-3">Popular with shoppers right now</h2>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 sm:gap-4">
          {topSellingProducts.map((product) => (
            <ProductCard
              key={`top-${product.id}`}
              product={product}
              handleAddToCart={handleAddToCart}
              handleDirectOrder={handleDirectOrder}
              onProductClick={handleProductClick}
            />
          ))}
        </div>
      </SectionReveal>

      <SectionReveal className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8" direction="up">
        <div
          ref={statsRef}
          className="grid gap-3 rounded-[34px] border border-white/70 bg-white/85 p-4 shadow-[0_18px_60px_rgba(15,23,42,0.08)] backdrop-blur-xl sm:grid-cols-3 sm:gap-4 sm:p-6"
        >
          {stats.map((stat, index) => {
            const isRating = stat.label === 'Average rating';

            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 18, scale: 0.98 }}
                animate={statsInView ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 18, scale: 0.98 }}
                transition={{ duration: 0.45, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="relative overflow-hidden rounded-[24px] bg-slate-50/80 p-5 text-center"
              >
                <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${stat.accent}`} />
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={statsInView ? { scaleX: 1 } : { scaleX: 0 }}
                  transition={{ duration: 0.8, delay: 0.1 + index * 0.1 }}
                  className={`mx-auto mb-4 h-1 w-20 origin-left rounded-full bg-gradient-to-r ${stat.accent} opacity-70`}
                />
                <div className="text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">
                  {statsInView ? (
                    <CountUp
                      start={0}
                      end={stat.value}
                      decimals={isRating ? 0 : 0}
                      duration={2.6}
                      delay={index * 0.12}
                      suffix={stat.suffix}
                      preserveValue
                    />
                  ) : (
                    `0${stat.suffix}`
                  )}
                </div>
                <p className="mt-2 text-[10px] font-black uppercase tracking-[0.28em] text-slate-500">
                  {stat.label}
                </p>
                {isRating && (
                  <div className="mt-4 flex items-center justify-center gap-1 text-[10px] font-black uppercase tracking-[0.3em] text-emerald-700">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                      ★
                    </span>
                    <span>10/10 premium score</span>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </SectionReveal>

      <SectionReveal className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8" direction="up">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="section-label">Featured</p>
            <h2 className="section-title mt-3">Handpicked for the front page</h2>
          </div>
          <Link
            to="/shop?featured=true"
            className="hidden rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-all hover:-translate-y-0.5 hover:border-emerald-500 hover:text-emerald-700 sm:inline-flex"
          >
            View all
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 sm:gap-4">
          {loading
            ? Array.from({ length: 8 }).map((_, index) => (
                <div
                  key={index}
                  className="skeleton-shimmer aspect-[4/5] rounded-[28px] border border-white/70 bg-white/80"
                />
              ))
            : featuredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  handleAddToCart={handleAddToCart}
                  handleDirectOrder={handleDirectOrder}
                  onProductClick={handleProductClick}
                />
              ))}
        </div>
      </SectionReveal>

      <SectionReveal className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8" direction="right">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="section-label">New arrivals</p>
            <h2 className="section-title mt-3">Fresh products added recently</h2>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 xl:grid-cols-4 sm:gap-4">
          {newArrivals.map((product) => (
            <ProductCard
              key={`new-${product.id}`}
              product={product}
              handleAddToCart={handleAddToCart}
              handleDirectOrder={handleDirectOrder}
              onProductClick={handleProductClick}
            />
          ))}
        </div>
      </SectionReveal>

      <SectionReveal className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8" direction="up">
        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="premium-card p-6 sm:p-8">
            <p className="section-label">Why shoppers stay</p>
            <h2 className="section-title mt-3 text-3xl">A polished experience from discovery to delivery</h2>
            <p className="section-copy mt-4">
              The storefront keeps the original product, cart, wishlist, search, and checkout logic intact while presenting everything with a cleaner premium visual language.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                { icon: ShieldCheck, title: 'Trusted checkout', copy: 'Smooth, secure, and easy to complete.' },
                { icon: ShoppingBag, title: 'Fast discovery', copy: 'Better cards, better browsing, faster decisions.' },
              ].map(({ icon: Icon, title, copy }) => (
                <div key={title} className="rounded-[24px] bg-slate-50/80 p-4">
                  <Icon className="h-5 w-5 text-emerald-600" />
                  <h3 className="mt-3 text-sm font-bold text-slate-950">{title}</h3>
                  <p className="mt-1 text-xs leading-6 text-slate-600">{copy}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="premium-card p-6 sm:p-8">
            <div className="grid gap-4 sm:grid-cols-3">
              {testimonials.map((item, index) => (
                <motion.div
                  key={item.name}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.08 }}
                  className="rounded-[24px] bg-slate-50/90 p-5"
                >
                  <Quote className="h-5 w-5 text-emerald-500" />
                  <p className="mt-4 text-sm leading-7 text-slate-700">"{item.comment}"</p>
                  <div className="mt-5 flex items-center gap-3 border-t border-slate-200 pt-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-950 text-xs font-black text-white">
                      {item.name
                        .split(' ')
                        .map((part) => part[0])
                        .join('')
                        .slice(0, 2)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-950">{item.name}</p>
                      <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-slate-500">
                        {item.role}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </SectionReveal>

      {recent.length > 0 && (
        <SectionReveal className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8" direction="up">
          <div className="mb-6">
            <p className="section-label">Recently viewed</p>
            <h2 className="section-title mt-3">Resume where you left off</h2>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {recent.slice(0, 6).map((item) => (
              <button
                key={`recent-${item.id}`}
                type="button"
                onClick={() => {
                  const match = products.find((product) => product.id === item.id);
                  if (match) handleProductClick(match);
                }}
                className="premium-card overflow-hidden p-3 text-left transition-all hover:-translate-y-1"
              >
                <img
                  src={item.mainImageUrl || '/placeholder.jpg'}
                  alt={item.name}
                  className="aspect-square w-full rounded-[20px] object-cover"
                  loading="lazy"
                />
                <p className="mt-3 line-clamp-2 text-sm font-semibold text-slate-950">{item.name}</p>
                <p className="mt-1 text-xs font-bold text-emerald-600">৳{item.price.toLocaleString()}</p>
              </button>
            ))}
          </div>
        </SectionReveal>
      )}

      <SectionReveal className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8" direction="zoom">
        <div className="premium-card overflow-hidden p-6 text-center sm:p-10">
          <p className="section-label">Stay in the loop</p>
          <h2 className="section-title mt-3">Get notified about new drops and offers</h2>
          <p className="section-copy mx-auto mt-4">
            Subscribe for launch alerts, product highlights, and curated deals delivered right to your inbox.
          </p>
          <div className="mx-auto mt-6 flex max-w-2xl flex-col gap-3 sm:flex-row">
            <input
              type="email"
              placeholder="Email address"
              className="premium-input flex-1"
            />
            <button
              type="button"
              className="inline-flex h-12 items-center justify-center rounded-full bg-slate-950 px-6 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-emerald-600"
            >
              Subscribe
            </button>
          </div>
        </div>
      </SectionReveal>

      <Footer />

      <ProductDetailModal
        product={selectedProduct}
        isOpen={isProductModalOpen}
        onClose={() => setIsProductModalOpen(false)}
        handleAddToCart={handleAddToCart}
        handleDirectOrder={handleDirectOrder}
      />
    </div>
  );
};

export default Index;
