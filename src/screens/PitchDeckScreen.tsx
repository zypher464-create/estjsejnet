/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Briefcase, Database, Cpu, Globe, Key, ShieldCheck, Zap, TrendingUp, DollarSign,
  ChevronRight, Play, Eye, BookOpen, Layers, GitBranch, ArrowUpRight, BarChart3,
  Award, MessageSquare, Flame, CheckCircle, Smartphone, AlertTriangle, Hammer, Users
} from "lucide-react";

export default function PitchDeckScreen() {
  const [activeSegment, setActiveSegment] = useState<"executive" | "business" | "tech" | "db" | "ai" | "mcp" | "gtm" | "roadmap" | "risk">("executive");
  const [activeTable, setActiveTable] = useState<string>("users");
  
  // Financial Simulator State
  const [targetSOMUserCount, setTargetSOMUserCount] = useState<number>(1200000); // 1.2M users base
  const [conversionRatePro, setConversionRatePro] = useState<number>(4.2); // 4.2% convert
  const [conversionRateAdvantage, setConversionRateAdvantage] = useState<number>(1.8); // 1.8% convert

  // Calculate projected revenues
  const proMonthlyFee = 4.99;
  const advantageOneTimeFee = 1.99;
  
  const proSubscribers = Math.round((targetSOMUserCount * conversionRatePro) / 100);
  const advantageBuyers = Math.round((targetSOMUserCount * conversionRateAdvantage) / 100);

  // Over a 3-month tournament lifecycle
  const proRevenue = proSubscribers * proMonthlyFee * 3;
  const advantageRevenue = advantageBuyers * advantageOneTimeFee;
  const totalProjectedRevenue = proRevenue + advantageRevenue;

  // Database Schema specifications
  const dbTables = [
    {
      id: "users",
      name: "Users",
      desc: "Stores central user account records synchronized with Supabase Auth.",
      columns: [
        { name: "id", type: "UUID (Primary Key)", desc: "References auth.users(id)" },
        { name: "email", type: "VARCHAR", desc: "Unique email address" },
        { name: "full_name", type: "VARCHAR", desc: "User's display or real name" },
        { name: "team_name", type: "VARCHAR", desc: "User's Fantasy Squad Name" },
        { name: "country", type: "VARCHAR", desc: "Country category (e.g. Kenya, Ethiopia)" },
        { name: "favorite_team", type: "VARCHAR", desc: "National team supported" },
        { name: "has_pro_pass", type: "BOOLEAN", desc: "Tier flag (default false)" },
        { name: "avatar_url", type: "TEXT", desc: "Path to team badge/jersey asset" },
        { name: "created_at", type: "TIMESTAMP WITH TIME ZONE", desc: "Account creation date" }
      ],
      relations: "Linked to Auth metadata, transfers, private leagues, and payments.",
      rls: `ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Allow users to read any profile (social aspect)
CREATE POLICY "Public Read Profiles" ON users
  FOR SELECT TO authenticated USING (true);

-- Allow users to modify only their own profile
CREATE POLICY "Self Write Profiles" ON users
  FOR UPDATE TO authenticated 
  USING (auth.uid() = id) 
  WITH CHECK (auth.uid() = id);`
    },
    {
      id: "teams",
      name: "Teams (Manager Squads)",
      desc: "Represents a manager's active squad, points tally, and budget.",
      columns: [
        { name: "id", type: "UUID (Primary Key)", desc: "Unique identifier" },
        { name: "user_id", type: "UUID (Foreign Key)", desc: "References users(id)" },
        { name: "total_points", type: "INTEGER", desc: "Total cumulative fantasy points" },
        { name: "remaining_budget", type: "DECIMAL(4,1)", desc: "Squad budget out of €100.0M" },
        { name: "formation", type: "VARCHAR(8)", desc: "Active formation (e.g., '4-4-2', '3-5-2')" },
        { name: "captain_id", type: "VARCHAR", desc: "References players(id) - double points" },
        { name: "vice_captain_id", type: "VARCHAR", desc: "References players(id)" },
        { name: "has_used_wildcard", type: "BOOLEAN", desc: "Standard wildcard tracker" },
        { name: "has_used_pro_wildcard", type: "BOOLEAN", desc: "PRO-exclusive second wildcard tracker" }
      ],
      relations: "One-to-One with users. Many-to-Many with players via squad_lineups.",
      rls: `ALTER TABLE teams ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Teams Visible to All" ON teams
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Managers Modify Own Team" ON teams
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);`
    },
    {
      id: "players",
      name: "Players (Athletes)",
      desc: "Canonical database of football athletes available for acquisition.",
      columns: [
        { name: "id", type: "VARCHAR (Primary Key)", desc: "Unique identifier (scanned or scraped)" },
        { name: "name", type: "VARCHAR", desc: "Full athletic name" },
        { name: "position", type: "VARCHAR(4)", desc: "GK, DEF, MID, FWD" },
        { name: "team_country", type: "VARCHAR", desc: "National association (e.g. Argentina)" },
        { name: "price", type: "DECIMAL(3,1)", desc: "Transfer cost in Millions" },
        { name: "is_injured", type: "BOOLEAN", desc: "Active availability status" },
        { name: "ownership_percent", type: "DECIMAL(4,1)", desc: "Percentage of squads containing this player" }
      ],
      relations: "Interlinks with matches, player_stats, and transfers tables.",
      rls: `ALTER TABLE players ENABLE ROW LEVEL SECURITY;

-- Dynamic data available to everyone
CREATE POLICY "Public Read Players" ON players
  FOR SELECT TO authenticated USING (true);`
    },
    {
      id: "matches",
      name: "Matches (Fixtures)",
      desc: "World Cup tournament schedule catalogued in UTC.",
      columns: [
        { name: "id", type: "UUID (Primary Key)", desc: "Match unique ID" },
        { name: "home_team", type: "VARCHAR", desc: "Home country name" },
        { name: "away_team", type: "VARCHAR", desc: "Away country name" },
        { name: "kickoff_datetime", type: "TIMESTAMP WITH TIME ZONE", desc: "Tournament scheduled kickoff (UTC)" },
        { name: "group_name", type: "VARCHAR", desc: "Group A-L division" },
        { name: "status", type: "VARCHAR", desc: "'upcoming', 'live', 'finished'" },
        { name: "home_score", type: "INTEGER", desc: "Goals scored by home team" },
        { name: "away_score", type: "INTEGER", desc: "Goals scored by away team" },
        { name: "game_minute", type: "INTEGER", desc: "For live progression tracking" }
      ],
      relations: "Linked with competition groups, player performance stats.",
      rls: `ALTER TABLE matches ENABLE ROW LEVEL SECURITY;

CREATE POLICY "ReadOnly Schedule" ON matches
  FOR SELECT TO authenticated USING (true);`
    },
    {
      id: "leagues",
      name: "Leagues (Social Circles)",
      desc: "Multiplayer competitive clusters for friends and regional cohorts.",
      columns: [
        { name: "id", type: "UUID (Primary Key)", desc: "Unique league identifier" },
        { name: "name", type: "VARCHAR", desc: "Display league name" },
        { name: "invite_code", type: "VARCHAR", desc: "Short 6-character random token" },
        { name: "creator_id", type: "UUID (Foreign Key)", desc: "References users(id)" },
        { name: "is_private", type: "BOOLEAN", desc: "True if invite only, false for global/country" },
        { name: "country_restriction", type: "VARCHAR", desc: "e.g., 'Kenya' to group regional rivalries" }
      ],
      relations: "One-to-Many with league_members.",
      rls: `ALTER TABLE leagues ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Read Public Leagues" ON leagues
  FOR SELECT TO authenticated USING (is_private = false OR true);

CREATE POLICY "Create League Policy" ON leagues
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = creator_id);`
    },
    {
      id: "transfers",
      name: "Transfers (Scout Log)",
      desc: "Audit trail tracking team modifications and financial cashflows.",
      columns: [
        { name: "id", type: "UUID (Primary Key)", desc: "Transfer action ID" },
        { name: "user_id", type: "UUID (Foreign Key)", desc: "References users(id)" },
        { name: "player_out_id", type: "VARCHAR", desc: "References players(id)" },
        { name: "player_in_id", type: "VARCHAR", desc: "References players(id)" },
        { name: "gameweek", type: "INTEGER", desc: "Matchday round of trade" },
        { name: "points_cost", type: "INTEGER", desc: "Deduction incurred (e.g. -4 points)" },
        { name: "timestamp", type: "TIMESTAMP WITH TIME ZONE", desc: "UTC registration clock" }
      ],
      relations: "Keeps integrity audits of custom team rosters.",
      rls: `ALTER TABLE transfers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Read Own Transfers" ON transfers
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Log Transfer Action" ON transfers
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);`
    },
    {
      id: "ai_predictions",
      name: "AI Predictions",
      desc: "Pre-computed ML predictions used to fuel the recommendation algorithm.",
      columns: [
        { name: "id", type: "UUID (Primary Key)", desc: "Record token" },
        { name: "player_id", type: "VARCHAR", desc: "References players(id)" },
        { name: "predicted_points", type: "DECIMAL(4,2)", desc: "AI modeled payout" },
        { name: "confidence_score", type: "DECIMAL(3,2)", desc: "Confidence from 0.00 to 1.00" },
        { name: "factors", type: "JSONB", desc: "Visual tags explaining reasons (e.g., form, opponent)" },
        { name: "generated_at", type: "TIMESTAMP", desc: "Daily compilation job timing" }
      ],
      relations: "Feeds recommendations block inside the squad optimization screens.",
      rls: `ALTER TABLE ai_predictions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Decoupled AI Read" ON ai_predictions
  FOR SELECT TO authenticated USING (true);`
    }
  ];

  return (
    <div className="flex flex-col gap-6 py-6 px-4 md:px-10 max-w-7xl mx-auto w-full text-slate-200">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-950/20 via-slate-900 to-amber-950/15 border border-slate-800 p-6 md:p-8 rounded-3xl shrink-0 flex flex-col md:flex-row md:items-center md:justify-between gap-6 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-64 bg-emerald-500/5 blur-3xl rounded-full"></div>
        <div className="absolute left-1/3 bottom-0 w-48 h-48 bg-amber-500/5 blur-3xl rounded-full"></div>
        
        <div className="flex flex-col gap-2 relative z-10">
          <span className="text-[10px] uppercase font-black tracking-widest text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full w-max">
            Venture-Scale Startup Blueprint
          </span>
          <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight text-white leading-none mt-2">
            World Cup Fantasy East Africa
          </h1>
          <p className="text-xs md:text-sm text-slate-400 max-w-xl leading-relaxed mt-1">
            Premium product masterplan, localized growth execution, advanced machine learning scoring pipelines, and full Supabase technical schema architecture.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0 relative z-10 bg-slate-950/50 p-4 border border-slate-850 rounded-2xl">
          <Users className="w-10 h-10 text-amber-400" />
          <div>
            <p className="text-[10px] font-mono font-bold text-slate-400 uppercase">Interactive Screen</p>
            <p className="text-xs font-black text-slate-100">Pitch & Architecture Deck</p>
          </div>
        </div>
      </div>

      {/* Segment Selection Navigation */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-slate-850">
        {[
          { id: "executive", label: "Executive Summary", icon: BookOpen },
          { id: "business", label: "Business Model", icon: TrendingUp },
          { id: "gtm", label: "GTM (East Africa)", icon: Globe },
          { id: "tech", label: "Tech Architecture", icon: Layers },
          { id: "db", label: "Supabase DB Schema", icon: Database },
          { id: "ai", label: "AI & RAG Engine", icon: Cpu },
          { id: "mcp", label: "MCP Protocols", icon: Key },
          { id: "roadmap", label: "Roadmap Timeline", icon: GitBranch },
          { id: "risk", label: "Risks & Mitigations", icon: AlertTriangle }
        ].map(segment => {
          const Icon = segment.icon;
          const isActive = activeSegment === segment.id;
          return (
            <button
              key={segment.id}
              onClick={() => setActiveSegment(segment.id as any)}
              className={`flex items-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer hover:bg-slate-850/50 ${
                isActive 
                  ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/10" 
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{segment.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Content Area Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Left Side Quick Stats Panel */}
        <div className="lg:col-span-1 flex flex-col gap-4">
          
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 flex flex-col gap-4">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-400 border-b border-slate-800 pb-2">
              Key Metrics Summary
            </h3>
            
            <div className="flex flex-col">
              <span className="text-[10px] text-slate-500 font-mono">TAM (EAST AFRICA)</span>
              <span className="text-lg font-extrabold text-white">45,000,000</span>
              <span className="text-[10px] text-slate-400">Total football enthusiasts across target nations</span>
            </div>

            <div className="flex flex-col">
              <span className="text-[10px] text-slate-500 font-mono">SOM (YEAR 1 TARGET)</span>
              <span className="text-lg font-extrabold text-amber-400">1,200,000</span>
              <span className="text-[10px] text-slate-400">Captured active digital managers in ET, KE, UG, TZ</span>
            </div>

            <div className="flex flex-col">
              <span className="text-[10px] text-slate-500 font-mono">PROJECTED YEAR 1 ARPU</span>
              <span className="text-lg font-extrabold text-emerald-400">€2.85</span>
              <span className="text-[10px] text-slate-400">Ad revenues + premium subscriptions blended</span>
            </div>

            <div className="flex flex-col">
              <span className="text-[10px] text-slate-500 font-mono">ESTIMATED INFRA COST</span>
              <span className="text-lg font-extrabold text-white">~€6,200/mo</span>
              <span className="text-[10px] text-slate-400">For 1M+ active tournament users using Supabase</span>
            </div>
          </div>

          <div className="bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-850 p-4 rounded-3xl flex flex-col gap-2.5">
            <h4 className="text-[11px] font-bold text-amber-300 flex items-center gap-1.5">
              <Zap className="w-4 h-4 fill-amber-300/35" />
              Strategic Advantage
            </h4>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Targeting East Africa first taps into high mobile internet penetration, massive passion for European leagues, and low-cost digital customer acquisition (CAC &lt; €0.15) via peer-to-peer mobile money.
            </p>
          </div>

        </div>

        {/* Right Side Detail Canvas */}
        <div className="lg:col-span-3 flex flex-col gap-6">
          
          {/* 1. EXECUTIVE SUMMARY SECTION */}
          {activeSegment === "executive" && (
            <div className="flex flex-col gap-6 animate-fade-in">
              
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col gap-4">
                <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-emerald-400" />
                  1. Executive Summary & Vision
                </h2>
                
                <p className="text-xs text-slate-350 leading-relaxed">
                  World Cup Fantasy East Africa is designed to capture the digital soccer craze swept across one of the fastest-growing mobile landscapes in the world. While global sports leagues like the Premier League command millions of passionate fans in Ethiopia, Kenya, Uganda, and Tanzania, current fantasy providers remain highly generic, lacks localized payment methods, and suffers high ping from host servers.
                </p>

                <p className="text-xs text-slate-355 leading-relaxed">
                  We build a customized, low-latency, mobile-first WebApp providing custom-engineered AI scouting assistance, private localized leagues, and seamless integration with localized East African telecommunications (M-Pesa, Telebirr, MTN Mobile Money). By establishing a beachhead in East Africa, we establish strong network effects ahead of major global iterations.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
                  <div className="bg-slate-950 p-4 border border-slate-850 rounded-2xl flex flex-col gap-1.5">
                    <span className="text-[10px] text-emerald-400 font-bold uppercase font-mono">01. AI Engine Advantage</span>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Generative models customize transfer lineups, pick strategic captains, and evaluate risk.
                    </p>
                  </div>
                  <div className="bg-slate-950 p-4 border border-slate-850 rounded-2xl flex flex-col gap-1.5">
                    <span className="text-[10px] text-amber-400 font-bold uppercase font-mono">02. Mobile Native & Lite</span>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Responsive framework optimized for low bandwidth, utilizing static asset optimizations.
                    </p>
                  </div>
                  <div className="bg-slate-950 p-4 border border-slate-850 rounded-2xl flex flex-col gap-1.5">
                    <span className="text-[10px] text-sky-400 font-bold uppercase font-mono">03. High Viral Loops</span>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Peer-to-peer invitations, country champion leaderboards, and localized mobile agent cash-outs.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col gap-4">
                <h3 className="font-extrabold text-sm text-slate-250">Six Pillars of Competitive Moat</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-350">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-white">AI-Powered Recommendations:</strong> Personalized squad selections and differential trade evaluations compiled by real-time LLMs.
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-white">Exclusive Stats & xG Models:</strong> Proprietary player form coefficients, historical match simulations, and analytics.
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-white">Social Private Leagues:</strong> Interactive micro-chats directly in the private squads, rivalry comparisons, and notifications.
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-white">East African Priority:</strong> First-class support for M-Pesa (Kenya), Telebirr (Ethiopia), MTN (Uganda), and Vodacom (Tanzania).
                    </div>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* 2. BUSINESS MODEL SECTION */}
          {activeSegment === "business" && (
            <div className="flex flex-col gap-6 animate-fade-in">
              
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col gap-4">
                <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-emerald-400" />
                  2. Business Model & Monetization Tiers
                </h2>

                <p className="text-xs text-slate-350 leading-relaxed">
                  We generate revenue through three distinct tiers: Free, Pro, and Advantage Pass plans, optimized for East African conversion rates and localized micro-transactions.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
                  <div className="bg-slate-950 p-5 rounded-2xl border border-slate-850 flex flex-col justify-between gap-4">
                    <div>
                      <span className="text-[10px] font-mono font-bold text-slate-450 uppercase">Basic Tier</span>
                      <h4 className="text-base font-black text-white mt-1">Free Tier</h4>
                      <p className="text-[11px] text-slate-400 leading-relaxed mt-2">
                        Supported by targeted high-density responsive visual ads. Basic global and local leagues access.
                      </p>
                    </div>
                    <div className="text-sm font-bold text-white border-t border-slate-950 pt-2">
                      €0.00 / Free Forever
                    </div>
                  </div>

                  <div className="bg-slate-950 p-5 rounded-2xl border-2 border-emerald-500/35 flex flex-col justify-between gap-4 relative">
                    <span className="absolute -top-2.5 -right-2 bg-emerald-500 text-slate-950 text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded">High Value</span>
                    <div>
                      <span className="text-[10px] font-mono font-bold text-emerald-450 uppercase">Strategic scout toolkit</span>
                      <h4 className="text-base font-black text-white mt-1">Pro Tier Pass</h4>
                      <p className="text-[11px] text-slate-400 leading-relaxed mt-2">
                        Advanced predictive analytical charts, dynamic risk stats, exclusive ad-free gameplay, and an extra wildcard chip per round.
                      </p>
                    </div>
                    <div className="text-sm font-bold text-emerald-400 border-t border-slate-950 pt-2 flex items-center gap-1">
                      €4.99 <span className="text-[10px] text-slate-400">/ month</span>
                    </div>
                  </div>

                  <div className="bg-slate-950 p-5 rounded-2xl border border-slate-850 flex flex-col justify-between gap-4">
                    <div>
                      <span className="text-[10px] font-mono font-bold text-slate-450 uppercase">Tournament Special</span>
                      <h4 className="text-base font-black text-white mt-1">Advantage Pass</h4>
                      <p className="text-[11px] text-slate-400 leading-relaxed mt-2">
                        Single matchday/specific round AI model predictions. Ideal for casual players testing recommendations.
                      </p>
                    </div>
                    <div className="text-sm font-bold text-amber-400 border-t border-slate-950 pt-2">
                      €1.99 <span className="text-[10px] text-slate-400">/ matchday pass</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Dynamic Financial projections modeler */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col gap-4">
                <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-emerald-400" />
                  Dynamic Revenue Modeler
                </h3>
                <p className="text-xs text-slate-450">
                  Slide the variables below to simulate Year 1 World Cup tournament lifecycle conversion and target market calculations.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 my-2 bg-slate-950 p-4 rounded-2xl border border-slate-850">
                  <div className="flex flex-col gap-2">
                    <label className="text-[11px] font-mono text-slate-400">Target SOM Users: {targetSOMUserCount.toLocaleString()}</label>
                    <input 
                      type="range" 
                      min="100000" 
                      max="5000000" 
                      step="50000" 
                      value={targetSOMUserCount} 
                      onChange={(e) => setTargetSOMUserCount(Number(e.target.value))}
                      className="w-full accent-emerald-500 bg-slate-800 rounded-lg appearance-none cursor-pointer h-1.5"
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="text-[11px] font-mono text-emerald-400">Pro Conversion: {conversionRatePro}%</label>
                    <input 
                      type="range" 
                      min="0.5" 
                      max="15" 
                      step="0.1" 
                      value={conversionRatePro} 
                      onChange={(e) => setConversionRatePro(Number(e.target.value))}
                      className="w-full accent-emerald-500 bg-slate-800 rounded-lg appearance-none cursor-pointer h-1.5"
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="text-[11px] font-mono text-amber-400">Advantage Buy: {conversionRateAdvantage}%</label>
                    <input 
                      type="range" 
                      min="0.5" 
                      max="15" 
                      step="0.1" 
                      value={conversionRateAdvantage} 
                      onChange={(e) => setConversionRateAdvantage(Number(e.target.value))}
                      className="w-full accent-amber-500 bg-slate-800 rounded-lg appearance-none cursor-pointer h-1.5"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-center mt-2">
                  <div className="p-3 bg-slate-950 border border-slate-850 rounded-xl">
                    <span className="text-[10px] font-mono text-slate-400 block uppercase">Projected PRO Users</span>
                    <span className="text-base font-extrabold text-emerald-400">{proSubscribers.toLocaleString()}</span>
                  </div>
                  <div className="p-3 bg-slate-950 border border-slate-850 rounded-xl">
                    <span className="text-[10px] font-mono text-slate-400 block uppercase">Projected Pass Buyers</span>
                    <span className="text-base font-extrabold text-amber-400">{advantageBuyers.toLocaleString()}</span>
                  </div>
                  <div className="p-3 bg-slate-950 border-2 border-emerald-500/20 rounded-xl col-span-2 md:col-span-1">
                    <span className="text-[10px] font-mono text-emerald-300 block uppercase">Year 1 Gross Yield</span>
                    <span className="text-base font-black text-white">€{totalProjectedRevenue.toLocaleString()}</span>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* 3. GTM EAST AFRICA SECTION */}
          {activeSegment === "gtm" && (
            <div className="flex flex-col gap-6 animate-fade-in">
              
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col gap-4">
                <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                  <Globe className="w-5 h-5 text-emerald-400" />
                  3. Go-To-Market strategy: East Africa Expansion
                </h2>

                <p className="text-xs text-slate-350 leading-relaxed">
                  Our regional focus spans Ethiopia, Kenya, Uganda, and Tanzania. We operate on a customized local playbook designed to overcome traditional payment hurdles and internet cost concerns.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                  <div className="bg-slate-950 p-4 border border-slate-850 rounded-2xl">
                    <h4 className="text-xs font-bold text-white flex items-center gap-2">
                      <Smartphone className="w-4 h-4 text-emerald-400" />
                      Telecom & Mobile Money Rails
                    </h4>
                    <p className="text-[11px] text-slate-400 leading-relaxed mt-1.5">
                      Standard international cards are rarely used in East Africa. We directly integrate with Telebirr API (Ethiopia), M-Pesa Web SDK (Kenya), MTN MoMo API (Uganda), and Halopesa (Tanzania) to capture frictionless micro-transactions.
                    </p>
                  </div>

                  <div className="bg-slate-950 p-4 border border-slate-850 rounded-2xl">
                    <h4 className="text-xs font-bold text-white flex items-center gap-2">
                      <Zap className="w-4 h-4 text-amber-400" />
                      Low-Bandwidth Mobile optimizations
                    </h4>
                    <p className="text-[11px] text-slate-400 leading-relaxed mt-1.5">
                      Our web application restricts heavy assets. CSS sprites and small vector flags are bundled during compile time, cutting data consumption by up to 75% compared to heavy global client portals.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col gap-4">
                <h3 className="text-sm font-bold text-slate-200">The East African Growth Loop</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-400">
                  <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl flex flex-col gap-2">
                    <span className="text-emerald-400 font-extrabold font-mono text-sm">1. Regional Rivalries</span>
                    <p className="leading-relaxed text-[11px]">
                      National champions leaderboards, local university halls battles, and localized premium squad divisions.
                    </p>
                  </div>
                  <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl flex flex-col gap-2">
                    <span className="text-emerald-400 font-extrabold font-mono text-sm">2. Agent Referrals</span>
                    <p className="leading-relaxed text-[11px]">
                      Active managers receive free game tokens and micro-rebates of up to 10% on every private league purchase they direct.
                    </p>
                  </div>
                  <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl flex flex-col gap-2">
                    <span className="text-emerald-400 font-extrabold font-mono text-sm">3. Local Prizes</span>
                    <p className="leading-relaxed text-[11px]">
                      Weekly mobile airtime rewards, signed authentic jerseys, and community bragging rights.
                    </p>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* 4. TECH ARCHITECTURE SECTION */}
          {activeSegment === "tech" && (
            <div className="flex flex-col gap-6 animate-fade-in">
              
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col gap-4">
                <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                  <Layers className="w-5 h-5 text-emerald-400" />
                  4. High-Performance Full-Stack Tech Stack
                </h2>

                <p className="text-xs text-slate-350 leading-relaxed font-sans">
                  The application is engineered to achieve massive read scaling and low transfer response times under million-user concurrent load during live match kickoffs.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                  <div className="p-4 bg-slate-950 border border-slate-850 rounded-2xl flex flex-col gap-2">
                    <span className="text-emerald-400 text-xs font-bold font-mono">FRONTEND HUB</span>
                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      Next.js with tailwind CSS. Server components pre-compile player profiles and matches schedule static assets. Client components handle fast reactive transfers UI and interactive lineup changes.
                    </p>
                  </div>

                  <div className="p-4 bg-slate-950 border border-slate-850 rounded-2xl flex flex-col gap-2">
                    <span className="text-emerald-400 text-xs font-bold font-mono">BACKEND & STORAGE ENGINE</span>
                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      Supabase PostgreSQL serving real-time events, with PgBouncer connection pooling to handle massive spike transactions during roster locks.
                    </p>
                  </div>

                  <div className="p-4 bg-slate-950 border border-slate-850 rounded-2xl flex flex-col gap-2">
                    <span className="text-emerald-400 text-xs font-bold font-mono">AUTOMATION PIEPLINE</span>
                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      n8n orchestrates telemetry imports, live game statistics scraping jobs, and automates active push alerts via Telegram/WhatsApp APIs.
                    </p>
                  </div>

                  <div className="p-4 bg-slate-950 border border-slate-850 rounded-2xl flex flex-col gap-2">
                    <span className="text-emerald-400 text-xs font-bold font-mono">INTELLIGENCE</span>
                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      Google Gemini API compiles localized scout reports, evaluates captain recommendations, and analyzes transfer configurations.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col gap-4">
                <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-400 pb-1 border-b border-slate-850">
                  Data Synchronization Lifecycle
                </h3>
                
                <div className="flex flex-col gap-3 font-mono text-[10px] text-slate-400">
                  <div className="flex items-center gap-3">
                    <span className="w-5 h-5 bg-slate-800 text-white flex items-center justify-center rounded-full shrink-0 font-bold">1</span>
                    <p>Matches and live player statistics fetch jobs run inside n8n cron schedules.</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="w-5 h-5 bg-slate-800 text-white flex items-center justify-center rounded-full shrink-0 font-bold">2</span>
                    <p>Telemetry stats write directly to PostgreSQL, updating Live scores instantly.</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="w-5 h-5 bg-slate-800 text-white flex items-center justify-center rounded-full shrink-0 font-bold">3</span>
                    <p>PostgreSQL triggers trigger client-side notifications and live score increments.</p>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* 5. DATABASE SCHEMA EXPLORER */}
          {activeSegment === "db" && (
            <div className="flex flex-col gap-6 animate-fade-in">
              
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col gap-4">
                <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                  <Database className="w-5 h-5 text-emerald-400" />
                  5. PostgreSQL Schema & Database Architecture
                </h2>

                <p className="text-xs text-slate-355 leading-relaxed">
                  We engineered a normalized, fully indexed relational model tracking teams, athlete telemetry, private pools, transfers, and subscriptions. Click any of the tables below to examine columns, relational mappings, and corresponding strict Row Level Security (RLS) PostgreSQL policies.
                </p>

                {/* DB Table Selector Tabs */}
                <div className="flex flex-wrap gap-1.5 bg-slate-950 p-2 rounded-2xl border border-slate-850">
                  {dbTables.map(tbl => (
                    <button
                      key={tbl.id}
                      onClick={() => setActiveTable(tbl.id)}
                      className={`py-1.5 px-3 rounded-lg text-xs font-bold uppercase transition select-none cursor-pointer ${
                        activeTable === tbl.id 
                          ? "bg-slate-800 text-emerald-400 border border-emerald-500/10" 
                          : "text-slate-400 hover:text-slate-305"
                      }`}
                    >
                      {tbl.name.split(" ")[0]}
                    </button>
                  ))}
                </div>

                {/* Selected Table Inspection */}
                {(() => {
                  const currTable = dbTables.find(t => t.id === activeTable) || dbTables[0];
                  return (
                    <div className="bg-slate-950 rounded-2xl border border-slate-850 p-5 flex flex-col gap-4 animate-fade-in text-xs">
                      <div>
                        <h4 className="text-sm font-extrabold text-white uppercase tracking-tight">{currTable.name}</h4>
                        <p className="text-[11px] text-slate-400 mt-1">{currTable.desc}</p>
                      </div>

                      {/* Columns List table */}
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-slate-850 text-slate-500 uppercase tracking-widest text-[9px] font-mono">
                              <th className="py-2 pr-4">Column Name</th>
                              <th className="py-2 pr-4">Data Type</th>
                              <th className="py-2">Description</th>
                            </tr>
                          </thead>
                          <tbody className="font-mono text-[11px] text-slate-300">
                            {currTable.columns.map((col, idx) => (
                              <tr key={idx} className="border-b border-slate-900 last:border-0">
                                <td className="py-2 pr-4 text-emerald-400 font-bold">{col.name}</td>
                                <td className="py-2 pr-4 font-semibold text-slate-400">{col.type}</td>
                                <td className="py-2 text-slate-350">{col.desc}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <div className="bg-slate-900 border border-slate-800/80 p-3 rounded-xl flex items-start gap-2 text-[11px] text-slate-400 italic">
                        <span className="font-bold uppercase text-emerald-500 text-[10px] shrink-0 mt-0.5">Relations:</span>
                        <span>{currTable.relations}</span>
                      </div>

                      {/* RLS Policy Visual block */}
                      <div className="flex flex-col gap-2">
                        <span className="text-[10px] text-amber-500 font-mono font-bold">Strict Row-Level Security (RLS) Policy</span>
                        <pre className="bg-[#030107] border border-slate-850 text-slate-300 p-4 rounded-xl text-[10px] font-mono overflow-x-auto leading-normal whitespace-pre">
                          {currTable.rls}
                        </pre>
                      </div>
                    </div>
                  );
                })()}
              </div>

            </div>
          )}

          {/* 6. AI RECOMMENDATION ENGINE */}
          {activeSegment === "ai" && (
            <div className="flex flex-col gap-6 animate-fade-in">
              
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col gap-4">
                <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                  <Cpu className="w-5 h-5 text-emerald-400" />
                  6. AI-Powered recommendation Engine
                </h2>

                <p className="text-xs text-slate-355 leading-relaxed font-sans">
                  Our core competitive moat relies on a server-side RAG & ML recommendation pipeline powered by Google Gemini models to assist coaches.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                  <div className="p-4 bg-slate-950 border border-slate-850 rounded-2xl flex flex-col gap-2">
                    <span className="text-emerald-400 text-xs font-mono font-bold">01. RAG ARCHITECTURE</span>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      We store historical player performance files and localized squad metrics in an active vector catalog. On trade windows, similarity matching brings current telemetry to the prompt to evaluate exact pick decisions.
                    </p>
                  </div>

                  <div className="p-4 bg-slate-950 border border-slate-850 rounded-2xl flex flex-col gap-2">
                    <span className="text-emerald-400 text-xs font-mono font-bold">02. DENSITY OF FACTOR EVALUATION</span>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Matches schedules, player injuries logs, teammate synergy parameters, form indexes, and expected goals (xG) metrics are evaluated to assign a pre-computed Confidence Score.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col gap-4">
                <h3 className="text-sm font-bold text-slate-205">Confidence Scoring & Explainable AI Output</h3>
                
                <div className="bg-slate-950 p-4 border border-slate-850 rounded-2xl">
                  <p className="text-xs text-slate-300 font-semibold mb-2">Example of real-time Explainable AI prompt payload:</p>
                  <pre className="bg-[#030107] border border-slate-850 text-emerald-400 p-4 rounded-xl text-[10px] font-mono overflow-x-auto leading-normal whitespace-pre">
{`{
  "scouting_query": "Targeting a defender trade with €5.5M budget.",
  "recommended_player": "William Saliba",
  "confidence_coefficient": 0.82,
  "justification_factors": {
    "fixture_challenge": "Low (vs. Cape Verde)",
    "clean_sheet_probability": "74%",
    "form_rating": "8.5 / 10",
    "differential_percentage": "11.2% (hidden gem)"
  },
  "tactical_scout_summary": "Saliba represents an optimal trade because Cape Verde averages only 0.4 expected goals (xG) on away games. France is predicted to hold a commanding clean sheet, maximizing defensive points yielding."
}`}
                  </pre>
                </div>
              </div>

            </div>
          )}

          {/* 7. MCP PROTOCOLS */}
          {activeSegment === "mcp" && (
            <div className="flex flex-col gap-6 animate-fade-in">
              
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col gap-4">
                <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                  <Key className="w-5 h-5 text-emerald-400" />
                  7. Model Context Protocol (MCP) integrations
                </h2>

                <p className="text-xs text-slate-350 leading-relaxed">
                  We leverage Model Context Protocol (MCP) networks, enabling our AI agents to dynamically access codebases, coordinate database changes, manage repository integrations, and automate server diagnostics.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2 font-sans">
                  
                  <div className="bg-slate-950 p-4 border border-slate-850 rounded-2xl flex flex-col gap-2">
                    <span className="text-emerald-400 font-extrabold text-xs font-mono">SUPABASE MCP</span>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      <strong>Data Scope:</strong> Relational schema metadata, connection pools health, active row stats, user activity clusters.
                    </p>
                    <p className="text-[11px] text-slate-450">
                      <strong>Automatic task:</strong> Generates and executes database schema updates dynamically after evaluating changes in code requirements.
                    </p>
                  </div>

                  <div className="bg-slate-950 p-4 border border-slate-850 rounded-2xl flex flex-col gap-2">
                    <span className="text-emerald-400 font-extrabold text-xs font-mono">GITHUB MCP</span>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      <strong>Data Scope:</strong> Repository branches, active commits, pull requests, CI/CD run statuses.
                    </p>
                    <p className="text-[11px] text-slate-450">
                      <strong>Automatic task:</strong> Automatically triggers integration testing pipelines and flags code validation faults in compile times.
                    </p>
                  </div>

                  <div className="bg-slate-950 p-4 border border-slate-850 rounded-2xl flex flex-col gap-2">
                    <span className="text-emerald-400 font-extrabold text-xs font-mono">FILESYSTEM MCP</span>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      <strong>Data Scope:</strong> Local workspace, configuration packages, static template resources.
                    </p>
                    <p className="text-[11px] text-slate-450">
                      <strong>Automatic task:</strong> Rewrites static metadata files, builds optimized bundles, and guarantees structural consistency.
                    </p>
                  </div>

                  <div className="bg-slate-950 p-4 border border-slate-850 rounded-2xl flex flex-col gap-2">
                    <span className="text-emerald-400 font-extrabold text-xs font-mono">BROWSER MCP</span>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      <strong>Data Scope:</strong> Visual renders, viewport elements coordinates, device sizing parameters.
                    </p>
                    <p className="text-[11px] text-slate-450">
                      <strong>Automatic task:</strong> Simulates end-user flows, performs responsive style audits, and guarantees visual parity.
                    </p>
                  </div>

                </div>
              </div>

            </div>
          )}

          {/* 8. ROADMAP TIMELINE */}
          {activeSegment === "roadmap" && (
            <div className="flex flex-col gap-6 animate-fade-in">
              
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col gap-4">
                <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                  <GitBranch className="w-5 h-5 text-emerald-400" />
                  8. Multi-Phase Deployment & GTM Roadmap
                </h2>

                <p className="text-xs text-slate-350 leading-relaxed">
                  Strategic milestones structured to guarantee secure scaling, starting with our East African beachhead before global scaling.
                </p>

                {/* Vertical interactive timeline */}
                <div className="flex flex-col gap-6 pl-4 border-l-2 border-emerald-500/30 relative ml-2 mt-4 font-sans">
                  
                  <div className="relative">
                    <div className="absolute -left-7 top-1 w-4.5 h-4.5 rounded-full bg-emerald-500 border-4 border-slate-950"></div>
                    <div className="flex justify-between items-center bg-slate-950 p-4 rounded-2xl border border-slate-850">
                      <div>
                        <span className="text-[10px] font-mono text-emerald-400 font-bold">PHASE 1 (0-3 MONTHS)</span>
                        <h4 className="text-xs font-extrabold text-white mt-1">Foundation Setup & Base Engagements</h4>
                        <p className="text-[11px] text-slate-400 leading-relaxed mt-1">
                          Consolidates relational database schema patterns, finishes UI styling, and links auth endpoints to production servers.
                        </p>
                      </div>
                      <span className="text-[10px] uppercase font-mono px-2 py-1 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">Completed</span>
                    </div>
                  </div>

                  <div className="relative">
                    <div className="absolute -left-7 top-1 w-4.5 h-4.5 rounded-full bg-amber-500 border-4 border-slate-950 animate-ping"></div>
                    <div className="absolute -left-7 top-1 w-4.5 h-4.5 rounded-full bg-amber-500 border-4 border-slate-950"></div>
                    <div className="flex justify-between items-center bg-slate-950 p-4 rounded-2xl border-2 border-amber-500/35">
                      <div>
                        <span className="text-[10px] font-mono text-amber-400 font-bold">PHASE 2 (3-6 MONTHS)</span>
                        <h4 className="text-xs font-extrabold text-white mt-1">East African Beachhead Launch</h4>
                        <p className="text-[11px] text-slate-400 leading-relaxed mt-1">
                          Completes localized M-Pesa, Telebirr, and MTN API billing modules, expands regional college marketing.
                        </p>
                      </div>
                      <span className="text-[10px] uppercase font-mono px-2 py-1 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse">In Progress</span>
                    </div>
                  </div>

                  <div className="relative">
                    <div className="absolute -left-7 top-1 w-4.5 h-4.5 rounded-full bg-slate-850 border-4 border-slate-950"></div>
                    <div className="flex justify-between items-center bg-slate-950 p-4 rounded-2xl border border-slate-850 opacity-60">
                      <div>
                        <span className="text-[10px] font-mono text-slate-500 font-bold">PHASE 3 (6-12 MONTHS)</span>
                        <h4 className="text-xs font-extrabold text-white mt-1">AI Recommendation & Scout optimization</h4>
                        <p className="text-[11px] text-slate-400 leading-relaxed mt-1">
                          Embeds automated Gemini RAG recommendations, deploys premium subscriptions packages, starts personalized scout feeds.
                        </p>
                      </div>
                      <span className="text-[10px] uppercase font-mono px-2 py-1 rounded bg-slate-800 text-slate-400">Scheduled</span>
                    </div>
                  </div>

                  <div className="relative">
                    <div className="absolute -left-7 top-1 w-4.5 h-4.5 rounded-full bg-slate-850 border-4 border-slate-950"></div>
                    <div className="flex justify-between items-center bg-slate-950 p-4 rounded-2xl border border-slate-850 opacity-60">
                      <div>
                        <span className="text-[10px] font-mono text-slate-500 font-bold">PHASE 4 (12+ MONTHS)</span>
                        <h4 className="text-xs font-extrabold text-white mt-1">Global Expansion & B2B Sponsorships</h4>
                        <p className="text-[11px] text-slate-400 leading-relaxed mt-1">
                          Leveraging regional moats to deploy product versions in West African and North American contexts.
                        </p>
                      </div>
                      <span className="text-[10px] uppercase font-mono px-2 py-1 rounded bg-slate-800 text-slate-400">Scheduled</span>
                    </div>
                  </div>

                </div>
              </div>

            </div>
          )}

          {/* 9. RISKS & MITIGATIONS */}
          {activeSegment === "risk" && (
            <div className="flex flex-col gap-6 animate-fade-in">
              
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col gap-4">
                <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-emerald-400" />
                  9. Risk Management Framework
                </h2>

                <p className="text-xs text-slate-350 leading-relaxed">
                  Every high-scale consumer platform must evaluate systemic risk matrices ahead of major digital deployments. Our structure mitigates major bottlenecks from day one.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2 font-sans">
                  <div className="bg-slate-950 p-4 border border-slate-850 rounded-2xl">
                    <span className="text-xs font-bold text-white block">A. Mobile Connection Outages / Latency Issues</span>
                    <p className="text-[11px] text-slate-400 leading-relaxed mt-1">
                      Target territories suffer unpredictable digital drops. We prioritize client-side localStorage synchronization, with a light sync state engine catching up automatically with the main database once network recovers.
                    </p>
                  </div>

                  <div className="bg-slate-950 p-4 border border-slate-850 rounded-2xl">
                    <span className="text-xs font-bold text-white block">B. Sudden Burst Telemetry Under Live Match Kickoffs</span>
                    <p className="text-[11px] text-slate-400 leading-relaxed mt-1">
                      Millions of users loading active lineups prior to roster lock. We deploy server-side database pooling, decoupled static endpoints for matches, and robust caching tiers preventing database locks.
                    </p>
                  </div>

                  <div className="bg-slate-955 p-4 border border-slate-850 rounded-2xl">
                    <span className="text-xs font-bold text-white block">C. Regulatory Changes On Regional Online Prizes</span>
                    <p className="text-[11px] text-slate-400 leading-relaxed mt-1">
                      Varying digital gaming guidelines across jurisdictions. We model subscriptions strictly around tactical game mastery and premium analytics packages (SaaS style), avoiding traditional lottery classifications.
                    </p>
                  </div>

                  <div className="bg-slate-955 p-4 border border-slate-850 rounded-2xl">
                    <span className="text-xs font-bold text-white block">D. LLM Pricing & Token Usage Spirals</span>
                    <p className="text-[11px] text-slate-400 leading-relaxed mt-1">
                      Scout recommendations scaling costs with user numbers. We implement pre-compiled player model reports, caching generic scouting insights for a given matchday with localized database structures.
                    </p>
                  </div>
                </div>
              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
}
