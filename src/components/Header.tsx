/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { useFantasy } from "../context/FantasyContext";
import { Trophy, Zap, AlertCircle, Sparkles, User, LogOut } from "lucide-react";

export default function Header() {
  const { user, squad, players, logout } = useFantasy();

  const captainPlayer = players.find(p => p.id === squad.captain);

  return (
    <header className="bg-slate-900 border-b border-slate-800 text-white shadow-xl py-4 px-6 md:px-12 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Logo and App Title */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl overflow-hidden bg-slate-950 flex items-center justify-center border border-slate-800 shadow-md shadow-slate-955 shrink-0">
              <img
                src="/src/assets/images/app_logo_1780830907949.png"
                alt="World Cup Fantasy Logo"
                className="w-full h-full object-contain p-0.5 select-none"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <h1 className="font-sans font-bold text-lg tracking-tight text-slate-100 flex items-center gap-2">
                World Cup Fantasy
                {user.isPro && (
                  <span className="text-[10px] bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1 hover:brightness-110 cursor-pointer shadow-sm">
                    <Sparkles className="w-2.5 h-2.5 fill-current" />
                    PRO
                  </span>
                )}
              </h1>
              <p className="font-mono text-xs text-slate-400">Matchday 2 • Final Rounds 2026</p>
            </div>
          </div>

          <button
            onClick={logout}
            className="md:hidden flex items-center gap-1 text-xs text-slate-400 hover:text-red-400 transition"
            title="Log Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>

        {/* User Stats Summary & Profile - Vanishes on desktop until hovered in top-right */}
        <div className="relative group/header-stats py-1">
          {/* Subtle Cyber Sensor/Indicator shown when NOT hovered */}
          <div className="hidden md:flex items-center gap-2 bg-slate-950/85 border border-emerald-500/20 py-2.5 px-4 rounded-xl text-slate-400 text-[10px] font-mono tracking-widest cursor-pointer transition-all duration-350 transform group-hover/header-stats:opacity-0 group-hover/header-stats:translate-y-2 group-hover/header-stats:pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 z-20 w-max shadow-md shadow-emerald-950/10">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
            </span>
            <span className="text-slate-355 font-bold">SYSTEM STATS</span>
            <span className="text-slate-600">•</span>
            <span className="text-emerald-450 animate-pulse font-bold">[HOVER TO SCAN]</span>
          </div>

          {/* Actual Stats & Profile Container - reduced size and fades in on hover */}
          <div className="flex flex-col md:flex-row items-center gap-3.5 transition-all duration-300 md:opacity-0 md:translate-y-[-8px] md:pointer-events-none group-hover/header-stats:opacity-100 group-hover/header-stats:translate-y-0 group-hover/header-stats:pointer-events-auto">
            
            {/* High-density compact statistics bar */}
            <div className="flex flex-wrap items-center gap-2 md:gap-3 bg-slate-950/80 py-1.5 px-3 rounded-xl border border-slate-850 font-sans shadow-lg shadow-black/50">
              
              {/* Points */}
              <div className="flex items-center gap-1.5 py-1 px-2 rounded-lg hover:bg-slate-900/40 transition cursor-default text-xs" title="Tournament Points">
                <Trophy className="w-3.5 h-3.5 text-emerald-400" />
                <span className="font-semibold text-slate-400 text-[10px] uppercase font-mono tracking-wider">Points:</span>
                <span className="font-black text-emerald-450 font-mono text-sm">{user.points}</span>
              </div>

              <div className="text-slate-800 font-mono text-xs select-none">/</div>

              {/* Rank */}
              <div className="flex items-center gap-1.5 py-1 px-2 rounded-lg hover:bg-slate-900/40 transition cursor-default text-xs" title="Global Rank">
                <Trophy className="w-3.5 h-3.5 text-blue-500" />
                <span className="font-semibold text-slate-400 text-[10px] uppercase font-mono tracking-wider">Rank:</span>
                <span className="font-black font-mono text-sm text-blue-400">#{user.rank.toLocaleString()}</span>
              </div>

              <div className="text-slate-800 font-mono text-xs select-none">/</div>

              {/* Captain */}
              <div className="flex items-center gap-1.5 py-1 px-2 rounded-lg hover:bg-slate-900/40 transition cursor-default text-xs" title="Captain Active">
                <Zap className="w-3.5 h-3.5 text-amber-500" />
                <span className="font-semibold text-slate-400 text-[10px] uppercase font-mono tracking-wider">Capt:</span>
                <span className="font-bold text-amber-300 font-mono text-xs max-w-[100px] truncate" title={captainPlayer ? captainPlayer.name : "None Selected"}>
                  {captainPlayer ? captainPlayer.name : "None"}
                </span>
              </div>

              {/* Wildcard active status */}
              {user.wildcardActive && (
                <div className="flex items-center gap-1 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-500/30 text-emerald-450 text-[9px] px-2 py-1 rounded-md font-bold uppercase tracking-wider select-none animate-pulse font-mono">
                  WC Active
                </div>
              )}
            </div>

            {/* Profile details */}
            <div className="hidden md:flex items-center gap-3 pl-3.5 border-l border-slate-800">
              <div className="w-8 h-8 rounded-lg bg-slate-850 border border-emerald-500/40 flex items-center justify-center text-emerald-400 font-black font-mono text-sm shadow-sm select-none">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="text-left">
                <p className="text-xs font-bold leading-none text-slate-200">{user.teamName}</p>
                <p className="text-[10px] text-slate-500 flex items-center gap-1 mt-1 font-mono">
                  <span>{user.flag}</span>
                  <span>{user.country}</span>
                </p>
              </div>
              
              <button
                onClick={logout}
                className="text-slate-500 hover:text-rose-500 transition ml-2 inline-flex items-center"
                title="Sign Out"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>
        </div>
      </div>
    </header>
  );
}
