import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { useWishlist } from '@/context/WishlistContext';
import { useRecentlyViewed } from '@/hooks/useRecentlyViewed';
import { Package, Heart, MapPin, Settings, Trash2, ShieldCheck, Mail, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import PageTransition from '@/components/PageTransition';

const Account = () => {
  const { wishlist, toggleWishlist } = useWishlist();
  const { recent } = useRecentlyViewed();

  const savedOrders = (() => {
    try {
      return JSON.parse(localStorage.getItem('ab-orders') || '[]');
    } catch {
      return [];
    }
  })();

  return (
    <PageTransition>
      <div className="min-h-screen bg-black px-4 pb-16 pt-24 text-white sm:px-6">
        <div className="max-w-4xl mx-auto space-y-10">
          
          {/* Header */}
          <div className="flex flex-col items-start justify-between gap-4 border-b border-white/5 pb-6 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <span className="text-[#e11d48] text-[10px] font-black uppercase tracking-[0.3em]">Premium Dashboard</span>
              <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-tighter text-white">My Account</h1>
            </div>
            <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-2xl px-4 py-2 text-xs font-bold tracking-widest text-[#D4AF37]">
              <ShieldCheck className="w-4 h-4 text-[#D4AF37]" /> Active Club Member
            </div>
          </div>

          <Tabs defaultValue="orders" className="w-full space-y-6">
            {/* Custom Tab Triggers */}
            <TabsList className="grid h-auto w-full grid-cols-2 rounded-2xl border border-white/10 bg-white/5 p-1.5 text-white/60 sm:grid-cols-4">
              <TabsTrigger
                value="orders"
                className="rounded-xl py-3 text-[10px] font-black uppercase tracking-wider transition-all data-[state=active]:bg-[#e11d48] data-[state=active]:text-white sm:text-xs"
              >
                <Package className="w-3.5 h-3.5 mr-1.5" /> Orders
              </TabsTrigger>
              <TabsTrigger
                value="wishlist"
                className="rounded-xl py-3 text-[10px] font-black uppercase tracking-wider transition-all data-[state=active]:bg-[#e11d48] data-[state=active]:text-white sm:text-xs"
              >
                <Heart className="w-3.5 h-3.5 mr-1.5" /> Wishlist
              </TabsTrigger>
              <TabsTrigger
                value="addresses"
                className="rounded-xl py-3 text-[10px] font-black uppercase tracking-wider transition-all data-[state=active]:bg-[#e11d48] data-[state=active]:text-white sm:text-xs"
              >
                <MapPin className="w-3.5 h-3.5 mr-1.5" /> Addresses
              </TabsTrigger>
              <TabsTrigger
                value="settings"
                className="rounded-xl py-3 text-[10px] font-black uppercase tracking-wider transition-all data-[state=active]:bg-[#e11d48] data-[state=active]:text-white sm:text-xs"
              >
                <Settings className="w-3.5 h-3.5 mr-1.5" /> Settings
              </TabsTrigger>
            </TabsList>

            {/* Orders Content */}
            <TabsContent value="orders" className="space-y-4 outline-none">
              {savedOrders.length === 0 ? (
                <Card className="glass-card bg-white/5 border border-white/10 rounded-[28px] text-white">
                  <CardContent className="p-10 text-center space-y-4">
                    <Package className="w-10 h-10 text-[#D4AF37] mx-auto" />
                    <p className="text-white/40 text-xs font-semibold uppercase tracking-widest">No matchday orders found</p>
                    <Link to="/shop" className="inline-block">
                      <Button className="bg-[#e11d48] hover:bg-[#be123c] text-white text-xs font-black uppercase tracking-widest px-6 rounded-full">
                        Shop Kits
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ) : (
                savedOrders.map((order: any, i: number) => (
                  <Card key={i} className="glass-card bg-white/5 border border-white/10 rounded-[28px] text-white">
                    <CardContent className="p-5 flex justify-between items-center">
                      <div className="space-y-1">
                        <p className="font-bold text-sm tracking-tight text-white">Order #{order.id?.slice(0, 8) || i + 1}</p>
                        <p className="text-[10px] text-white/40 font-mono">{order.date}</p>
                      </div>
                      <span className="font-black text-[#D4AF37] text-base">৳{order.total?.toLocaleString()}</span>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>

            {/* Wishlist Content */}
            <TabsContent value="wishlist" className="space-y-4 outline-none">
              {wishlist.length === 0 ? (
                <Card className="glass-card bg-white/5 border border-white/10 rounded-[28px] text-white">
                  <CardContent className="p-10 text-center space-y-4">
                    <Heart className="w-10 h-10 text-[#e11d48] mx-auto" />
                    <p className="text-white/40 text-xs font-semibold uppercase tracking-widest">Your wishlist is empty</p>
                  </CardContent>
                </Card>
              ) : (
                wishlist.map((item) => (
                  <Card key={item.id} className="glass-card bg-white/5 border border-white/10 rounded-[28px] text-white overflow-hidden">
                    <CardContent className="p-4 flex items-center gap-4">
                      <div className="w-16 h-16 bg-white rounded-xl flex-shrink-0 p-1.5 flex items-center justify-center">
                        <img
                          src={item.mainImageUrl || '/placeholder.jpg'}
                          alt={item.name}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-sm text-white truncate">{item.name}</h4>
                        <p className="text-[#f8fafc] font-black text-xs mt-1">
                          ৳{(item.offerPrice || item.price).toLocaleString()}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => toggleWishlist(item)}
                        className="rounded-full text-white/50 hover:text-red-500 hover:bg-red-500/10 w-9 h-9"
                        aria-label="Remove"
                      >
                        <Trash2 className="w-4.5 h-4.5" />
                      </Button>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>

            {/* Addresses Content */}
            <TabsContent value="addresses" className="outline-none">
              <Card className="glass-card bg-white/5 border border-white/10 rounded-[28px] text-white">
                <CardContent className="p-8 text-center space-y-3">
                  <MapPin className="w-8 h-8 text-[#f8fafc] mx-auto" />
                  <p className="text-white/70 text-xs font-semibold uppercase tracking-widest">
                    Save delivery addresses at checkout for high priority matchday logistics.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Settings Content */}
            <TabsContent value="settings" className="space-y-4 outline-none">
              <Card className="glass-card bg-white/5 border border-white/10 rounded-[28px] text-white">
                <CardContent className="p-6 space-y-6">
                  <h3 className="text-sm font-black uppercase tracking-wider text-[#f8fafc]">OheBRO Support</h3>
                  
                  <div className="space-y-4 text-xs font-semibold text-white/60">
                    <div className="flex items-center gap-3">
                      <Phone className="w-4 h-4 text-[#e11d48]" />
                      <span>Direct Hotline: <strong className="text-white">01346-405590</strong></span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Mail className="w-4 h-4 text-[#e11d48]" />
                      <span>HQ Email: <strong className="text-white">hmhasibulhasan1@gmail.com</strong></span>
                    </div>
                  </div>

                  {recent.length > 0 && (
                    <div className="border-t border-white/5 pt-4">
                      <p className="text-[10px] text-white/40 uppercase tracking-widest font-bold">
                        {recent.length} Products cached in local history
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </PageTransition>
  );
};

export default Account;
