import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, 
  Stethoscope, 
  AlertCircle, 
  MapPin, 
  Search, 
  ChevronRight, 
  Clock, 
  ShieldCheck,
  User,
  Bot,
  Loader2,
  PhoneCall,
  Info,
  Home,
  Activity,
  Heart,
  Menu,
  X,
  ArrowRight,
  Star
} from 'lucide-react';
import { cn } from './lib/utils';
import { Message, SymptomAnalysisResponse, CartItem, Appointment } from './types';
import { analyzeSymptoms, findNearbyDoctors } from './services/geminiService';
import Markdown from 'react-markdown';
import { Toaster, toast } from 'sonner';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import Auth from './components/Auth';
import Cart from './components/Cart';
import Dashboard from './components/Dashboard';
import { ShoppingBag, LayoutDashboard, LogOut, CreditCard } from 'lucide-react';

type Page = 'home' | 'checker' | 'doctors' | 'emergency' | 'tips' | 'cart' | 'dashboard' | 'auth';

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  
  // Symptom Checker State
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Hello! I am your AI Health Navigator. How are you feeling today? Please describe your symptoms in simple words.',
      timestamp: Date.now(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // Doctor Finder State
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [nearbyDoctors, setNearbyDoctors] = useState<any>(null);
  const [isSearchingDoctors, setIsSearchingDoctors] = useState(false);
  const [doctorSearchTerm, setDoctorSearchTerm] = useState('');
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [displayedTips, setDisplayedTips] = useState<any[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [user, setUser] = useState<any>(null);
  const [doctorMessages, setDoctorMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Hello! I can help you find the best specialists nearby. What kind of doctor are you looking for?',
      timestamp: Date.now(),
    },
  ]);
  const [doctorInput, setDoctorInput] = useState('');
  const [sessionId] = useState(() => {
    const stored = localStorage.getItem('health_navigator_session_id');
    if (stored) return stored;
    const newId = 'session-' + Math.random().toString(36).substr(2, 9);
    localStorage.setItem('health_navigator_session_id', newId);
    return newId;
  });

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const addToCart = (doctor: any) => {
    const newItem: CartItem = {
      id: Math.random().toString(36).substr(2, 9),
      doctorId: doctor.id || 'doc-' + Math.random().toString(36).substr(2, 5),
      doctorName: doctor.name || 'Dr. Specialist',
      specialty: doctor.specialty || doctorSearchTerm || 'General Physician',
      fee: doctor.fee || (500 + Math.floor(Math.random() * 1500)),
      date: new Date(Date.now() + 86400000).toLocaleDateString(), // Tomorrow
      time: '10:00 AM'
    };
    setCart([...cart, newItem]);
    toast.success('Added to cart!');
  };

  const removeFromCart = (id: string) => {
    setCart(cart.filter(item => item.id !== id));
  };

  const handleCheckout = async () => {
    // Simulate payment and save to "database" (localStorage for demo)
    const newAppointments: Appointment[] = cart.map(item => ({
      id: Math.random().toString(36).substr(2, 9),
      userId: user.id,
      doctorId: item.doctorId,
      doctorName: item.doctorName,
      date: item.date,
      time: item.time,
      status: 'pending',
      fee: item.fee,
      commission: item.fee * 0.15,
      paymentStatus: 'paid',
      timestamp: Date.now()
    }));

    const existing = JSON.parse(localStorage.getItem('appointments') || '[]');
    localStorage.setItem('appointments', JSON.stringify([...existing, ...newAppointments]));
    
    setCart([]);
    setCurrentPage('dashboard');
  };

  const handleLogout = async () => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
    toast.success('Logged out');
    setCurrentPage('home');
  };

  const specializations = [
    { name: 'General Physician', icon: User },
    { name: 'Pediatrician', icon: Heart },
    { name: 'Dermatologist', icon: Activity },
    { name: 'Cardiologist', icon: Activity },
    { name: 'Gynecologist', icon: User },
    { name: 'Orthopedic', icon: Activity },
    { name: 'Dentist', icon: Activity },
    { name: 'Physiotherapist', icon: Activity },
    { name: 'Neurologist', icon: Activity },
    { name: 'Psychiatrist', icon: Activity },
  ];

  const trendingTopics = [
    "Heatwave symptoms",
    "Dengue check",
    "Viral fever",
    "Monsoon allergies",
    "Pollution cough"
  ];

  const ALL_HEALTH_TIPS = [
    {
      title: "Hydration in Indian Summer",
      content: "Drink at least 3-4 liters of water. Include buttermilk (chaas) and coconut water to replenish electrolytes lost through sweat.",
      tag: "Summer Care"
    },
    {
      title: "Managing Desk Fatigue",
      content: "Follow the 20-20-20 rule: Every 20 minutes, look at something 20 feet away for 20 seconds to reduce eye strain.",
      tag: "Workplace"
    },
    {
      title: "Traditional Immunity",
      content: "Incorporate turmeric (haldi) and ginger into your daily diet. These have natural anti-inflammatory properties used for centuries.",
      tag: "Holistic"
    },
    {
      title: "Pollution Protection",
      content: "Use N95 masks in high-pollution cities. Keep indoor air clean with air-purifying plants like Snake Plant or Aloe Vera.",
      tag: "Environment"
    },
    {
      title: "Monsoon Hygiene",
      content: "Wash vegetables thoroughly in salt water during monsoons to remove bacteria and pesticides. Avoid street food during heavy rains.",
      tag: "Monsoon"
    },
    {
      title: "Posture Correction",
      content: "Ensure your screen is at eye level. Keep your feet flat on the floor and maintain the natural curve of your spine while sitting.",
      tag: "Ergonomics"
    },
    {
      title: "Sleep Hygiene",
      content: "Avoid blue light from screens 1 hour before bed. Try a warm glass of milk with a pinch of nutmeg for better sleep.",
      tag: "Wellness"
    },
    {
      title: "Digital Detox",
      content: "Dedicate at least 30 minutes daily to a screen-free hobby like reading or gardening to reduce mental clutter.",
      tag: "Mental Health"
    },
    {
      title: "Active Commute",
      content: "If possible, walk or cycle for short distances. Take the stairs instead of the elevator to boost your daily step count.",
      tag: "Fitness"
    },
    {
      title: "Mindful Eating",
      content: "Chew your food at least 20 times per bite. Avoid using your phone while eating to better recognize satiety signals.",
      tag: "Nutrition"
    }
  ];

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (currentPage === 'tips') {
      const shuffled = [...ALL_HEALTH_TIPS].sort(() => 0.5 - Math.random());
      setDisplayedTips(shuffled.slice(0, 4));
    }
  }, [currentPage]);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => setLocation({ lat: position.coords.latitude, lng: position.coords.longitude }),
        (err) => console.error(err)
      );
    }
  }, []);

  const handleSendSymptom = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: input, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setRecentSearches(prev => [input, ...prev.filter(s => s !== input)].slice(0, 5));
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('https://srikantha.app.n8n.cloud/webhook/8e2085b6-b7cc-45a1-88e9-51fce9ef65fb/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chatInput: input,
          sessionId: sessionId
        })
      });
      
      if (!response.ok) throw new Error('Failed to get response from AI agent');
      
      const data = await response.json();
      
      // Handle n8n response formats (usually array or object with output/text)
      let content = '';
      if (Array.isArray(data)) {
        content = data[0]?.output || data[0]?.text || JSON.stringify(data[0]);
      } else {
        content = data.output || data.text || JSON.stringify(data);
      }

      // Check if the response contains structured analysis (if n8n is configured to return it)
      let analysis: SymptomAnalysisResponse | undefined = undefined;
      try {
        // If the content itself is a JSON string of the analysis
        if (content.trim().startsWith('{')) {
          const parsed = JSON.parse(content);
          if (parsed.symptom_summary) {
            analysis = parsed;
            content = parsed.symptom_summary;
          }
        }
      } catch (e) {
        // Not JSON analysis, just use as text
      }

      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: content,
        analysis,
        timestamp: Date.now(),
      }]);
    } catch (error) {
      console.error('Chat Agent Error:', error);
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "I'm sorry, I'm having trouble connecting to my medical database. Please try again in a moment.",
        timestamp: Date.now(),
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendDoctorChat = async (e?: React.FormEvent, manualInput?: string) => {
    e?.preventDefault();
    const currentInput = manualInput || doctorInput;
    if (!currentInput.trim() || isLoading) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: currentInput, timestamp: Date.now() };
    setDoctorMessages(prev => [...prev, userMsg]);
    setDoctorInput('');
    setIsLoading(true);

    try {
      const response = await fetch('https://srikantha.app.n8n.cloud/webhook/8e2085b6-b7cc-45a1-88e9-51fce9ef65fb/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chatInput: userMsg.content,
          sessionId: sessionId + '-doctors'
        })
      });
      
      if (!response.ok) throw new Error('Failed to get response from AI agent');
      
      const data = await response.json();
      
      let content = '';
      if (Array.isArray(data)) {
        content = data[0]?.output || data[0]?.text || JSON.stringify(data[0]);
      } else {
        content = data.output || data.text || JSON.stringify(data);
      }

      setDoctorMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: content,
        timestamp: Date.now(),
      }]);
      
      // Also trigger the map search if a specialization is detected (simple heuristic)
      if (userMsg.content.length < 50) {
        handleDoctorSearch(userMsg.content);
      }
    } catch (error) {
      console.error('Doctor Chat Agent Error:', error);
      setDoctorMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "I'm sorry, I'm having trouble finding doctors right now. Please try again.",
        timestamp: Date.now(),
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDoctorSearch = async (term: string) => {
    setIsSearchingDoctors(true);
    try {
      const results = await findNearbyDoctors(term, location?.lat, location?.lng);
      setNearbyDoctors(results);
    } catch (error) {
      console.error(error);
    } finally {
      setIsSearchingDoctors(false);
    }
  };

  const NavItem = ({ icon: Icon, label, page }: { icon: any, label: string, page: Page }) => (
    <button 
      onClick={() => { setCurrentPage(page); setIsMenuOpen(false); }}
      className={cn(
        "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300",
        currentPage === page ? "bg-brand-gold/20 text-brand-gold" : "text-white/60 hover:text-white hover:bg-white/5"
      )}
    >
      <Icon size={20} />
      <span className="font-medium">{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen bg-brand-black text-white selection:bg-brand-gold/30">
      {/* Navigation Rail / Mobile Header */}
      <header className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/5 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setCurrentPage('home')}>
          <div className="w-10 h-10 bg-brand-gold rounded-full flex items-center justify-center text-black shadow-[0_0_20px_rgba(212,175,55,0.3)]">
            <Stethoscope size={22} />
          </div>
          <h1 className="text-xl font-bold tracking-tight serif">HealthNavigator</h1>
        </div>

        <nav className="hidden md:flex items-center gap-2">
          <NavItem icon={Home} label="Home" page="home" />
          <NavItem icon={Activity} label="Symptoms" page="checker" />
          <NavItem icon={Search} label="Doctors" page="doctors" />
          <NavItem icon={Heart} label="Tips" page="tips" />
          <button 
            onClick={() => setCurrentPage('cart')}
            className={cn(
              "relative flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300",
              currentPage === 'cart' ? "bg-brand-gold/20 text-brand-gold" : "text-white/60 hover:text-white hover:bg-white/5"
            )}
          >
            <ShoppingBag size={20} />
            <span className="font-medium">Cart</span>
            {cart.length > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-brand-gold text-black text-[10px] font-bold rounded-full flex items-center justify-center">
                {cart.length}
              </span>
            )}
          </button>
          {user ? (
            <>
              <NavItem icon={LayoutDashboard} label="Dashboard" page="dashboard" />
              <button 
                onClick={handleLogout}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-white/40 hover:text-red-500 hover:bg-red-500/5 transition-all"
              >
                <LogOut size={20} />
              </button>
            </>
          ) : (
            <button 
              onClick={() => setCurrentPage('auth')}
              className="bg-brand-gold text-black px-6 py-2.5 rounded-full font-bold hover:bg-brand-gold/90 transition-all ml-4"
            >
              Sign In
            </button>
          )}
          <button 
            onClick={() => setCurrentPage('emergency')}
            className="ml-4 px-6 py-2 bg-red-600 hover:bg-red-700 rounded-full text-sm font-bold transition-all shadow-lg shadow-red-900/20"
          >
            EMERGENCY
          </button>
        </nav>

        <button className="md:hidden" onClick={() => setIsMenuOpen(!isMenuOpen)}>
          {isMenuOpen ? <X /> : <Menu />}
        </button>
      </header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-40 bg-brand-black pt-24 px-6 md:hidden"
          >
            <div className="flex flex-col gap-4">
              <NavItem icon={Home} label="Home" page="home" />
              <NavItem icon={Activity} label="Symptom Checker" page="checker" />
              <NavItem icon={Search} label="Find Doctors" page="doctors" />
              <NavItem icon={Heart} label="Health Tips" page="tips" />
              <NavItem icon={ShoppingBag} label={`Cart (${cart.length})`} page="cart" />
              {user && (
                <NavItem icon={LayoutDashboard} label="Dashboard" page="dashboard" />
              )}
              <button 
                onClick={() => { setCurrentPage('emergency'); setIsMenuOpen(false); }}
                className="w-full py-4 bg-red-600 rounded-2xl font-bold text-lg"
              >
                EMERGENCY HELP
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="pt-24 pb-12 px-6 max-w-7xl mx-auto min-h-screen">
        <AnimatePresence mode="wait">
          {currentPage === 'home' && (
            <motion.div 
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-12"
            >
              {/* Hero */}
              <section className="relative py-12 overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-muted to-brand-black border border-white/5">
                <div className="absolute top-0 right-0 w-1/2 h-full opacity-20">
                  <img 
                    src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=2070&auto=format&fit=crop" 
                    alt="Medical" 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="relative z-10 px-12 max-w-2xl">
                  <h2 className="text-5xl font-bold serif mb-6 leading-tight">Your Intelligent <span className="text-brand-gold">Health Companion</span></h2>
                  <p className="text-white/60 text-lg mb-8 leading-relaxed">
                    Access world-class symptom analysis and connect with top specialists in India, all in one place.
                  </p>
                  <button 
                    onClick={() => setCurrentPage('checker')}
                    className="group bg-white text-black px-8 py-4 rounded-full font-bold flex items-center gap-3 hover:bg-brand-gold transition-all"
                  >
                    Check Symptoms <ArrowRight className="group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </section>

              {/* Services Grid */}
              <section>
                <h3 className="text-2xl font-bold serif mb-8 flex items-center gap-3">
                  Our Services <div className="h-px flex-1 bg-white/10" />
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <ServiceCard 
                    title="Symptom Checker" 
                    desc="AI-powered analysis of your health concerns with probability-based insights."
                    img="https://images.unsplash.com/photo-1584981485782-239463db8918?q=80&w=2070&auto=format&fit=crop"
                    onClick={() => setCurrentPage('checker')}
                    icon={Activity}
                  />
                  <ServiceCard 
                    title="Doctor Finder" 
                    desc="Locate top specialists near you based on distance, cost, and ratings."
                    img="https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=2070&auto=format&fit=crop"
                    onClick={() => setCurrentPage('doctors')}
                    icon={Search}
                  />
                  <ServiceCard 
                    title="Health Tips" 
                    desc="Culturally aware health advice tailored for the Indian lifestyle."
                    img="https://images.unsplash.com/photo-1506126613408-eca07ce68773?q=80&w=2070&auto=format&fit=crop"
                    onClick={() => setCurrentPage('tips')}
                    icon={Heart}
                  />
                </div>
              </section>

              {/* Stats / Trust */}
              <section className="grid grid-cols-2 md:grid-cols-4 gap-6 py-12 border-y border-white/5">
                <StatItem label="Active Users" value="50k+" />
                <StatItem label="Specialists" value="10k+" />
                <StatItem label="Cities Covered" value="100+" />
                <StatItem label="Accuracy" value="94%" />
              </section>
            </motion.div>
          )}

          {currentPage === 'checker' && (
            <motion.div 
              key="checker"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-4xl mx-auto h-[calc(100vh-11rem)] flex flex-col relative"
            >
              <div className="mb-4">
                <h2 className="text-3xl font-bold serif mb-1">Symptom Checker</h2>
                <p className="text-white/50 text-sm">Describe how you feel, and our AI will provide a preliminary analysis.</p>
              </div>

              <div className="flex-1 overflow-y-auto space-y-6 pr-2 pb-32 custom-scrollbar">
                {messages.length === 1 && (
                  <div className="py-12 space-y-8">
                    {recentSearches.length > 0 && (
                      <div className="space-y-3">
                        <p className="text-[10px] font-bold text-white/30 uppercase tracking-[0.2em]">Recent Searches</p>
                        <div className="flex flex-wrap gap-2">
                          {recentSearches.map((s, i) => (
                            <button 
                              key={i} 
                              onClick={() => { setInput(s); }}
                              className="px-4 py-2 glass rounded-full text-xs text-white/60 hover:text-brand-gold hover:border-brand-gold/30 transition-all"
                            >
                              {s}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    <div className="space-y-3">
                      <p className="text-[10px] font-bold text-white/30 uppercase tracking-[0.2em]">Trending in India</p>
                      <div className="flex flex-wrap gap-2">
                        {trendingTopics.map((topic, i) => (
                          <button 
                            key={i} 
                            onClick={() => { setInput(topic); }}
                            className="px-4 py-2 glass rounded-full text-xs text-white/60 hover:text-brand-gold hover:border-brand-gold/30 transition-all flex items-center gap-2"
                          >
                            <Activity size={12} className="text-brand-gold" />
                            {topic}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {messages.map((msg) => (
                  <div key={msg.id} className={cn("flex flex-col", msg.role === 'user' ? "items-end" : "items-start")}>
                    <div className={cn(
                      "max-w-[85%] p-5 rounded-3xl",
                      msg.role === 'user' ? "bg-brand-gold text-black rounded-tr-none" : "glass border border-white/10 rounded-tl-none"
                    )}>
                      <div className="prose prose-invert prose-sm">
                        <Markdown>{msg.content}</Markdown>
                      </div>
                    </div>
                    {msg.analysis && (
                      <div className="mt-4 w-full grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="glass-card p-6 rounded-3xl">
                          <h4 className="text-brand-gold text-xs font-bold uppercase tracking-widest mb-4">Possible Conditions</h4>
                          <div className="space-y-4">
                            {msg.analysis.possible_conditions.map((c, i) => (
                              <div key={i} className="border-b border-white/5 pb-3 last:border-0">
                                <div className="flex justify-between mb-1">
                                  <span className="font-semibold">{c.name}</span>
                                  <span className="text-xs text-brand-gold">{c.probability}</span>
                                </div>
                                <p className="text-xs text-white/40">{c.reason}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className="space-y-4">
                          <div className="glass-card p-6 rounded-3xl flex items-center justify-between">
                            <div>
                              <p className="text-white/40 text-xs font-bold uppercase tracking-widest mb-1">Specialist</p>
                              <p className="font-bold text-lg">{msg.analysis.recommended_specialist}</p>
                            </div>
                            <div className="flex gap-2">
                              <button 
                                onClick={() => addToCart({ name: `Dr. ${msg.analysis!.recommended_specialist} Specialist`, specialty: msg.analysis!.recommended_specialist })}
                                className="w-10 h-10 bg-brand-gold text-black rounded-full flex items-center justify-center hover:scale-110 transition-all shadow-[0_0_15px_rgba(212,175,55,0.3)]"
                                title="Book Appointment"
                              >
                                <ShoppingBag size={18} />
                              </button>
                              <button 
                                onClick={() => { setCurrentPage('doctors'); setDoctorSearchTerm(msg.analysis!.recommended_specialist); handleDoctorSearch(msg.analysis!.recommended_specialist); }}
                                className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-brand-gold hover:text-black transition-all"
                                title="Search Nearby"
                              >
                                <Search size={18} />
                              </button>
                            </div>
                          </div>
                          <div className="glass-card p-6 rounded-3xl">
                            <p className="text-white/40 text-xs font-bold uppercase tracking-widest mb-2">Urgency</p>
                            <div className={cn(
                              "inline-block px-4 py-1 rounded-full text-sm font-bold",
                              msg.analysis.urgency_level === 'Emergency' ? "bg-red-500/20 text-red-500" : "bg-brand-gold/20 text-brand-gold"
                            )}>
                              {msg.analysis.urgency_level}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
                {isLoading && (
                  <div className="flex items-center gap-3 text-white/40 italic">
                    <Loader2 className="animate-spin" size={16} />
                    Analyzing symptoms...
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Minimal Bottom Search Bar */}
              <div className="absolute bottom-0 left-0 right-0 pt-10 pb-2 bg-gradient-to-t from-brand-black via-brand-black/90 to-transparent z-20">
                <form onSubmit={handleSendSymptom} className="relative max-w-3xl mx-auto px-2">
                  <div className="glass border border-white/10 rounded-2xl flex items-center px-4 py-1 focus-within:border-brand-gold/50 transition-all shadow-2xl bg-brand-black/40 backdrop-blur-md">
                    <input 
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Message AI Health Navigator..."
                      className="flex-1 bg-transparent py-4 px-2 focus:outline-none text-sm text-white placeholder:text-white/20"
                    />
                    <button 
                      type="submit"
                      disabled={!input.trim() || isLoading}
                      className={cn(
                        "w-10 h-10 rounded-xl flex items-center justify-center transition-all shrink-0",
                        input.trim() && !isLoading ? "bg-brand-gold text-black shadow-[0_0_15px_rgba(212,175,55,0.3)]" : "bg-white/5 text-white/20"
                      )}
                    >
                      {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                    </button>
                  </div>
                  <p className="text-[9px] text-center text-white/20 mt-2 uppercase tracking-widest font-medium">
                    AI Health Navigator can provide incorrect info. Verify with a doctor.
                  </p>
                </form>
              </div>
            </motion.div>
          )}

          {currentPage === 'doctors' && (
            <motion.div 
              key="doctors"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-10"
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                  <h2 className="text-4xl font-bold serif mb-2">Find Specialists</h2>
                  <p className="text-white/50">Top-rated doctors in your vicinity, verified and reviewed.</p>
                </div>
              </div>

              {/* Doctor Chat Agent */}
              <div className="glass-card p-6 rounded-[2.5rem] border border-white/10 bg-brand-gold/5">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-brand-gold rounded-2xl flex items-center justify-center text-black">
                    <Bot size={22} />
                  </div>
                  <div>
                    <h4 className="font-bold serif">Doctor Locator AI</h4>
                    <p className="text-[10px] text-brand-gold uppercase tracking-widest font-bold">Powered by n8n</p>
                  </div>
                </div>

                <div className="max-h-60 overflow-y-auto space-y-4 mb-6 pr-2 custom-scrollbar">
                  {doctorMessages.map((msg) => (
                    <div key={msg.id} className={cn("flex flex-col", msg.role === 'user' ? "items-end" : "items-start")}>
                      <div className={cn(
                        "max-w-[85%] p-4 rounded-2xl text-sm",
                        msg.role === 'user' ? "bg-brand-gold text-black rounded-tr-none" : "bg-white/5 border border-white/10 rounded-tl-none"
                      )}>
                        <Markdown>{msg.content}</Markdown>
                      </div>
                    </div>
                  ))}
                  {isLoading && (
                    <div className="flex items-center gap-2 text-white/30 text-xs italic">
                      <Loader2 className="animate-spin" size={12} />
                      Searching for specialists...
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                <form onSubmit={handleSendDoctorChat} className="relative">
                  <input 
                    value={doctorInput}
                    onChange={(e) => setDoctorInput(e.target.value)}
                    placeholder="Ask e.g. 'Find me a good cardiologist in Delhi'..."
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 pr-14 focus:outline-none focus:border-brand-gold text-sm"
                  />
                  <button 
                    type="submit"
                    disabled={!doctorInput.trim() || isLoading}
                    className={cn(
                      "absolute right-2 top-2 bottom-2 w-10 rounded-xl flex items-center justify-center transition-all",
                      doctorInput.trim() && !isLoading ? "bg-brand-gold text-black" : "bg-white/5 text-white/20"
                    )}
                  >
                    <Send size={18} />
                  </button>
                </form>
              </div>

              {/* Specialization Categories */}
              <div className="space-y-4">
                <h4 className="text-[10px] font-bold text-white/30 uppercase tracking-[0.2em] px-2">Browse by Specialization</h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                  {specializations.map((spec) => (
                    <button
                      key={spec.name}
                      onClick={() => {
                        setDoctorSearchTerm(spec.name);
                        handleDoctorSearch(spec.name);
                        // Also add to chat for context
                        handleSendDoctorChat(undefined, `Find me a ${spec.name}`);
                      }}
                      className={cn(
                        "p-4 glass rounded-2xl flex flex-col items-center gap-3 transition-all hover:border-brand-gold/50 group",
                        doctorSearchTerm === spec.name ? "border-brand-gold/50 bg-brand-gold/5" : "border-white/5"
                      )}
                    >
                      <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center group-hover:bg-brand-gold group-hover:text-black transition-all">
                        <spec.icon size={20} />
                      </div>
                      <span className="text-xs font-semibold text-white/70 group-hover:text-white">{spec.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {isSearchingDoctors ? (
                <div className="py-24 flex flex-col items-center gap-4 text-white/40">
                  <Loader2 className="animate-spin" size={48} />
                  <p className="text-lg font-medium">Scanning nearby clinics and hospitals...</p>
                </div>
              ) : nearbyDoctors ? (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 space-y-6">
                    <div className="glass-card p-8 rounded-[2rem]">
                      <div className="prose prose-invert max-w-none mb-8">
                        <Markdown>{nearbyDoctors.text}</Markdown>
                      </div>

                      <div className="border-t border-white/10 pt-8">
                        <h4 className="text-xl font-bold serif mb-6">Quick Book Appointments</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="bg-white/5 p-6 rounded-2xl border border-white/5 hover:border-brand-gold/30 transition-all flex items-center justify-between group">
                              <div>
                                <h5 className="font-bold mb-1">Dr. Recommended {i}</h5>
                                <p className="text-xs text-white/40 mb-2">{doctorSearchTerm || 'Specialist'}</p>
                                <p className="text-brand-gold font-bold">₹{500 + (i * 250)}</p>
                              </div>
                              <button 
                                onClick={() => addToCart({ name: `Dr. Recommended ${i}`, specialty: doctorSearchTerm, fee: 500 + (i * 250) })}
                                className="bg-brand-gold text-black p-3 rounded-xl opacity-0 group-hover:opacity-100 transition-all hover:scale-110"
                              >
                                <ShoppingBag size={20} />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-6">
                    <h4 className="text-xs font-bold uppercase tracking-widest text-white/40 px-2">Verified Locations</h4>
                    {nearbyDoctors.grounding?.map((chunk: any, i: number) => chunk.maps && (
                      <a 
                        key={i}
                        href={chunk.maps.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="glass-card p-6 rounded-3xl flex items-start gap-4 group"
                      >
                        <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center group-hover:bg-brand-gold group-hover:text-black transition-all">
                          <MapPin size={24} />
                        </div>
                        <div>
                          <h5 className="font-bold mb-1">{chunk.maps.title}</h5>
                          <p className="text-xs text-white/40 mb-3">View on Google Maps</p>
                          <div className="flex items-center gap-1 text-brand-gold">
                            <Star size={12} fill="currentColor" />
                            <Star size={12} fill="currentColor" />
                            <Star size={12} fill="currentColor" />
                            <Star size={12} fill="currentColor" />
                            <Star size={12} fill="currentColor" />
                          </div>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="py-24 glass rounded-[2rem] border-dashed border-white/10 flex flex-col items-center text-center px-6">
                  <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6">
                    <Search size={32} className="text-white/20" />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">Start your search</h3>
                  <p className="text-white/40 max-w-md">Enter a specialization or doctor name to find the best healthcare providers near you.</p>
                </div>
              )}
            </motion.div>
          )}

          {currentPage === 'emergency' && (
            <motion.div 
              key="emergency"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="max-w-3xl mx-auto text-center space-y-12 py-12"
            >
              <div className="w-32 h-32 bg-red-600/20 rounded-full flex items-center justify-center mx-auto animate-pulse">
                <PhoneCall size={64} className="text-red-600" />
              </div>
              <div>
                <h2 className="text-6xl font-bold serif mb-6 text-red-600">Emergency Help</h2>
                <p className="text-xl text-white/60 leading-relaxed">
                  If you are experiencing severe chest pain, difficulty breathing, or heavy bleeding, call emergency services immediately.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <EmergencyAction 
                  number="108" 
                  label="Ambulance Service" 
                  desc="Centralized emergency medical services in India."
                />
                <EmergencyAction 
                  number="112" 
                  label="National Emergency" 
                  desc="All-in-one emergency helpline number."
                />
              </div>
              <div className="glass-card p-8 rounded-[2rem] text-left">
                <h4 className="font-bold mb-4 flex items-center gap-2 text-red-500">
                  <AlertCircle size={20} /> Critical Symptoms
                </h4>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 text-white/60">
                  <li>• Sudden weakness or numbness</li>
                  <li>• Severe allergic reactions</li>
                  <li>• Loss of consciousness</li>
                  <li>• Severe head injuries</li>
                  <li>• Poisoning or overdose</li>
                  <li>• Uncontrolled bleeding</li>
                </ul>
              </div>
            </motion.div>
          )}

          {currentPage === 'tips' && (
            <motion.div 
              key="tips"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-12"
            >
              <div className="text-center max-w-2xl mx-auto">
                <h2 className="text-5xl font-bold serif mb-4">Wellness & <span className="text-brand-gold">Vitality</span></h2>
                <p className="text-white/50">Expert health advice tailored for the Indian context, focusing on prevention and holistic care.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {displayedTips.map((tip, i) => (
                  <TipCard 
                    key={i}
                    title={tip.title}
                    content={tip.content}
                    tag={tip.tag}
                  />
                ))}
              </div>
            </motion.div>
          )}

          {currentPage === 'auth' && (
            <Auth onAuthSuccess={() => setCurrentPage('home')} />
          )}

          {currentPage === 'cart' && (
            <Cart 
              items={cart} 
              user={user}
              onRemove={removeFromCart} 
              onCheckout={handleCheckout} 
              onSignIn={() => setCurrentPage('auth')}
            />
          )}

          {currentPage === 'dashboard' && user && (
            <Dashboard user={user} />
          )}
        </AnimatePresence>
      </main>

      <Toaster position="bottom-right" theme="dark" />

      {/* Footer */}
      <footer className="border-t border-white/5 py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-brand-gold rounded-full flex items-center justify-center text-black">
              <Stethoscope size={16} />
            </div>
            <span className="font-bold serif text-lg">HealthNavigator</span>
          </div>
          <div className="flex gap-8 text-sm text-white/40">
            <button onClick={() => setCurrentPage('home')} className="hover:text-brand-gold">Home</button>
            <button onClick={() => setCurrentPage('checker')} className="hover:text-brand-gold">Symptoms</button>
            <button onClick={() => setCurrentPage('doctors')} className="hover:text-brand-gold">Doctors</button>
            <button onClick={() => setCurrentPage('emergency')} className="hover:text-red-500">Emergency</button>
          </div>
          <p className="text-xs text-white/20">© 2026 AI Health Navigator. For informational purposes only.</p>
        </div>
      </footer>
    </div>
  );
}

function ServiceCard({ title, desc, img, onClick, icon: Icon }: any) {
  return (
    <button 
      onClick={onClick}
      className="group relative h-80 w-full rounded-[2rem] overflow-hidden glass-card text-left"
    >
      <img src={img} alt={title} className="absolute inset-0 w-full h-full object-cover opacity-30 group-hover:opacity-50 transition-opacity duration-500" referrerPolicy="no-referrer" />
      <div className="absolute inset-0 bg-gradient-to-t from-brand-black via-brand-black/50 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 p-8">
        <div className="w-12 h-12 bg-brand-gold rounded-2xl flex items-center justify-center text-black mb-4 group-hover:scale-110 transition-transform">
          <Icon size={24} />
        </div>
        <h4 className="text-2xl font-bold serif mb-2">{title}</h4>
        <p className="text-sm text-white/60 leading-relaxed">{desc}</p>
      </div>
    </button>
  );
}

function StatItem({ label, value }: { label: string, value: string }) {
  return (
    <div className="text-center">
      <p className="text-3xl font-bold text-brand-gold mb-1">{value}</p>
      <p className="text-xs uppercase tracking-widest text-white/40 font-bold">{label}</p>
    </div>
  );
}

function EmergencyAction({ number, label, desc }: { number: string, label: string, desc: string }) {
  return (
    <div className="glass-card p-8 rounded-[2rem] text-center group hover:border-red-500/50 transition-all">
      <p className="text-5xl font-bold text-red-600 mb-2">{number}</p>
      <h4 className="text-xl font-bold mb-2">{label}</h4>
      <p className="text-sm text-white/40">{desc}</p>
      <a 
        href={`tel:${number}`}
        className="mt-6 inline-flex items-center gap-2 bg-red-600 text-white px-8 py-3 rounded-full font-bold hover:bg-red-700 transition-all"
      >
        Call Now
      </a>
    </div>
  );
}

function TipCard({ title, content, tag }: { title: string, content: string, tag: string }) {
  return (
    <div className="glass-card p-8 rounded-[2rem] relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-4">
        <span className="text-[10px] font-bold uppercase tracking-widest bg-brand-gold/10 text-brand-gold px-3 py-1 rounded-full border border-brand-gold/20">
          {tag}
        </span>
      </div>
      <h4 className="text-2xl font-bold serif mb-4 group-hover:text-brand-gold transition-colors">{title}</h4>
      <p className="text-white/60 leading-relaxed">{content}</p>
    </div>
  );
}
