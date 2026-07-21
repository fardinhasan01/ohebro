import React, { useEffect, useMemo, useState } from 'react';
import { get, onValue, ref, set, update } from 'firebase/database';
import { useNavigate } from 'react-router-dom';
import { Filter, Grid3X3, List, Search, Sparkles } from 'lucide-react';

import { database } from '@/lib/firebase';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/hooks/use-toast';
import ProductCard from '@/components/ProductCard';
import ProductDetailModal from '@/components/ProductDetailModal';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { snapshotToArray } from '@/lib/rtdb';
import PageTransition from '@/components/PageTransition';

interface Product {
  id: string;
  name: string;
  price?: number;
  originalPrice?: number;
  mainPrice: number;
  offerPrice?: number;
  discount?: number;
  category: string;
  stock: number;
  image?: string;
  mainImage?: string;
  imageUrl?: string;
  mainImageUrl?: string;
  description?: string;
  inStock: boolean;
  featured?: boolean;
  rating: number;
  tags?: string[];
}

const CategoriesPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>(['All']);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [viewerCount, setViewerCount] = useState(0);

  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { toast } = useToast();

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
            offerPrice: product.offerPrice ?? undefined,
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
          })) as Product[];

          setProducts(firebaseProducts);
          setCategories(['All', ...Array.from(new Set(firebaseProducts.map((product) => product.category).filter(Boolean)))]);
        } catch (error) {
          console.error('Error fetching data:', error);
          setProducts([]);
          setCategories(['All']);
          toast({
            title: 'Warning',
            description: 'Unable to load products from Realtime Database.',
            variant: 'default',
          });
        } finally {
          setLoading(false);
        }
      },
      (error) => {
        console.error('Error fetching products:', error);
        setProducts([]);
        setCategories(['All']);
        setLoading(false);
      }
    );

    const unsubscribeCategories = onValue(ref(database, 'categories'), (snapshot) => {
      const value = snapshot.val();
      const categoryNames = Array.isArray(value)
        ? value.map((item) => (typeof item === 'string' ? item : String((item as any)?.name || (item as any)?.label || '')))
        : value && typeof value === 'object'
          ? Object.values(value as Record<string, any>).map((item) => (typeof item === 'string' ? item : String(item?.name || item?.label || '')))
          : [];
      if (categoryNames.length > 0) {
        setCategories(['All', ...categoryNames.filter(Boolean)]);
      }
    });

    void updateViewerCount();

    return () => {
      unsubscribeProducts();
      unsubscribeCategories();
    };
  }, [toast]);

  const updateViewerCount = async () => {
    try {
      const viewerRef = ref(database, 'settings/visitorCount');
      const snap = await get(viewerRef);
      const currentCount = Number((snap.val() as { count?: number } | null)?.count || 0);
      if (!snap.exists()) {
        await set(viewerRef, { count: 1 });
        setViewerCount(1);
      } else {
        await update(viewerRef, { count: currentCount + 1 });
        setViewerCount(currentCount + 1);
      }
    } catch (error) {
      console.error('Error updating viewer count:', error);
      setViewerCount(1);
    }
  };

  const handleAddToCart = (product: Product) => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      offerPrice: product.offerPrice,
      quantity: 1,
      mainImageUrl: product.mainImageUrl,
    });
    toast({ title: 'Added to cart', description: `${product.name} was added.` });
  };

  const handleDirectOrder = (product: Product) => {
    const imageUrl = product.mainImageUrl || product.mainImage || product.imageUrl || product.image;
    navigate('/checkout', {
      state: {
        buyNowItem: {
          id: product.id,
          name: product.name,
          price: product.price,
          offerPrice: product.offerPrice,
          quantity: 1,
          mainImageUrl: imageUrl,
          mainImage: imageUrl,
          imageUrl,
        },
      },
    });
  };

  const handleProductClick = (product: Product) => {
    setSelectedProduct(product);
    setIsProductModalOpen(true);
  };

  const handleCloseProductModal = () => {
    setIsProductModalOpen(false);
    setSelectedProduct(null);
  };

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const categoryMatch = selectedCategory === 'All' || product.category === selectedCategory;
      const searchMatch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
      return categoryMatch && searchMatch;
    });
  }, [products, searchTerm, selectedCategory]);

  return (
    <PageTransition>
      <div className="mx-auto min-h-screen max-w-7xl px-4 pb-20 pt-28 sm:px-6 lg:px-8">
        <section className="premium-card overflow-hidden p-6 sm:p-8">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_right,_rgba(16,185,129,0.14),_transparent_25%),radial-gradient(circle_at_bottom_left,_rgba(212,175,55,0.12),_transparent_20%)]" />
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-4">
              <p className="section-label">Categories</p>
              <h1 className="section-title">Browse by category and find your next favorite product</h1>
              <p className="section-copy">
                A cleaner way to browse the catalog by category, with the same search and filtering behavior already in place.
              </p>
            </div>
            <div className="rounded-[26px] bg-slate-950 px-5 py-4 text-white shadow-lg">
              <p className="text-[10px] font-black uppercase tracking-[0.32em] text-white/45">Visitors</p>
              <p className="mt-2 text-2xl font-black tracking-tight">{viewerCount.toLocaleString()}</p>
            </div>
          </div>
        </section>

        <section className="mt-6 premium-card p-4 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-xl">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                type="text"
                placeholder="Search products in this collection..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="premium-input pl-11"
              />
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`h-11 rounded-full px-4 text-sm font-semibold ${viewMode === 'grid' ? 'bg-slate-950 text-white' : 'border border-slate-200 bg-white text-slate-700'}`}
              >
                <Grid3X3 className="mr-2 h-4 w-4" />
                Grid
              </Button>
              <Button
                type="button"
                onClick={() => setViewMode('list')}
                className={`h-11 rounded-full px-4 text-sm font-semibold ${viewMode === 'list' ? 'bg-slate-950 text-white' : 'border border-slate-200 bg-white text-slate-700'}`}
              >
                <List className="mr-2 h-4 w-4" />
                List
              </Button>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                  selectedCategory === category
                    ? 'bg-emerald-600 text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:border-emerald-500 hover:text-emerald-700'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </section>

        <section className="mt-8">
          {loading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 sm:gap-4">
              {Array.from({ length: 8 }).map((_, index) => (
                <div key={index} className="space-y-3">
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
                No matching products
              </p>
              <h2 className="mt-3 text-2xl font-black tracking-tight text-slate-950">
                Try a different search term or category
              </h2>
              <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-slate-600">
                We couldn’t find a product that matches the current filters, but you can reset them anytime.
              </p>
              <Button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  setSelectedCategory('All');
                }}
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

export default CategoriesPage;
