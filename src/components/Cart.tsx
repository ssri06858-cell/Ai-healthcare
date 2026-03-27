import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingBag, Trash2, CreditCard, Loader2, ArrowRight, ShieldCheck } from 'lucide-react';
import { CartItem } from '../types';
import { toast } from 'sonner';

export default function Cart({ 
  items, 
  onRemove, 
  onCheckout 
}: { 
  items: CartItem[], 
  onRemove: (id: string) => void,
  onCheckout: () => Promise<void>
}) {
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const subtotal = items.reduce((sum, item) => sum + item.fee, 0);
  const commission = subtotal * 0.15; // 15% commission
  const total = subtotal; // Total is subtotal, but we show the breakdown

  const handleCheckout = async () => {
    if (items.length === 0) {
      toast.error('Your cart is empty');
      return;
    }
    setIsCheckingOut(true);
    try {
      await onCheckout();
      toast.success('Payment successful! Appointments confirmed.');
    } catch (error: any) {
      toast.error(error.message || 'Checkout failed');
    } finally {
      setIsCheckingOut(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-6">
      <div className="flex items-center gap-4 mb-12">
        <div className="w-16 h-16 bg-brand-gold/10 rounded-3xl flex items-center justify-center text-brand-gold">
          <ShoppingBag size={32} />
        </div>
        <div>
          <h2 className="text-4xl font-bold serif">Your Cart</h2>
          <p className="text-white/50">Review and confirm your doctor appointments</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-6">
          <AnimatePresence mode="popLayout">
            {items.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="py-24 glass rounded-[2rem] border-dashed border-white/10 flex flex-col items-center text-center px-6"
              >
                <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6">
                  <ShoppingBag size={32} className="text-white/20" />
                </div>
                <h3 className="text-2xl font-bold mb-2">Cart is empty</h3>
                <p className="text-white/40 max-w-md">Browse our specialists to book your next appointment.</p>
              </motion.div>
            ) : (
              items.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="glass-card p-6 rounded-3xl flex items-center justify-between group"
                >
                  <div className="flex items-center gap-6">
                    <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center text-brand-gold">
                      <CreditCard size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold text-lg mb-1">{item.doctorName}</h4>
                      <p className="text-sm text-white/50 mb-2">{item.specialty}</p>
                      <div className="flex items-center gap-4 text-xs font-medium text-white/30">
                        <span>{item.date}</span>
                        <span>•</span>
                        <span>{item.time}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-8">
                    <div className="text-right">
                      <p className="text-xl font-bold text-brand-gold">₹{item.fee}</p>
                      <p className="text-[10px] text-white/30 uppercase tracking-widest">Appointment Fee</p>
                    </div>
                    <button 
                      onClick={() => onRemove(item.id)}
                      className="p-3 bg-white/5 text-white/30 hover:bg-red-500/10 hover:text-red-500 rounded-2xl transition-all"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>

        <div className="space-y-6">
          <div className="glass-card p-8 rounded-[2.5rem] border border-white/10">
            <h4 className="text-xl font-bold serif mb-8">Summary</h4>
            <div className="space-y-4 mb-8">
              <div className="flex justify-between text-white/50">
                <span>Subtotal</span>
                <span>₹{subtotal}</span>
              </div>
              <div className="flex justify-between text-white/50">
                <span>Platform Fee (15%)</span>
                <span>₹{commission.toFixed(2)}</span>
              </div>
              <div className="h-px bg-white/10 my-4" />
              <div className="flex justify-between text-2xl font-bold">
                <span>Total</span>
                <span className="text-brand-gold">₹{total}</span>
              </div>
            </div>

            <button
              onClick={handleCheckout}
              disabled={isCheckingOut || items.length === 0}
              className="w-full bg-brand-gold text-black font-bold py-5 rounded-3xl flex items-center justify-center gap-3 hover:bg-brand-gold/90 transition-all disabled:opacity-50 shadow-[0_10px_30px_rgba(212,175,55,0.2)]"
            >
              {isCheckingOut ? <Loader2 className="animate-spin" size={24} /> : (
                <>
                  <ShieldCheck size={24} />
                  Pay & Confirm
                </>
              )}
            </button>

            <div className="mt-6 flex items-center justify-center gap-2 text-white/30 text-xs">
              <ShieldCheck size={14} />
              <span>Secure Payment Integration</span>
            </div>
          </div>

          <div className="glass-card p-6 rounded-3xl border border-white/5 bg-white/2">
            <p className="text-xs text-white/40 leading-relaxed text-center">
              By confirming, you agree to our terms of service. Appointments are subject to doctor confirmation.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
