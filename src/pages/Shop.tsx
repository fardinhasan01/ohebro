import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { onValue, ref } from 'firebase/database';
import { Search, List, Grid3X3, X, SlidersHorizontal } from 'lucide-react';

import { database } from '@/lib/firebase';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/hooks/use-toast';
import ProductCard from '@/components/ProductCard';
import ProductDetailModal from '@/components/ProductDetailModal';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { snapshotToArray } from '@/lib/rtdb';
import PageTransition from '@/components/PageTransition';

const Shop: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { addToCart } = useCart();
  const { toast } = useToast();

  const [products, setProducts] = useState<any[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState(searchParams.get('q') || '');
  const [categories, setCategories] = useState<string[]>(['All']);
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'All');
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);

  useEffect(() => {
    setLoading(true);
    const unsubscribeProducts = onValue(
      ref(database, 'products'),
      (snapshot) => {
        try {
          const firebaseProducts = snapshotToArray<any>(snapshot.val()).map((product) => ({
            id: String(product.id),
            name: String(product.name || ''),
            price: Number(product.mainPrice ?? product.price ?? 0),
            originalPrice: product.originalPrice ?? undefined,
            mainPrice: Number(product.mainPrice ?? product.price ?? 0),
            offerPrice: product.offerPrice ?? null,
            discount: product.discount ?? undefined,
            category: String(product.category || 'Misc'),
            stock: Number(product.stock ?? 0),
            image: product.image,
            mainImage: product.mainImage,
            imageUrl: product.imageUrl,
            mainImageUrl: product.mainImageUrl ?? product.mainImage ?? product.image ?? product.imageUrl,
            description: product.description ?? '',
            inStock: product.inStock ?? true,
            featured: product.featured ?? false,
            rating: Number(product.rating ?? 4.5),
            tags: Array.isArray(product.tags) ? product.tags : [],
          }));

          const uniqueProducts = firebaseProducts.filter(
            (product, index, self) => index === self.findIndex((entry: any) => entry.id === product.id || entry.name === product.name)
          );

          setProducts(uniqueProducts);
          setFilteredProducts(uniqueProducts);
          setCategories((prev) => (prev.length > 1 ? prev : ['All']));
        } catch (error) {
          console.error('Error mapping products:', error);
          setProducts([]);
          setFilteredProducts([]);
        } finally {
          setLoading(false);
        }
      },
      (err) => {
        console.error('Error fetching products:', err);
        setProducts([]);
        setFilteredProducts([]);
        setLoading(false);
      }
    );

    const unsubscribeCategories = onValue(ref(database, 'categories'), (snapshot) => {
      const value = snapshot.val();
      const categoryNames = Array.isArray(value)
        ? value.map((item) => {
            if (typeof item === 'string') return item;
            if (item && typeof item === 'object') return String((item as any).name || (item as any).label || '');
            return '';
          })
        : value && typeof value === 'object'
          ? Object.values(value as Record<string, any>).map((item) => {
              if (typeof item === 'string') return item;
              return String(item?.name || item?.label || '');
            })
          : [];
      const cleaned = ['All', ...categoryNames.filter(Boolean)];
      setCategories(cleaned.length > 1 ? cleaned : ['All']);
    });

    return () => {
      unsubscribeProducts();
      unsubscribeCategories();
    };
  }, []);

  useEffect(() => {
    let tempProducts = [...products];

    if (selectedCategory !== 'All') {
      tempProducts = tempProducts.filter((product) => product.category === selectedCategory);
    }

    if (searchTerm) {
      tempProducts = tempProducts.filter((product) =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredProducts(tempProducts);
  }, [searchTerm, selectedCategory, products]);

  useEffect(() => {
    const q = searchParams.get('q');
    if (q) setSearchTerm(q);
    const category = searchParams.get('category');
    if (category) setSelectedCategory(category);
  }, [searchParams]);

  const handleAddToCart = (product: any) => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price ?? product.mainPrice,
      offerPrice: product.offerPrice,
      quantity: 1,
      mainImageUrl: product.mainImageUrl,
    });
    toast({ title: 'Added to cart', description: `${product.name} added.` });
  };

  const handleDirectOrder = (product: any) => {
    const imageUrl = product.mainImageUrl || product.mainImage || product.imageUrl || product.image;
    navigate('/checkout', {
      state: {
        buyNowItem: {
          id: product.id,
          name: product.name,
          price: product.price ?? product.mainPrice,
          offerPrice: product.offerPrice,
          quantity: 1,
          mainImageUrl: imageUrl,
          mainImage: imageUrl,
          imageUrl,
        },
      },
    });
  };

  const handleProductClick = (product: any) => {
    setSelectedProduct(product);
    setIsProductModalOpen(true);
  };

  const handleCloseProductModal = () => {
    setIsProductModalOpen(false);
    setSelectedProduct(null);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('All');
    navigate('/shop');
  };

  const activeCount = useMemo(() => filteredProducts.length, [filteredProducts]);

  return (
    <PageTransition>
      <div className="mx-auto min-h-screen max-w-7xl px-4 pb-20 pt-28 sm:px-6 lg:px-8">
        <section className="premium-card overflow-hidden p-6 sm:p-8">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_right,_rgba(16,185,129,0.15),_transparent_25%),radial-gradient(circle_at_bottom_left,_rgba(212,175,55,0.12),_transparent_20%)]" />
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-4">
              <p className="section-label">Shop</p>
              <h1 className="section-title max-w-3xl">Browse the full premium collection</h1>
              <p className="section-copy">
                Use search and filters to quickly find the products that fit your style, budget, and current needs.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="premium-pill bg-slate-950 text-white"> {activeCount} results </span>
              <span className="premium-pill">Fast checkout</span>
              <span className="premium-pill">Wishlist ready</span>
            </div>
          </div>
        </section>

        <section className="mt-6 premium-card p-4 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-xl">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                type="text"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="premium-input pl-11 pr-10"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 transition-colors hover:text-slate-700"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {categories.map((category) => (
                <Button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`h-10 rounded-full px-4 text-xs font-semibold transition-all sm:h-11 sm:text-sm ${
                    selectedCategory === category
                      ? 'bg-slate-950 text-white'
                      : 'border border-slate-200 bg-white text-slate-700 hover:border-emerald-500 hover:text-emerald-700'
                  }`}
                  variant={selectedCategory === category ? 'default' : 'outline'}
                >
                  {category}
                </Button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={clearFilters}
                className="h-11 rounded-full border-slate-200 bg-white text-slate-700 hover:border-emerald-500 hover:text-emerald-700"
              >
                Clear
              </Button>
              <div className="inline-flex h-11 items-center rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700">
                <SlidersHorizontal className="mr-2 h-4 w-4 text-slate-500" />
                Filters
              </div>
            </div>
          </div>
        </section>

        <section className="mt-8">
          {loading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 sm:gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="aspect-[4/5] w-full rounded-[28px]" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 sm:gap-4">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  handleAddToCart={handleAddToCart}
                  handleDirectOrder={handleDirectOrder}
                  onProductClick={handleProductClick}
                />
              ))}
            </div>
          )}

          {!loading && filteredProducts.length === 0 && (
            <div className="premium-card mt-8 py-24 text-center">
              <p className="text-[10px] font-black uppercase tracking-[0.35em] text-slate-500">
                No products found
              </p>
              <h2 className="mt-3 text-2xl font-black tracking-tight text-slate-950">
                Try a different keyword or category
              </h2>
              <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-slate-600">
                The catalog is still here, we just could not find a matching product for the current search.
              </p>
              <Button
                type="button"
                onClick={clearFilters}
                className="mt-6 h-11 rounded-full bg-slate-950 px-5 text-sm font-semibold text-white hover:bg-emerald-600"
              >
                Reset filters
              </Button>
            </div>
          )}
        </section>

        <ProductDetailModal
          product={selectedProduct}
          isOpen={isProductModalOpen}
          onClose={handleCloseProductModal}
          handleAddToCart={handleAddToCart}
          handleDirectOrder={handleDirectOrder}
        />
      </div>
    </PageTransition>
  );
};

export default Shop;
