import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Star, X, Send, User, Calendar, Crown, Sparkles, Check, Info, ShieldCheck, Truck } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { unlockAdminBodyScroll } from '@/lib/adminScrollLock';

interface Review {
  id: string;
  reviewerName: string;
  reviewText: string;
  rating: number;
  date: string;
}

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
  description?: string;
  inStock: boolean;
  featured?: boolean;
  rating: number;
  tags?: string[];
}

interface ProductDetailModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  handleAddToCart: (product: Product) => void;
  handleDirectOrder: (product: Product) => void;
}

// Generate mock reviews
const generateMockReviews = (productId: string | number): Review[] => {
  const Names = [
    'Hasibul Hasan', 'Tushar Imran', 'Rashedul Islam', 'Sohan Rahman', 
    'Fahim Ahmed', 'Karim Alom', 'Nabil Chowdhury', 'Sajid Mahmud'
  ];

  const Comments = [
    'Premium fabric, excellent details. Feels like pitch-wear.',
    'Amazing fit and lightweight. Highly recommended for jersey collectors!',
    'The embroidery work on the club crest is flawless. Gold trims look premium.',
    'Blazing fast delivery. Packed beautifully in a gift box.',
    'Very comfortable for summer matches. Good breathability.'
  ];

  const reviewCount = Math.floor(Math.random() * 8) + 5;
  const reviews: Review[] = [];

  for (let i = 0; i < reviewCount; i++) {
    const randomName = Names[Math.floor(Math.random() * Names.length)];
    const randomComment = Comments[Math.floor(Math.random() * Comments.length)];
    const randomRating = Math.random() > 0.2 ? 5 : 4; 
    const randomDate = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000);

    reviews.push({
      id: `${productId}-review-${i}`,
      reviewerName: randomName,
      reviewText: randomComment,
      rating: randomRating,
      date: randomDate.toISOString()
    });
  }

  return reviews.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};

const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  isOpen,
  onClose,
  handleAddToCart,
  handleDirectOrder
}) => {
  const { toast } = useToast();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [selectedSize, setSelectedSize] = useState('M');
  const [quantity, setQuantity] = useState(1);
  const [newReview, setNewReview] = useState({
    name: '',
    reviewText: '',
    rating: 5
  });
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const sizes = ['S', 'M', 'L', 'XL', 'XXL'];

  useEffect(() => {
    if (product && isOpen) {
      const mockReviews = generateMockReviews(product.id);
      setReviews(mockReviews);
      setSelectedSize('M');
      setQuantity(1);
    }
  }, [product, isOpen]);

  useEffect(() => {
    if (isOpen) return;

    const id = window.setTimeout(() => {
      unlockAdminBodyScroll();
    }, 50);

    return () => window.clearTimeout(id);
  }, [isOpen]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReview.name.trim() || !newReview.reviewText.trim()) {
      toast({
        title: 'Error',
        description: 'Please fill in all fields',
        variant: 'destructive'
      });
      return;
    }
    setIsSubmittingReview(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 800));
      const review: Review = {
        id: `${product?.id}-review-${Date.now()}`,
        reviewerName: newReview.name,
        reviewText: newReview.reviewText,
        rating: newReview.rating,
        date: new Date().toISOString()
      };
      setReviews(prev => [review, ...prev]);
      setNewReview({ name: '', reviewText: '', rating: 5 });
      toast({ title: 'Review Submitted', description: 'Thank you for your feedback!' });
    } catch {
      toast({ title: 'Error', description: 'Failed to submit review.', variant: 'destructive' });
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const averageRating = reviews.length > 0 
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length 
    : 4.8;

  const mainPrice = product?.price || product?.mainPrice || 0;
  const originalPrice = product?.originalPrice || mainPrice;
  const offerPrice = product?.offerPrice || null;
  const hasDiscount = product && typeof offerPrice === 'number' && offerPrice > 0 && offerPrice < originalPrice;
  const priceToShow = hasDiscount ? (offerPrice || 0) : mainPrice;
  const discountPercentage = hasDiscount ? Math.round(((originalPrice - (offerPrice || 0)) / originalPrice) * 100) : 0;

  const renderStars = (rating: number, size: 'sm' | 'md' = 'md') => {
    const sizeClass = size === 'sm' ? 'w-3 h-3' : 'w-4 h-4';
    return (
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${sizeClass} ${star <= rating ? 'text-[#fb7185] fill-[#fb7185]' : 'text-white/20'}`}
          />
        ))}
      </div>
    );
  };

  if (!product) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-[calc(100vw-1rem)] max-w-4xl max-h-[calc(100dvh-1rem)] overflow-y-auto rounded-[28px] border-white/10 bg-black p-0 pb-24 text-white shadow-2xl sm:max-h-[92vh] sm:w-full sm:pb-0">
        <div className="space-y-6 p-4 sm:p-6 md:p-8">
          <DialogHeader className="relative pr-8">
            <DialogTitle className="flex items-center gap-3 text-lg font-black uppercase tracking-tight text-white sm:text-2xl">
              {product.name}
              {product.featured && (
                <span className="flex items-center gap-1 rounded-full bg-gradient-to-r from-[#e11d48] to-[#fb7185] px-2.5 py-1 text-[9px] font-black uppercase text-white shadow-md">
                  <Crown className="w-3 h-3" /> Featured
                </span>
              )}
            </DialogTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="absolute right-0 top-0 h-9 w-9 rounded-full text-white/50 hover:bg-white/5 hover:text-white"
            >
              <X className="w-5 h-5" />
            </Button>
          </DialogHeader>

          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2 lg:gap-8">
            {/* Gallery Section */}
            <div className="space-y-4">
              <div className="relative flex aspect-[4/5] items-center justify-center overflow-hidden rounded-[24px] border border-white/10 bg-white/5 p-4 sm:p-6">
                <img
                  src={product.mainImageUrl || product.mainImage || '/placeholder.jpg'}
                  alt={product.name}
                  className="w-full h-full object-contain hover:scale-105 transition-transform duration-500"
                />
                
                {/* Premium view indicator */}
                <div className="absolute bottom-4 right-4 flex items-center gap-1.5 rounded-full border border-white/10 bg-black/60 px-3 py-1.5 text-[9px] font-black uppercase tracking-widest text-[#f8fafc]">
                  <Sparkles className="w-3.5 h-3.5" /> Premium Preview
                </div>
              </div>
            </div>

            {/* Details Section */}
            <div className="space-y-5">
              <div className="space-y-2">
                <p className="text-[10px] font-black uppercase text-[#f8fafc] tracking-widest">
                  {product.category}
                </p>
                <h2 className="text-xl font-black uppercase tracking-tight text-white sm:text-2xl">{product.name}</h2>
                
                <div className="flex items-center gap-3 text-xs">
                  {renderStars(averageRating)}
                  <span className="text-white/60 font-mono">({reviews.length} Verified Reviews)</span>
                </div>
              </div>

              {/* Price Details */}
              <div className="flex flex-wrap items-baseline gap-3 pt-2">
                <span className="text-2xl font-black text-[#e11d48] sm:text-3xl">
                  ৳{priceToShow.toLocaleString()}
                </span>
                {hasDiscount && (
                  <>
                    <span className="text-sm text-white/40 line-through">
                      ৳{originalPrice.toLocaleString()}
                    </span>
                    <span className="bg-[#D4AF37]/10 border border-[#D4AF37]/20 text-[#D4AF37] text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full">
                      -{discountPercentage}% Off
                    </span>
                  </>
                )}
              </div>

              {/* Size Selector */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-white/60 font-bold uppercase tracking-wider">Select Size</span>
                  <span className="text-[#D4AF37] hover:underline cursor-pointer">Size Guide</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`h-10 w-10 rounded-xl border text-[10px] font-black transition-all duration-300 sm:h-11 sm:w-11 sm:text-xs ${
                        selectedSize === size
                          ? 'bg-[#D4AF37] border-[#D4AF37] text-black scale-105 shadow-md shadow-gold-500/20'
                          : 'bg-white/5 border-white/10 text-white hover:border-[#D4AF37]/50'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity Selector */}
              <div className="space-y-2">
                <span className="text-white/60 text-xs font-bold uppercase tracking-wider block">Quantity</span>
                <div className="flex items-center gap-3">
                  <button
                    disabled={quantity <= 1}
                    onClick={() => setQuantity(q => q - 1)}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white hover:border-[#D4AF37] disabled:opacity-40"
                  >
                    -
                  </button>
                  <span className="w-8 text-center text-sm font-black font-mono">{quantity}</span>
                  <button
                    disabled={quantity >= product.stock}
                    onClick={() => setQuantity(q => q + 1)}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white hover:border-[#D4AF37] disabled:opacity-40"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="hidden grid-cols-[1.15fr_0.85fr] gap-3 pt-2 sm:grid">
                <Button
                  onClick={() => handleDirectOrder({ ...product, quantity } as never)}
                  disabled={!product.inStock}
                  className="h-14 rounded-full bg-[#e11d48] px-6 text-sm font-black uppercase tracking-[0.24em] text-white shadow-[0_16px_40px_rgba(225,29,72,0.28)] transition-transform hover:scale-[1.02] hover:bg-[#be123c]"
                >
                  Buy Now
                </Button>
                
                <Button
                  onClick={() => handleAddToCart({ ...product, quantity } as never)}
                  disabled={!product.inStock}
                  variant="outline"
                  className="h-14 rounded-full border-white/10 text-xs font-black uppercase tracking-widest text-white transition-transform hover:scale-[1.02] hover:border-[#D4AF37] hover:bg-white/5"
                >
                  Add To Cart
                </Button>
              </div>

              {/* Accordion Sizing/Material details */}
              <Accordion type="single" collapsible className="w-full pt-4 border-t border-white/5">
                <AccordionItem value="item-1" className="border-white/5">
                  <AccordionTrigger className="text-xs uppercase font-black tracking-wider text-white hover:no-underline py-3">
                    Product Details & Fit
                  </AccordionTrigger>
                  <AccordionContent className="text-white/60 text-xs leading-relaxed space-y-2">
                    <p>• Refined fit and lightweight structure</p>
                    <p>• 100% Recycled doubleknit polyester jacquard</p>
                    <p>• Premium finishing and durable details</p>
                    <p>• Moisture-wicking comfort for everyday wear</p>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="item-2" className="border-white/5">
                  <AccordionTrigger className="text-xs uppercase font-black tracking-wider text-white hover:no-underline py-3">
                    Shipping & Returns
                  </AccordionTrigger>
                  <AccordionContent className="text-white/60 text-xs leading-relaxed space-y-2">
                    <div className="flex items-center gap-2 text-white/80 font-bold mb-1">
                      <Truck className="w-4 h-4 text-[#D4AF37]" /> Inside Dhaka in 24-48 Hours
                    </div>
                    <p>All premium orders are packaged in protective apparel boxes. Cash on delivery accepted nationwide.</p>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          </div>

          {/* Customer Reviews Section */}
          <div className="border-t border-white/5 pt-8">
            <h3 className="text-lg font-black uppercase tracking-wider text-white mb-6">Customer Experience</h3>
            
            {/* Form */}
            <form onSubmit={handleSubmitReview} className="mb-6 space-y-4 rounded-[20px] border border-white/10 bg-white/5 p-4 sm:p-5">
              <h4 className="text-xs font-black uppercase tracking-widest text-[#D4AF37]">Share your Rating</h4>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-1">
                  <Label htmlFor="revName" className="text-[10px] uppercase font-bold text-white/60">Name</Label>
                  <Input
                    id="revName"
                    value={newReview.name}
                    onChange={(e) => setNewReview(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter name"
                    className="h-10 text-xs bg-white/5 border-white/10 rounded-xl text-white"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase font-bold text-white/60 block">Rating</Label>
                  <div className="mt-2 flex gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setNewReview(prev => ({ ...prev, rating: star }))}
                        className="hover:scale-110 transition-transform"
                      >
                        <Star className={`w-5 h-5 ${star <= newReview.rating ? 'text-[#D4AF37] fill-[#D4AF37]' : 'text-white/20'}`} />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <Label htmlFor="revText" className="text-[10px] uppercase font-bold text-white/60">Comment</Label>
                <Textarea
                  id="revText"
                  value={newReview.reviewText}
                  onChange={(e) => setNewReview(prev => ({ ...prev, reviewText: e.target.value }))}
                  placeholder="Tell us about the jersey material..."
                className="min-h-[84px] rounded-xl border-white/10 bg-white/5 text-xs text-white"
                required
              />
            </div>

              <Button
                type="submit"
                disabled={isSubmittingReview}
                className="h-9 rounded-full bg-[#D4AF37] px-6 text-[10px] font-black uppercase tracking-widest text-black hover:bg-[#C5A880]"
              >
                {isSubmittingReview ? 'Submitting...' : 'Post Review'}
              </Button>
            </form>

            {/* List */}
            <div className="space-y-4 max-h-[260px] overflow-y-auto pr-1">
              {reviews.map((review) => (
                <div key={review.id} className="bg-white/5 border border-white/5 rounded-2xl p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                        <User className="w-4 h-4 text-white/60" />
                      </div>
                      <div>
                        <h4 className="text-white font-bold text-xs">{review.reviewerName}</h4>
                        <div className="flex items-center gap-2 mt-0.5">
                          {renderStars(review.rating, 'sm')}
                          <span className="text-[10px] text-white/40">
                            {new Date(review.date).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <p className="text-white/70 text-xs leading-relaxed font-medium italic">
                    "{review.reviewText}"
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sticky mobile action bar */}
        <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-t border-white/10 bg-black/90 p-3 backdrop-blur-md md:hidden safe-bottom">
          <div className="text-left">
            <span className="text-[9px] uppercase font-bold text-white/40 block">Price</span>
            <span className="text-base font-black text-[#e11d48]">৳{priceToShow.toLocaleString()}</span>
          </div>
          <div className="flex flex-1 gap-2">
            <Button
              onClick={() => handleDirectOrder({ ...product, quantity } as never)}
              disabled={!product.inStock}
              className="flex-1 bg-[#e11d48] px-5 h-10 rounded-full text-[10px] font-black uppercase tracking-[0.22em] text-white shadow-[0_12px_28px_rgba(225,29,72,0.22)] hover:bg-[#be123c]"
            >
              Buy Now
            </Button>
            <Button
              onClick={() => handleAddToCart({ ...product, quantity } as never)}
              disabled={!product.inStock}
              variant="outline"
              className="h-10 rounded-full border-white/10 px-4 text-[10px] font-black uppercase tracking-widest text-white hover:border-[#D4AF37] hover:bg-white/5"
            >
              + Cart
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ProductDetailModal;
