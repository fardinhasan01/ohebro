import React, { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Sparkles, Tag } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/hooks/use-toast';
import { getPrice, hasValidDiscount } from '@/lib/utils';
import PageTransition from '@/components/PageTransition';

const Cart = () => {
  const { cart: cartItems, updateQuantity, removeFromCart } = useCart();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [couponCode, setCouponCode] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [discountAmount, setDiscountAmount] = useState(0);

  useEffect(() => {
    // Clear mock items from localStorage if any
    const storedCart = localStorage.getItem('cart');
    if (storedCart) {
      try {
        const parsedCart = JSON.parse(storedCart);
        const hasMockData = parsedCart.some(item => 
          item.name === "iPhone 15 Pro Max" || 
          item.name === "AirPods Pro 2"
        );
        if (hasMockData) {
          localStorage.removeItem('cart');
        }
      } catch (error) {
        localStorage.removeItem('cart');
      }
    }
  }, []);

  const handleUpdateQuantity = (id: string, newQuantity: number) => {
    if (newQuantity > 0) {
      updateQuantity(id, newQuantity);
    } else {
      removeFromCart(id);
    }
  };

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (['VALOREX10', 'NITTO10'].includes(couponCode.toUpperCase())) {
      setCouponApplied(true);
      setDiscountAmount(Math.round(subtotal * 0.1));
      toast({ title: 'Coupon Applied', description: '10% discount has been applied to your bag!' });
    } else {
      toast({ title: 'Invalid Coupon', description: 'This coupon code does not exist.', variant: 'destructive' });
    }
  };

  const subtotal = cartItems.reduce((sum, item) => {
    const price = getPrice(item);
    return sum + (price * item.quantity);
  }, 0);
  
  const deliveryFee = subtotal > 0 ? 60 : 0;
  const total = subtotal + deliveryFee - discountAmount;

  return (
    <PageTransition>
      <div className="min-h-screen bg-black px-4 pb-16 pt-24 text-white sm:px-6">
        <div className="max-w-7xl mx-auto space-y-10">
          {/* Header */}
          <div className="flex items-center gap-4 border-b border-white/5 pb-6">
            <div className="w-12 h-12 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center text-[#D4AF37]">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[#e11d48] text-[10px] font-black uppercase tracking-[0.3em]">Your Selection</span>
              <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-tighter mt-0.5">Shopping Bag</h1>
            </div>
          </div>

          {cartItems.length === 0 ? (
            <div className="text-center py-24 space-y-6">
              <div className="w-20 h-20 bg-white/5 border border-white/10 rounded-full flex items-center justify-center mx-auto text-white/30">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-black uppercase text-white tracking-wide">Your bag is empty</h2>
              <p className="text-white/40 text-xs font-semibold uppercase tracking-widest max-w-xs mx-auto">
                Add premium products to your shopping bag to get started.
              </p>
              <Link to="/shop" className="inline-block pt-2">
                <Button className="bg-[#e11d48] hover:bg-[#be123c] text-white text-xs font-black uppercase tracking-widest px-8 py-5 rounded-full hover:scale-105 transition-all">
                  Browse Collection
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
              {/* Cart Items List */}
              <div className="lg:col-span-2 space-y-4">
                {cartItems.map((item) => {
                  const price = getPrice(item);
                  const hasDiscount = hasValidDiscount(item);
                  const originalPrice = Number(item.price);

                  return (
                    <Card
                      key={item.id}
                      className="glass-card overflow-hidden rounded-[28px] border border-white/10 bg-white/5 text-white backdrop-blur-md"
                    >
                      <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-5">
                        {/* Thumbnail */}
                        <div className="flex h-20 w-20 flex-shrink-0 items-center justify-center rounded-2xl bg-white p-2 sm:h-24 sm:w-24">
                          <img
                            src={
                              item.mainImageUrl ||
                              (Array.isArray(item.image) ? item.image[0] : item.image) ||
                              "/placeholder.jpg"
                            }
                            alt={item.name}
                            className="w-full h-full object-contain"
                            loading="lazy"
                          />
                        </div>

                        {/* Name & Pricing */}
                        <div className="min-w-0 flex-1">
                          <h3 className="text-sm font-bold text-white tracking-tight line-clamp-1">
                            {item.name}
                          </h3>
                          <p className="text-[10px] text-[#e11d48] font-black uppercase tracking-widest mt-0.5">
                            Premium selection
                          </p>
                          <div className="flex items-baseline gap-2 mt-2">
                            <span className="text-sm font-black text-[#D4AF37]">
                              ৳{price.toLocaleString()}
                            </span>
                            {hasDiscount && (
                              <span className="text-[10px] text-white/40 line-through">
                                ৳{originalPrice.toLocaleString()}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Quantity Controls */}
                        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                          <button
                            onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white transition-colors hover:border-[#D4AF37]"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-6 text-center text-xs font-black font-mono">{item.quantity}</span>
                          <button
                            onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white transition-colors hover:border-[#D4AF37]"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Remove */}
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/50 transition-all hover:bg-red-500/10 hover:text-red-500"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>

              {/* Summary & Coupon */}
              <div className="space-y-6">
                <Card className="glass-card rounded-[28px] border border-white/10 bg-white/5 text-white backdrop-blur-md md:sticky md:top-24">
                  <CardContent className="p-6 sm:p-8 space-y-6">
                    <h2 className="text-lg font-black uppercase tracking-wider text-white border-b border-white/5 pb-3">
                      Order Summary
                    </h2>

                    {/* Pricing Breakdown */}
                    <div className="space-y-4 text-xs font-semibold uppercase tracking-wider">
                      <div className="flex justify-between text-white/60">
                        <span>Subtotal</span>
                        <span className="font-bold text-white">৳{subtotal.toLocaleString()}</span>
                      </div>
                      
                      {couponApplied && (
                        <div className="flex justify-between text-[#D4AF37]">
                          <span>Discount (10%)</span>
                          <span>- ৳{discountAmount.toLocaleString()}</span>
                        </div>
                      )}

                      <div className="flex justify-between text-white/60">
                        <span>Delivery Fee</span>
                        <span className="font-bold text-white">৳{deliveryFee.toLocaleString()}</span>
                      </div>

                      <div className="border-t border-white/5 pt-4 flex justify-between text-base font-black uppercase tracking-tight">
                        <span>Total Bag</span>
                        <span className="text-[#e11d48]">৳{total.toLocaleString()}</span>
                      </div>
                    </div>

                    {/* Coupon Entry */}
                    <form onSubmit={handleApplyCoupon} className="flex gap-2 pt-2">
                      <div className="relative flex-grow">
                        <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/40" />
                        <input
                          type="text"
                          placeholder="Coupon (NITTO10)"
                          value={couponCode}
                          onChange={(e) => setCouponCode(e.target.value)}
                          className="pl-9 w-full h-10 bg-white/5 border border-white/10 rounded-full text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#e11d48]"
                        />
                      </div>
                      <Button
                        type="submit"
                        className="bg-white hover:bg-white/95 text-black font-black uppercase text-[10px] tracking-widest px-4 rounded-full"
                      >
                        Apply
                      </Button>
                    </form>

                    {/* Proceed Button */}
                    <Button
                      onClick={() => navigate('/checkout')}
                      className="w-full bg-[#e11d48] hover:bg-[#be123c] text-white font-black uppercase text-xs tracking-widest py-6 rounded-full flex items-center justify-center gap-2 group"
                    >
                      Checkout bag
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  );
};

export default Cart;
