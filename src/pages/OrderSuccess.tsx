import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle2, Package, Truck, Mail, ArrowRight } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { getPrice } from '@/lib/utils';
import PageTransition from '@/components/PageTransition';

const OrderSuccess = () => {
  const location = useLocation();
  const orderData = location.state?.orderData;

  if (!orderData) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-black uppercase text-[#f8fafc]">Order Receipt Not Found</h1>
          <Link to="/">
            <Button className="bg-[#e11d48] hover:bg-[#be123c] rounded-full uppercase tracking-widest text-xs font-black px-6">
              Return Home
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const estimatedDelivery = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toLocaleDateString();

  return (
    <PageTransition>
      <div className="min-h-screen bg-black px-4 pb-16 pt-24 text-white sm:px-6">
        <div className="max-w-4xl mx-auto space-y-12 text-center">
          
          {/* Header */}
          <div className="space-y-4">
            <div className="bg-gradient-to-tr from-[#e11d48] to-[#fb7185] w-20 h-20 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-red-950/40">
              <CheckCircle2 className="w-10 h-10 text-white" />
            </div>
            <span className="text-[#f8fafc] text-[10px] font-black uppercase tracking-[0.3em]">Premium order drop</span>
            <h1 className="text-3xl font-black uppercase tracking-tighter text-white sm:text-5xl">Order Confirmed!</h1>
            <p className="text-white/60 text-xs sm:text-sm max-w-md mx-auto uppercase tracking-widest font-semibold">
              Thank you for shopping with OheBRO. Your order is secured and entering our priority shipping log.
            </p>
          </div>

          {/* Details Card */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <Card className="glass-card bg-white/5 border border-white/10 rounded-[28px] text-white text-left">
              <CardContent className="p-6 sm:p-8 space-y-4">
                <h3 className="text-xs font-black uppercase tracking-wider text-[#f8fafc] border-b border-white/5 pb-2">
                  Order Details
                </h3>
                <div className="space-y-3 text-xs font-semibold uppercase tracking-wider text-white/70">
                  <div className="flex justify-between">
                    <span>Order ID</span>
                    <span className="text-white font-black">{orderData.orderNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Date</span>
                    <span className="text-white">{new Date(orderData.orderDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Amount Paid</span>
                    <span className="text-[#e11d48] font-black">৳{orderData.pricing?.total?.toLocaleString() || orderData.totalPrice?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Method</span>
                    <span className="text-white">{orderData.paymentMethod === 'cod' ? 'COD' : `bKash: ${orderData.bkashNumber}`}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card bg-white/5 border border-white/10 rounded-[28px] text-white text-left">
              <CardContent className="p-6 sm:p-8 space-y-4">
                <h3 className="text-xs font-black uppercase tracking-wider text-[#f8fafc] border-b border-white/5 pb-2">
                  Logistics & Delivery
                </h3>
                <div className="space-y-3 text-xs font-semibold uppercase tracking-wider text-white/70">
                  <div className="flex justify-between">
                    <span>Delivery Area</span>
                    <span className="text-white">{orderData.customer.deliveryArea}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Address</span>
                    <span className="text-white truncate max-w-[200px]">{orderData.customer.address}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Est. Delivery</span>
                    <span className="text-white">{estimatedDelivery}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Shipping Fee</span>
                    <span className="text-white">৳{orderData.deliveryCharge || orderData.pricing?.deliveryCharge}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Timeline What happens next */}
          <Card className="glass-card rounded-[28px] border border-white/10 bg-white/5 text-left text-white">
            <CardContent className="space-y-6 p-6 sm:p-8">
              <h3 className="text-xs font-black uppercase tracking-wider text-[#f8fafc] border-b border-white/5 pb-2">
                Order Timeline
              </h3>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                <div className="text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto text-[#e11d48]">
                    <Package className="w-5 h-5" />
                  </div>
                  <h4 className="text-xs font-black uppercase text-white">1. Preparation</h4>
                    <p className="text-[10px] text-white/40 font-medium">Your order is being verified and boxed.</p>
                </div>
                <div className="text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto text-[#f8fafc]">
                    <Truck className="w-5 h-5" />
                  </div>
                  <h4 className="text-xs font-black uppercase text-white">2. Matchday Transit</h4>
                  <p className="text-[10px] text-white/40 font-medium">Couriers log ship out routes.</p>
                </div>
                <div className="text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto text-white/60">
                    <Mail className="w-5 h-5" />
                  </div>
                  <h4 className="text-xs font-black uppercase text-white">3. Delivery Logs</h4>
                  <p className="text-[10px] text-white/40 font-medium">Track your drops via SMS alert updates.</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action */}
          <div className="flex justify-center pt-4">
            <Link to="/">
              <Button className="bg-[#e11d48] hover:bg-[#be123c] text-white text-xs font-black uppercase tracking-widest px-8 py-5 rounded-full flex items-center gap-2 transition-all duration-300">
                Continue Shopping <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>

          {/* Support Info */}
          <div className="text-center text-xs text-white/40 font-medium border-t border-white/5 pt-8">
            Need support? Send us a DM on Instagram or reach out via WhatsApp at <span className="text-white font-bold">01706003435</span>.
          </div>
        </div>
      </div>
    </PageTransition>
  );
};

export default OrderSuccess;
