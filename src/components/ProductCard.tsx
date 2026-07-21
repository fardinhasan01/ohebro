import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Heart, Eye, Star } from 'lucide-react';
import { useWishlist } from '@/context/WishlistContext';

interface Product {
  id: string | number;
  name: string;
  price?: number;
  originalPrice?: number;
  mainPrice?: number;
  offerPrice?: number;
  discount?: number;
  category: string;
  stock: number;
  image?: string;
  mainImage?: string;
  imageUrl?: string;
  mainImageUrl?: string;
  images?: string[];
  description?: string;
  inStock: boolean;
  featured?: boolean;
  rating: number;
  tags?: string[];
}

interface ProductCardProps {
  product: Product;
  handleAddToCart: (product: Product) => void;
  handleDirectOrder: (product: Product) => void;
  onProductClick?: (product: Product) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({
  product,
  handleAddToCart,
  handleDirectOrder,
  onProductClick,
}) => {
  const { toggleWishlist, isInWishlist } = useWishlist();
  const mainPrice = product.price || product.mainPrice || 0;
  const originalPrice = product.originalPrice || mainPrice;

  const offerPrice =
    product.offerPrice ||
    (product.originalPrice && product.price && product.price < product.originalPrice
      ? product.price
      : null);

  const hasDiscount =
    typeof offerPrice === 'number' && offerPrice > 0 && offerPrice < originalPrice;
  const priceToShow = hasDiscount ? offerPrice : mainPrice;
  const discountPercentage = hasDiscount
    ? Math.round(((originalPrice - offerPrice) / originalPrice) * 100)
    : 0;

  const primaryImage =
    product.mainImageUrl ||
    product.mainImage ||
    product.imageUrl ||
    (Array.isArray(product.image) ? product.image[0] : product.image) ||
    '/placeholder.jpg';

  const reviewCount = Math.max(8, Math.round((product.rating || 4.5) * 18));
  const wishlisted = isInWishlist(String(product.id));

  const handleCardClick = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button')) return;
    onProductClick?.(product);
  };

  return (
    <div className="h-full">
      <Card
        onClick={handleCardClick}
        className="group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-[22px] border border-white/70 bg-white/85 shadow-[0_16px_50px_rgba(15,23,42,0.08)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-[0_26px_70px_rgba(15,23,42,0.12)] sm:rounded-[28px]"
      >
        <div className="relative aspect-[3/4] overflow-hidden bg-gradient-to-b from-slate-50 to-white sm:aspect-[4/5]">
          <img
            src={primaryImage}
            alt={product.name}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            loading="lazy"
            decoding="async"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/30 via-transparent to-transparent" />

          <div className="absolute left-3 top-3 flex max-w-[50%] flex-col gap-2 sm:left-4 sm:top-4">
            {hasDiscount && (
              <span className="inline-flex max-w-full items-center rounded-full bg-amber-400 px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.2em] text-slate-950 shadow-lg sm:px-3 sm:text-[10px] sm:tracking-[0.25em]">
                -{discountPercentage}% off
              </span>
            )}
            {product.featured && (
              <span className="inline-flex max-w-full items-center rounded-full bg-slate-950 px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.2em] text-white shadow-lg sm:px-3 sm:text-[10px] sm:tracking-[0.25em]">
                New
              </span>
            )}
            {product.stock <= 3 && product.stock > 0 ? (
              <span className="inline-flex max-w-full items-center rounded-full bg-emerald-500 px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.2em] text-white shadow-lg sm:px-3 sm:text-[10px] sm:tracking-[0.25em]">
                Low stock
              </span>
            ) : product.stock === 0 ? (
              <span className="inline-flex max-w-full items-center rounded-full bg-rose-500 px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.2em] text-white shadow-lg sm:px-3 sm:text-[10px] sm:tracking-[0.25em]">
                Sold out
              </span>
            ) : (
              <span className="inline-flex max-w-full items-center rounded-full bg-emerald-50 px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.2em] text-emerald-950 shadow-lg backdrop-blur-md sm:px-3 sm:text-[10px] sm:tracking-[0.25em]">
                In stock
              </span>
            )}
          </div>

          <div className="absolute right-3 top-3 flex flex-col gap-2 sm:right-4 sm:top-4">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleWishlist({
                  id: String(product.id),
                  name: product.name,
                  mainImageUrl: primaryImage,
                  price: mainPrice,
                  offerPrice: offerPrice ?? null,
                });
              }}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-white/75 text-slate-700 shadow-lg backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-white sm:h-10 sm:w-10"
              aria-label="Wishlist"
            >
              <Heart className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${wishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onProductClick?.(product);
              }}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-white/75 text-slate-700 shadow-lg backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-emerald-500 hover:text-white sm:h-10 sm:w-10"
              aria-label="Quick view"
            >
              <Eye className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </button>
          </div>

          <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full border border-white/20 bg-slate-950/75 px-2.5 py-1.5 text-[9px] font-bold text-white backdrop-blur-md sm:bottom-4 sm:left-4 sm:gap-2 sm:px-3 sm:text-[10px]">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400 sm:h-3.5 sm:w-3.5" />
            <span>{product.rating ?? 4.5}</span>
            <span className="text-white/50">({reviewCount})</span>
          </div>
        </div>

        <CardContent className="flex flex-1 flex-col gap-3 p-3 sm:gap-4 sm:p-5">
          <div className="space-y-1 min-w-0">
            <p className="truncate text-[9px] font-black uppercase tracking-[0.24em] text-rose-700 sm:text-[10px] sm:tracking-[0.3em]">
              {product.category || 'Collection'}
            </p>
            <h3 className="line-clamp-2 text-[13px] font-extrabold leading-snug tracking-tight text-emerald-950 transition-colors group-hover:text-rose-700 sm:text-lg">
              {product.name}
            </h3>
          </div>

          <div className="border-t border-slate-200 pt-3">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-base font-black tracking-tight text-slate-950 sm:text-xl">
                  ৳{priceToShow.toLocaleString()}
                </span>
                {hasDiscount && (
                  <span className="text-[11px] text-slate-400 line-through sm:text-sm">
                    ৳{originalPrice.toLocaleString()}
                  </span>
                )}
              </div>
              {hasDiscount && (
                <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-emerald-600 sm:text-[10px] sm:tracking-[0.24em]">
                  Save {discountPercentage}%
                </p>
              )}
              <Button
                disabled={!product.inStock}
                onClick={(e) => {
                  e.stopPropagation();
                  onProductClick?.(product);
                }}
                className="h-9 w-full rounded-full bg-emerald-950 px-3 text-[10px] font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-rose-700 sm:h-11 sm:px-4 sm:text-xs"
              >
                Buy now
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="outline"
              className="h-9 rounded-full border-slate-200 bg-white px-2 text-[10px] font-semibold text-slate-700 transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-500 hover:text-emerald-700 sm:h-11 sm:px-4 sm:text-xs"
              onClick={(e) => {
                e.stopPropagation();
                handleAddToCart(product);
              }}
            >
              Add to cart
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-9 rounded-full border-slate-200 bg-slate-50 px-2 text-[10px] font-semibold text-slate-700 transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-400 hover:bg-slate-100 sm:h-11 sm:px-4 sm:text-xs"
              onClick={(e) => {
                e.stopPropagation();
                onProductClick?.(product);
              }}
            >
              Quick view
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ProductCard;
export type { Product };
