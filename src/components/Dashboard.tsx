import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LayoutDashboard, Calendar, Clock, CheckCircle, XCircle, User, Loader2, ArrowRight, Star } from 'lucide-react';
import { Appointment } from '../types';
import { supabase } from '../lib/supabase';
import { toast } from 'sonner';

export default function Dashboard({ user }: { user: any }) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'patient' | 'doctor'>('patient');

  useEffect(() => {
    fetchAppointments();
  }, [view]);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      // In a real app, we'd query Supabase. For this demo, we'll use local storage
      const saved = localStorage.getItem('appointments');
      if (saved) {
        const all = JSON.parse(saved);
        if (view === 'patient') {
          setAppointments(all.filter((a: Appointment) => a.userId === user.id));
        } else {
          // In a real app, we'd filter by doctorId
          setAppointments(all);
        }
      }
    } catch (error) {
      toast.error('Failed to fetch appointments');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = (id: string, status: 'confirmed' | 'cancelled') => {
    const saved = localStorage.getItem('appointments');
    if (saved) {
      const all = JSON.parse(saved);
      const updated = all.map((a: Appointment) => 
        a.id === id ? { ...a, status } : a
      );
      localStorage.setItem('appointments', JSON.stringify(updated));
      toast.success(`Appointment ${status} successfully!`);
      fetchAppointments();
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-12 px-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 bg-brand-gold rounded-3xl flex items-center justify-center text-black shadow-[0_10px_40px_rgba(212,175,55,0.3)]">
            <LayoutDashboard size={40} />
          </div>
          <div>
            <h2 className="text-5xl font-bold serif mb-2">Dashboard</h2>
            <p className="text-white/50">Manage your healthcare journey and appointments</p>
          </div>
        </div>

        <div className="flex bg-white/5 p-1.5 rounded-2xl border border-white/10">
          <button 
            onClick={() => setView('patient')}
            className={`px-6 py-3 rounded-xl font-bold transition-all ${view === 'patient' ? 'bg-brand-gold text-black shadow-lg' : 'text-white/40 hover:text-white'}`}
          >
            Patient View
          </button>
          <button 
            onClick={() => setView('doctor')}
            className={`px-6 py-3 rounded-xl font-bold transition-all ${view === 'doctor' ? 'bg-brand-gold text-black shadow-lg' : 'text-white/40 hover:text-white'}`}
          >
            Doctor View
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-24 flex flex-col items-center gap-4 text-white/40">
          <Loader2 className="animate-spin" size={48} />
          <p className="text-lg font-medium tracking-wide">Syncing your records...</p>
        </div>
      ) : appointments.length === 0 ? (
        <div className="py-32 glass rounded-[3rem] border-dashed border-white/10 flex flex-col items-center text-center px-6">
          <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mb-8">
            <Calendar size={40} className="text-white/20" />
          </div>
          <h3 className="text-3xl font-bold mb-4 serif">No appointments found</h3>
          <p className="text-white/40 max-w-md text-lg">Your schedule is currently clear. Book an appointment to get started.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          <AnimatePresence mode="popLayout">
            {appointments.map((appointment) => (
              <motion.div
                key={appointment.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card p-8 rounded-[2.5rem] flex flex-col md:flex-row items-center justify-between group border border-white/5 hover:border-brand-gold/30 transition-all"
              >
                <div className="flex items-center gap-8 mb-6 md:mb-0">
                  <div className="w-20 h-20 bg-white/5 rounded-[1.5rem] flex items-center justify-center text-brand-gold group-hover:bg-brand-gold/10 transition-all">
                    <User size={32} />
                  </div>
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="text-2xl font-bold serif">{view === 'patient' ? appointment.doctorName : 'Patient Name'}</h4>
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                        appointment.status === 'confirmed' ? 'bg-green-500/20 text-green-500' :
                        appointment.status === 'cancelled' ? 'bg-red-500/20 text-red-500' :
                        'bg-brand-gold/20 text-brand-gold'
                      }`}>
                        {appointment.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-6 text-sm text-white/50">
                      <div className="flex items-center gap-2">
                        <Calendar size={16} className="text-brand-gold" />
                        <span>{appointment.date}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock size={16} className="text-brand-gold" />
                        <span>{appointment.time}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Star size={16} className="text-brand-gold" />
                        <span className="font-bold text-white">₹{appointment.fee}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  {view === 'doctor' && appointment.status === 'pending' && (
                    <>
                      <button 
                        onClick={() => updateStatus(appointment.id, 'confirmed')}
                        className="px-6 py-3 bg-green-500 text-white font-bold rounded-2xl hover:bg-green-600 transition-all flex items-center gap-2"
                      >
                        <CheckCircle size={18} />
                        Confirm
                      </button>
                      <button 
                        onClick={() => updateStatus(appointment.id, 'cancelled')}
                        className="px-6 py-3 bg-white/5 text-red-500 font-bold rounded-2xl hover:bg-red-500/10 transition-all flex items-center gap-2"
                      >
                        <XCircle size={18} />
                        Decline
                      </button>
                    </>
                  )}
                  {view === 'patient' && (
                    <button className="px-6 py-3 bg-white/5 text-white/60 font-bold rounded-2xl hover:text-white hover:bg-white/10 transition-all flex items-center gap-2">
                      View Details
                      <ArrowRight size={18} />
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
