import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { MapPin, User, Mail, Phone, Truck, AlertCircle, CreditCard, Shield, Plus, Minus } from 'lucide-react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { get, push, ref, set } from 'firebase/database';
import { database } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';
import { useCart } from '@/context/CartContext';
import {
  getPrice,
  hasValidDiscount,
  getProductImage,
  getDisplayImageUrl,
  normalizeCartItem,
  imageUrlFromFirestoreProduct,
  PLACEHOLDER_IMAGE,
} from '@/lib/utils';
import PageTransition from '@/components/PageTransition';

const Checkout = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const location = useLocation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const termsRef = React.useRef<HTMLInputElement | null>(null);
  const [showTermsWarning, setShowTermsWarning] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    deliveryArea: '',
    paymentMethod: 'cod',
    bkashNumber: ''
  });
  const { cart, clearCart } = useCart();
  const [cartItems, setCartItems] = useState<any[]>([]);

  useEffect(() => {
    let cancelled = false;

    const loadCheckoutItems = async () => {
      const sourceItems = location.state?.buyNowItem
        ? [location.state.buyNowItem]
        : cart?.length > 0
          ? cart
          : [];

      if (sourceItems.length === 0) {
        setCartItems([]);
        return;
      }

      if (location.state?.buyNowItem) {
        toast({
          title: 'Order Initiated',
          description: 'Complete your details to place the order.',
        });
      }

      const hydrated = await Promise.all(
        sourceItems.map(async (item) => {
          const normalized = normalizeCartItem(item);
          if (!item?.id) return normalized;

          try {
            const snap = await get(ref(database, `products/${String(item.id)}`));
            if (snap.exists()) {
              const imageUrl = imageUrlFromFirestoreProduct(snap.val());
              if (imageUrl !== PLACEHOLDER_IMAGE) {
                return normalizeCartItem({
                  ...normalized,
                  mainImageUrl: imageUrl,
                  mainImage: imageUrl,
                  imageUrl,
                });
              }
            }
          } catch (err) {
            console.error('Failed to load product image:', item.id, err);
          }
          return normalized;
        })
      );

      if (!cancelled) {
        setCartItems(hydrated);
      }
    };

    loadCheckoutItems();
    return () => {
      cancelled = true;
    };
  }, [cart, location.state, toast]);

  const getDeliveryCharge = (area: string) => {
    const lowerArea = (area || '').toLowerCase().trim();
    if (lowerArea.includes('dhaka') || lowerArea.includes('ঢাকা')) {
      return 60;
    }
    return 120;
  };
  
  const deliveryCharge = getDeliveryCharge(formData.deliveryArea);

  const totalProductCost = cartItems.reduce((sum, item) => {
    const price = getPrice(item);
    const qty = item.quantity || 1;
    return sum + (price * qty);
  }, 0);
  const total = totalProductCost + deliveryCharge;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePaymentMethodChange = (value: string) => {
    setFormData(prev => ({ ...prev, paymentMethod: value }));
  };

  const increaseQty = (id: string) => {
    setCartItems((prev) => prev.map(item => item.id === id ? { ...item, quantity: item.quantity + 1 } : item));
  };

  const decreaseQty = (id: string) => {
    setCartItems((prev) => prev.map(item => item.id === id && item.quantity > 1 ? { ...item, quantity: item.quantity - 1 } : item));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!agreedToTerms) {
      toast({
        title: "Agreement Required",
        description: "Please agree to the matchday shipping conditions to place your order.",
        variant: "destructive"
      });
      setShowTermsWarning(true);
      return;
    }

    const requiredFields: Array<{ key: keyof typeof formData; label: string }> = [
      { key: 'firstName', label: 'First Name' },
      { key: 'lastName', label: 'Last Name' },
      { key: 'phone', label: 'Phone Number' },
      { key: 'address', label: 'Delivery Address' },
      { key: 'deliveryArea', label: 'City / Delivery Area' },
    ];
    
    const missing = requiredFields.find(f => !String(formData[f.key] || '').trim());
    if (missing) {
      toast({
        title: 'Missing Details',
        description: `Please enter your ${missing.label}`,
        variant: 'destructive'
      });
      const el = document.getElementById(missing.key as string) as HTMLInputElement | null;
      el?.focus();
      return;
    }

    setIsSubmitting(true);

    try {
      const orderProducts = cartItems.map(item => {
        const price = getPrice(item);
        return {
          id: String(item.id || ''),
          name: String(item.name || ''),
          price: Number(price || 0),
          quantity: Number(item.quantity || 1),
          mainImageUrl: getProductImage(item),
        };
      });

      const orderData = {
        products: orderProducts,
        totalPrice: total,
        deliveryCharge,
        customer: {
          firstName: formData.firstName || '',
          lastName: formData.lastName || '',
          email: formData.email || '',
          phone: formData.phone || '',
          address: formData.address || '',
          deliveryArea: formData.deliveryArea || ''
        },
        items: orderProducts,
        paymentMethod: formData.paymentMethod || 'cod',
        bkashNumber: formData.paymentMethod === 'bkash' ? (formData.bkashNumber || '') : null,
        pricing: {
          subtotal: totalProductCost,
          deliveryCharge,
          total
        },
        status: 'pending',
        orderDate: new Date().toISOString(),
        orderNumber: 'NITTO' + Math.random().toString(36).substr(2, 7).toUpperCase()
      };

      const orderRef = push(ref(database, 'orders'));
      const orderId = orderRef.key || `order_${Date.now()}`;
      const payload = {
        ...orderData,
        id: orderId,
      };
      
      await set(orderRef, payload);

      toast({
        title: "Order Submitted!",
        description: "Your matchday apparel is confirmed. Thank you!",
      });

      localStorage.removeItem('cart');
      clearCart();
      
      navigate('/order-success', { state: { orderData } });
    } catch (error: any) {
      console.error('Error submitting order:', error);
      toast({
        title: "Order Failed",
        description: error?.message || "Something went wrong. Please try again.",
        variant: "destructive"
      });
      setIsSubmitting(false);
    }
  };

  return (
    <PageTransition>
      <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(225,29,72,0.08),_transparent_25%),linear-gradient(180deg,#f8fafc_0%,#ffffff_100%)] px-4 pb-16 pt-24 text-slate-950 sm:px-6">
        <div className="max-w-7xl mx-auto space-y-10">
          
          {/* Header */}
          <div className="text-center space-y-3">
            <span className="text-[#e11d48] text-[10px] font-black uppercase tracking-[0.3em]">SECURE CHECKOUT</span>
            <h1 className="text-3xl font-black uppercase tracking-tighter text-slate-950 sm:text-5xl">Place Your Order</h1>
            <p className="text-slate-500 text-xs sm:text-sm font-semibold max-w-lg mx-auto uppercase tracking-widest leading-relaxed">
              Fill in your delivery details and choose your payment method.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8">
            {/* Information Inputs */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Shipping Form */}
              <Card className="rounded-[28px] border border-slate-200 bg-white text-slate-950 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
                <CardContent className="space-y-5 p-5 sm:p-8">
                  <h3 className="text-sm font-black uppercase tracking-wider text-slate-950 flex items-center gap-2 mb-3">
                    <User className="w-4.5 h-4.5" /> Customer Details
                  </h3>
                  
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="firstName" className="text-[10px] uppercase font-bold text-slate-500">First Name</Label>
                      <Input
                        id="firstName"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        required
                        className="h-11 bg-slate-50 border-slate-200 text-xs rounded-xl text-slate-950 placeholder:text-slate-400 focus-visible:ring-[#e11d48]"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="lastName" className="text-[10px] uppercase font-bold text-slate-500">Last Name</Label>
                      <Input
                        id="lastName"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        required
                        className="h-11 bg-slate-50 border-slate-200 text-xs rounded-xl text-slate-950 placeholder:text-slate-400 focus-visible:ring-[#e11d48]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="email" className="text-[10px] uppercase font-bold text-slate-500">Email Address</Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                        className="h-11 bg-slate-50 border-slate-200 text-xs rounded-xl text-slate-950 placeholder:text-slate-400 focus-visible:ring-[#e11d48]"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="phone" className="text-[10px] uppercase font-bold text-slate-500">Phone Number</Label>
                      <Input
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        required
                        className="h-11 bg-slate-50 border-slate-200 text-xs rounded-xl text-slate-950 placeholder:text-slate-400 focus-visible:ring-[#e11d48]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="address" className="text-[10px] uppercase font-bold text-slate-500">Shipping Address</Label>
                    <Input
                      id="address"
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      required
                      className="h-11 bg-slate-50 border-slate-200 text-xs rounded-xl text-slate-950 placeholder:text-slate-400 focus-visible:ring-[#e11d48]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="deliveryArea" className="text-[10px] uppercase font-bold text-slate-500">City / Delivery Area</Label>
                    <Input
                      id="deliveryArea"
                      name="deliveryArea"
                      value={formData.deliveryArea}
                      onChange={handleInputChange}
                      required
                      placeholder="e.g. Dhaka (inside) or Chittagong (outside)"
                      className="h-11 bg-slate-50 border-slate-200 text-xs rounded-xl text-slate-950 placeholder:text-slate-400 focus-visible:ring-[#e11d48]"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Payment Select */}
              <Card className="rounded-[28px] border border-slate-200 bg-white text-slate-950 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
                <CardContent className="space-y-4 p-5 sm:p-8">
                  <h3 className="text-sm font-black uppercase tracking-wider text-slate-950 flex items-center gap-2 mb-3">
                    <CreditCard className="w-4.5 h-4.5" /> Payment Method
                  </h3>
                  
                  <RadioGroup value={formData.paymentMethod} onValueChange={handlePaymentMethodChange} className="space-y-3">
                    <div className="flex items-center space-x-3 bg-slate-50 p-4 rounded-xl border border-slate-200 hover:border-[#e11d48]/50 transition-colors">
                      <RadioGroupItem value="cod" id="cod" className="border-slate-400 text-[#e11d48]" />
                      <Label htmlFor="cod" className="text-xs uppercase font-bold tracking-wider cursor-pointer text-slate-700">Cash on Delivery (COD)</Label>
                    </div>
                    <div className="flex items-center space-x-3 bg-slate-50 p-4 rounded-xl border border-slate-200 hover:border-[#e11d48]/50 transition-colors">
                      <RadioGroupItem value="bkash" id="bkash" className="border-slate-400 text-[#e11d48]" />
                      <Label htmlFor="bkash" className="text-xs uppercase font-bold tracking-wider cursor-pointer text-slate-700">bKash (Mobile Wallet)</Label>
                    </div>
                  </RadioGroup>
                  
                  {formData.paymentMethod === 'bkash' && (
                    <div className="space-y-1.5 pt-2">
                      <Label htmlFor="bkashNumber" className="text-[10px] uppercase font-bold text-slate-500">bKash Wallet Number</Label>
                      <Input
                        id="bkashNumber"
                        name="bkashNumber"
                        value={formData.bkashNumber}
                        onChange={handleInputChange}
                        placeholder="01XXXXXXXXX"
                        className="h-11 bg-slate-50 border-slate-200 text-xs rounded-xl text-slate-950 placeholder:text-slate-400 focus-visible:ring-[#e11d48]"
                      />
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Conditions */}
              <Card className="rounded-[28px] border border-slate-200 bg-white text-slate-950 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
                <CardContent className="flex items-start gap-3 p-5">
                  <input
                    type="checkbox"
                    id="terms"
                    checked={agreedToTerms}
                    onChange={(e) => setAgreedToTerms(e.target.checked)}
                    ref={termsRef}
                    className="mt-0.5 w-4 h-4 rounded border-slate-300 accent-[#e11d48] cursor-pointer"
                  />
                  <div className="space-y-1">
                    <Label htmlFor="terms" className="text-xs font-bold text-slate-700 cursor-pointer">
                      I agree to the Matchday Terms and Shipping Conditions.
                    </Label>
                    <p className="text-[10px] text-slate-500">
                      Standard delivery is processed via priority courier logs.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Side Column Order Review */}
            <div className="lg:col-span-1">
              <Card className="rounded-[28px] border border-slate-200 bg-white text-slate-950 shadow-[0_20px_60px_rgba(15,23,42,0.08)] md:sticky md:top-24">
                <CardContent className="space-y-6 p-5 sm:p-8">
                  <h3 className="text-sm font-black uppercase tracking-wider text-slate-950 border-b border-slate-200 pb-3">
                    Your Order
                  </h3>

                  {/* List of items */}
                  <div className="max-h-60 space-y-4 overflow-y-auto pr-1">
                    {cartItems.map((item) => {
                      const price = getPrice(item);
                      const originalPrice = Number(item.price);
                      const hasDiscount = hasValidDiscount(item);

                      return (
                        <div key={item.id} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3">
                          <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white p-1.5">
                            <img
                              src={getDisplayImageUrl(item.mainImageUrl || getProductImage(item))}
                              alt={item.name}
                              className="w-full h-full object-contain"
                              onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.src = PLACEHOLDER_IMAGE;
                              }}
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-xs font-bold text-slate-950 truncate">{item.name}</h4>
                            <div className="flex items-baseline gap-1.5 mt-0.5">
                              <span className="text-xs font-black text-[#e11d48]">৳{price.toLocaleString()}</span>
                              {hasDiscount && (
                                <span className="text-[9px] text-slate-400 line-through">৳{originalPrice.toLocaleString()}</span>
                              )}
                            </div>
                          </div>
                          
                          {/* Qty edit directly at checkout */}
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => decreaseQty(item.id)}
                              className="w-5 h-5 rounded-full bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-100"
                            >
                              <Minus className="w-2.5 h-2.5 text-slate-700" />
                            </button>
                            <span className="text-[11px] font-bold font-mono text-slate-700">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => increaseQty(item.id)}
                              className="w-5 h-5 rounded-full bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-100"
                            >
                              <Plus className="w-2.5 h-2.5 text-slate-700" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Summary math */}
                  <div className="space-y-4 text-xs font-semibold uppercase tracking-wider border-t border-slate-200 pt-4">
                    <div className="flex justify-between text-slate-500">
                      <span>Items Cost</span>
                      <span className="font-bold text-slate-950">৳{totalProductCost.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-slate-500">
                      <span>Delivery Fee</span>
                      <span className="font-bold text-slate-950">৳{deliveryCharge.toLocaleString()}</span>
                    </div>
                    
                    <div className="border-t border-white/5 pt-4 flex justify-between text-base font-black uppercase tracking-tight">
                      <span>Grand Total</span>
                      <span className="text-[#e11d48]">৳{total.toLocaleString()}</span>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={isSubmitting || !agreedToTerms}
                    className="flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[#e11d48] py-0 text-xs font-black uppercase tracking-widest text-white hover:bg-[#be123c]"
                  >
                    {isSubmitting ? (
                      <div className="flex items-center gap-1.5">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Placing Order...
                      </div>
                    ) : (
                      <>
                        <Shield className="w-4.5 h-4.5" /> Place Order
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </form>
        </div>
      </div>
    </PageTransition>
  );
};

export default Checkout;
