import React from "react";
import { motion } from "motion/react";
import { 
  Trophy, Users, Shield, ArrowRight, Play, Sparkles, 
  Tv, Heart, Flame, Globe, Cpu, CheckCircle2, 
  TrendingUp, Compass, ChevronRight, HardHat, CircleDot
} from "lucide-react";

interface LandingScreenProps {
  onEnterApp: () => void;
  isLoggedIn: boolean;
}

export default function LandingScreen({ onEnterApp, isLoggedIn }: LandingScreenProps) {
  // Key features
  const pillars = [
    {
      icon: <Users className="w-6 h-6 text-emerald-400" />,
      title: "Premium Squad builder",
      desc: "Draft a world-class 15-player squad. Manage a strict £100.0m salary budget cap and utilize strategic free transfers.",
      badge: "Tactical Draft"
    },
    {
      icon: <Cpu className="w-6 h-6 text-purple-400" />,
      title: "Real-time Live Points Engine",
      desc: "Points automatically recalculate in real-time as live matches progress, factoring in goals, assists, clean sheets, and cards.",
      badge: "Simulated Live Feed"
    },
    {
      icon: <Trophy className="w-6 h-6 text-amber-400" />,
      title: "Global Head-To-Head Leagues",
      desc: "Compete in custom private leagues against friends, or climb the standard global leaderboard against thousands of global managers.",
      badge: "H2H Rankings"
    },
    {
      icon: <Shield className="w-6 h-6 text-pink-500" />,
      title: "Anti-Request Forgery Guards",
      desc: "Backed by professional authentication sandbox architectures, securing your profiles, team line-ups, and league rankings.",
      badge: "Vault Secure"
    }
  ];

  // How to play guide
  const guidelines = [
    {
      step: "01",
      title: "Create Draft Profile",
      desc: "Sign up securely using our simulated sandbox auth or connecting with your social Google/Apple accounts."
    },
    {
      step: "02",
      title: "Assemble Starting XI",
      desc: "Pick your key players, designate a Captain (earning 2x points) and Vice-Captain, and calibrate your playing formation."
    },
    {
      step: "03",
      title: "Compete and Upgrade",
      desc: "Activate simulated live matches, earn achievements, and access features like wildcards with Workspace PRO."
    }
  ];

  // Featured reviews
  const testimonials = [
    {
      quote: "The live points simulator is incredibly detailed. Watching player points recalculate round by round is extremely addictive.",
      author: "Julio C.",
      role: "Division 1 Champion",
      rating: "5.0 ★"
    },
    {
      quote: "Workspace Champions brings high-fidelity premium designs. The dashboard is clean, fast, and completely responsive.",
      author: "Miriam K.",
      role: "PRO Manager",
      rating: "4.9 ★"
    }
  ];

  return (
    <div className="min-h-screen bg-[#04020a] text-slate-100 flex flex-col justify-between selection:bg-purple-500 selection:text-white relative overflow-hidden font-sans">
      
      {/* Immersive space gradient layout background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden select-none">
        <div className="absolute top-[5%] left-[10%] w-[650px] h-[650px] rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.06)_0%,transparent_70%)]"></div>
        <div className="absolute top-[40%] right-[5%] w-[800px] h-[800px] rounded-full bg-[radial-gradient(circle,rgba(123,95,214,0.05)_0%,transparent_75%)]"></div>
        <div className="absolute -bottom-[10%] left-[20%] w-[700px] h-[700px] rounded-full bg-[radial-gradient(circle,rgba(244,63,94,0.04)_0%,transparent_70%)]"></div>
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.003)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.003)_1px,transparent_1px)] bg-[size:80px_80px]"></div>
      </div>

      {/* Sticky top Navigation Bar */}
      <header className="relative w-full max-w-7xl mx-auto px-6 py-5 flex items-center justify-between z-50">
        <div className="flex items-center gap-3">
          <div className="p-1.5 rounded-xl border border-purple-500/25 bg-[#0c0618] flex items-center justify-center shadow-md">
            <img 
              className="w-8 h-8 object-contain" 
              src="/src/assets/images/app_logo_1780830907949.png" 
              alt="Workspace Champions" 
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-base font-extrabold tracking-tight text-white">
                Workspace Champions
              </span>
              <span className="text-[9px] px-1.5 py-0.5 bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 rounded-md uppercase font-black tracking-widest">
                v2.4 STABLE
              </span>
            </div>
            <p className="text-[10px] font-mono font-bold leading-none mt-0.5 text-slate-400">
              The Premium Football Fantasy Simulator
            </p>
          </div>
        </div>

        {/* Action controls widgets */}
        <div className="flex items-center gap-3">
          <button 
            type="button"
            onClick={onEnterApp}
            className="hidden sm:flex text-xs font-black uppercase tracking-wider py-2.5 px-4 rounded-xl border border-slate-800 hover:border-slate-700 bg-slate-950 text-slate-300 hover:text-white transition duration-200 cursor-pointer"
          >
            {isLoggedIn ? "Dashboard" : "Sign In"}
          </button>
          
          <button 
            type="button"
            onClick={onEnterApp}
            className="text-xs font-black uppercase tracking-wider py-2.5 px-5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-sans shadow-lg shadow-emerald-500/10 cursor-pointer flex items-center gap-1.5 group hover:scale-[1.02] active:scale-[0.98] transition"
          >
            <span>Launch Arena</span>
            <ArrowRight className="w-3.5 h-3.5 stroke-[3] group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </header>

      {/* Main Container Hero */}
      <main className="relative flex-1 flex flex-col z-30">
        
        {/* HERO SECTION */}
        <section className="w-full max-w-7xl mx-auto px-6 py-12 md:py-20 flex flex-col items-center text-center gap-8">
          
          {/* Animated floating prompt */}
          <motion.div 
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-purple-500/20 bg-purple-500/5 text-purple-300 text-[10px] font-black uppercase tracking-wider shadow-inner"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400 fill-amber-400/20" />
            <span>2026 Season Launch Draft is Officially Active</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
          </motion.div>

          {/* Majestic Heading */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="flex flex-col gap-4"
          >
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black font-sans tracking-tight leading-none text-white max-w-4xl">
              Manage Your Dream Squad.<br className="hidden sm:inline" /> Conquer The <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400">Workspace Cup.</span>
            </h1>
            <p className="text-sm sm:text-base md:text-lg max-w-2xl mx-auto leading-relaxed text-slate-400 font-medium">
              Join the elite corporate sandbox. Build your 15-player tactical lineup, lock custom formations, track simulated live matches step-by-step, and challenge pro managers globally.
            </p>
          </motion.div>

          {/* Primary CTA Buttons */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center gap-4 justify-center"
          >
            <button
              onClick={onEnterApp}
              className="w-full sm:w-auto py-4 px-8 rounded-2xl bg-gradient-to-r from-emerald-550 via-teal-500 to-cyan-500 text-slate-950 font-extrabold text-sm tracking-wider uppercase shadow-xl shadow-emerald-500/10 hover:brightness-110 hover:-translate-y-0.5 active:translate-y-0 transition cursor-pointer flex items-center justify-center gap-2 group"
            >
              <Play className="w-4 h-4 fill-current stroke-[2]" />
              <span>{isLoggedIn ? "Open Manager App" : "Play & Draft Now"}</span>
              <ArrowRight className="w-4 h-4 stroke-[3] group-hover:translate-x-1 transition-transform" />
            </button>

            <a
              href="#learn-more"
              className="w-full sm:w-auto py-4 px-8 rounded-2xl border border-slate-800 hover:border-slate-700 bg-slate-950/60 text-slate-300 hover:text-white transition font-bold text-sm tracking-wide text-center"
            >
              Explore Game Pillars
            </a>
          </motion.div>

          {/* Visual Showcase: Floating Pitch Card Preview */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="w-full max-w-4xl mt-6 rounded-3xl border border-slate-850 bg-slate-950/45 p-4 md:p-6 shadow-2xl relative"
          >
            {/* Visual Header bar simulating a pro league game screen */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-900 mb-6">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-red-500"></span>
                <span className="w-3 h-3 rounded-full bg-yellow-500"></span>
                <span className="w-3 h-3 rounded-full bg-green-500"></span>
                <span className="text-[10px] font-mono text-slate-500 ml-2">SIMULATION_SCREENSHOT_2026.PNG</span>
              </div>
              <div className="flex items-center gap-2 bg-[#090514] px-3 py-1 border border-purple-500/10 rounded-lg">
                <CircleDot className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
                <span className="text-[9px] font-mono font-bold text-slate-300 uppercase">Matchday Live Tick</span>
              </div>
            </div>

            {/* Simulated Pitch Graphic */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              
              <div className="md:col-span-4 flex flex-col gap-4 text-left">
                <span className="text-[9px] font-black uppercase text-purple-400 tracking-widest">TACTICAL FORMATION</span>
                <h3 className="text-xl font-black text-slate-100 leading-tight">Interactive 4-4-2 Pitch</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Design lines of defense and midfields. Designate world superstars as team captains and swap them on the fly based on form and fixtures schedule.
                </p>
                
                {/* Stats badge */}
                <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800 flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-400 font-mono font-bold">15</div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-200">Starting Pool</h4>
                    <p className="text-[10px] text-slate-500">11 Active Starters, 4 Bench Subs</p>
                  </div>
                </div>
              </div>

              {/* Graphical Pitch Render (Mini Mock) */}
              <div className="md:col-span-8 bg-gradient-to-b from-emerald-950/20 to-slate-950 border border-emerald-950/50 rounded-2xl h-[280px] p-4 flex flex-col justify-between relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(16,185,129,0.06)_0%,transparent_80%)]"></div>
                <div className="absolute top-[50%] left-[50%] -translate-x-1/2 -translate-y-1/2 w-48 h-48 rounded-full border border-emerald-500/10 pointer-events-none"></div>
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-80 h-14 border border-t-0 border-emerald-500/10 pointer-events-none"></div>
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-80 h-14 border border-b-0 border-emerald-500/10 pointer-events-none"></div>

                {/* Forwards Row */}
                <div className="flex justify-center gap-16 relative z-10 pt-2">
                  <div className="flex flex-col items-center">
                    <div className="w-9 h-9 rounded-full bg-purple-500 text-white font-mono text-[10px] font-bold flex items-center justify-center border-2 border-white shadow-lg">L.M</div>
                    <span className="text-[9px] font-bold text-slate-100 mt-1 bg-slate-900/95 px-1.5 py-0.5 rounded border border-slate-800">Messi (C)</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <div className="w-9 h-9 rounded-full bg-emerald-500 text-white font-mono text-[10px] font-bold flex items-center justify-center border-2 border-white shadow-lg">L.Y</div>
                    <span className="text-[9px] font-bold text-slate-100 mt-1 bg-slate-900/95 px-1.5 py-0.5 rounded border border-slate-800">Yamal</span>
                  </div>
                </div>

                {/* Midfield Row */}
                <div className="flex justify-around relative z-10 px-8">
                  <div className="flex flex-col items-center">
                    <div className="w-8 h-8 rounded-full bg-slate-800 text-emerald-450 text-[9px] font-bold flex items-center justify-center border border-slate-705 shadow">J.B</div>
                    <span className="text-[8px] text-slate-400 mt-1 bg-slate-905 px-1 py-0.2 rounded">Bellingham</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <div className="w-8 h-8 rounded-full bg-slate-800 text-emerald-450 text-[9px] font-bold flex items-center justify-center border border-slate-705 shadow">J.M</div>
                    <span className="text-[8px] text-slate-400 mt-1 bg-slate-905 px-1 py-0.2 rounded">Musiala</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <div className="w-8 h-8 rounded-full bg-slate-800 text-emerald-450 text-[9px] font-bold flex items-center justify-center border border-slate-705 shadow">B.S</div>
                    <span className="text-[8px] text-slate-400 mt-1 bg-slate-905 px-1 py-0.2 rounded">Saka</span>
                  </div>
                </div>

                {/* Defenders Row */}
                <div className="flex justify-around relative z-10 px-4">
                  <div className="flex flex-col items-center">
                    <div className="w-8 h-8 rounded-full bg-slate-800 text-slate-300 text-[9px] font-bold flex items-center justify-center border border-slate-705 shadow">C.R</div>
                    <span className="text-[8px] text-slate-404 text-slate-400 mt-0.5">Romero</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <div className="w-8 h-8 rounded-full bg-slate-800 text-slate-300 text-[9px] font-bold flex items-center justify-center border border-slate-705 shadow">M.Q</div>
                    <span className="text-[8px] text-slate-404 text-slate-400 mt-0.5">Marquinhos</span>
                  </div>
                </div>

                {/* Goal Keeper */}
                <div className="flex justify-center relative z-10 pb-1">
                  <div className="flex flex-col items-center">
                    <div className="w-8 h-8 rounded-full bg-amber-500 text-slate-950 text-[9px] font-mono font-bold flex items-center justify-center border border-white shadow">E.M</div>
                    <span className="text-[8px] text-slate-400 mt-0.5">Martinez</span>
                  </div>
                </div>

              </div>

            </div>
          </motion.div>

        </section>

        {/* CORE WORKSPACE GAME PILLARS SECTION */}
        <section id="learn-more" className="w-full max-w-7xl mx-auto px-6 py-16 border-t border-slate-900 flex flex-col gap-12">
          
          <div className="text-center max-w-2xl mx-auto flex flex-col gap-2">
            <span className="text-[10px] font-black uppercase text-purple-400 tracking-wider">GAMEPLAY FEATURES</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Built For High Strength Tacticians</h2>
            <p className="text-xs sm:text-sm text-slate-400">Everything you expect from an elite fantasy engine, packaged with premium designs and instant response speeds.</p>
          </div>

          {/* Bento Columns Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {pillars.map((item, idx) => (
              <div 
                key={idx}
                className="bg-slate-950/50 hover:bg-[#0c081c]/60 border border-slate-850 hover:border-[#211545] p-6 rounded-2xl flex flex-col justify-between gap-5 transition duration-200 group h-full shadow"
              >
                <div className="flex flex-col gap-3">
                  <div className="p-3 w-fit rounded-xl bg-[#090514] border border-purple-500/10 text-purple-400 group-hover:scale-105 transition-transform">
                    {item.icon}
                  </div>
                  <div>
                    <span className="text-[9px] font-black uppercase tracking-wider text-slate-500">{item.badge}</span>
                    <h3 className="text-base font-bold text-slate-100 mt-1 font-sans">{item.title}</h3>
                  </div>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed font-semibold">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>

        </section>

        {/* HOW TO DRAFT TIMELINE STEP GUIDE */}
        <section className="w-full bg-[#06040f] py-16 border-y border-slate-900">
          <div className="max-w-7xl mx-auto px-6 flex flex-col gap-12">
            
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="max-w-xl text-left flex flex-col gap-2">
                <span className="text-[10px] font-black uppercase text-emerald-400 tracking-wider">SIMULATED BLUEPRINT GUIDE</span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Draft Profile in Under Two Minutes</h2>
                <p className="text-xs text-slate-400 leading-relaxed font-semibold">
                  We have fully mapped out the game mechanics. Access a live simulation, test transfers, or buy wildcard subscriptions directly on the sandbox.
                </p>
              </div>
              
              <button
                onClick={onEnterApp}
                className="w-fit py-3 px-6 bg-slate-900 hover:bg-slate-850 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition flex items-center gap-1.5 cursor-pointer self-start md:self-auto"
              >
                <span>Draft New Team</span>
                <ChevronRight className="w-4 h-4 text-slate-500" />
              </button>
            </div>

            {/* Timeline Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {guidelines.map((item, idx) => (
                <div key={idx} className="flex flex-col gap-4 relative">
                  {/* Step counter */}
                  <div className="flex items-center gap-3">
                    <span className="text-2xl font-black font-mono text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-purple-500">{item.step}</span>
                    <div className="h-px grow bg-slate-900"></div>
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-200">{item.title}</h3>
                    <p className="text-xs text-slate-440 text-slate-400 mt-2 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </section>

        {/* REVIEWS & COMMUNITY PROMOTIONS */}
        <section className="w-full max-w-7xl mx-auto px-6 py-16 flex flex-col gap-12">
          
          <div className="text-center max-w-2xl mx-auto flex flex-col gap-2">
            <span className="text-[10px] font-black uppercase text-amber-500 tracking-wider">MANAGER EXPERIENCES</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Approved by Elite Tacticians</h2>
            <p className="text-xs text-slate-400">Discover why users choose Workspace Champions for running custom high stakes fantasy simulations.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {testimonials.map((t, idx) => (
              <div 
                key={idx}
                className="p-6 rounded-2xl border border-slate-850 bg-slate-950/30 flex flex-col justify-between gap-4"
              >
                <div className="flex justify-between items-center text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center font-bold text-purple-400 font-mono">
                      {t.author.charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold text-slate-200">{t.author}</p>
                      <p className="text-[9px] text-slate-500">{t.role}</p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-400 font-bold tracking-tight">
                    {t.rating}
                  </span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed font-semibold italic text-left">
                  "{t.quote}"
                </p>
              </div>
            ))}
          </div>

          {/* Quick Stats banner */}
          <div className="p-6 rounded-3xl border border-dashed border-slate-850 bg-[#06040f] flex flex-col sm:flex-row items-center justify-around gap-6 text-center">
            <div>
              <p className="text-xl font-mono font-black text-white">£100.0m</p>
              <p className="text-[10px] uppercase font-bold text-slate-500 mt-1">Starting Salary Cap</p>
            </div>
            <div className="hidden sm:block h-8 w-px bg-slate-900"></div>
            <div>
              <p className="text-xl font-mono font-black text-white">4 Matchdays</p>
              <p className="text-[10px] uppercase font-bold text-slate-500 mt-1">Simulated Tournament Rounds</p>
            </div>
            <div className="hidden sm:block h-8 w-px bg-slate-900"></div>
            <div>
              <p className="text-xl font-mono font-black text-white">15 Total</p>
              <p className="text-[10px] uppercase font-bold text-slate-500 mt-1">Simulated Soccer Players Pool</p>
            </div>
          </div>

        </section>

      </main>

      {/* FOOTER COHESIVE SYSTEM */}
      <footer className="py-8 text-center border-t border-slate-900 bg-[#04020a]/80 text-[11px] font-semibold text-slate-500 mt-12">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p>© 2026 Workspace Champions Cup, Ltd. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:text-slate-350 transition">Privacy Guidelines</a>
            <span>•</span>
            <a href="#" className="hover:text-slate-350 transition">Cookie Settings</a>
            <span>•</span>
            <a href="#" className="hover:text-slate-350 transition">Workspace Developer Terms</a>
          </div>
        </div>
      </footer>

    </div>
  );
}
