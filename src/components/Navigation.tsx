/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { useFantasy } from "../context/FantasyContext";
import { Home, Calendar, Users, Shield, Award, Sparkles, User, Settings, Briefcase } from "lucide-react";

export default function Navigation() {
  const { activeTab, setActiveTab, user } = useFantasy();

  const navItems = [
    { id: "home", label: "Dashboard", icon: Home },
    { id: "squad", label: "My Squad", icon: Shield },
    { id: "ai-coach", label: "AI Coach", icon: Sparkles, highlight: true },
    { id: "fixtures", label: "Fixtures", icon: Calendar },
    { id: "leagues", label: "Leagues", icon: Users },
    { id: "profile", label: "History", icon: Award },
    { id: "subscription", label: "PRO Center", icon: Sparkles },
    { id: "pitch", label: "Masterplan", icon: Briefcase }
  ];

  return (
    <>
      {/* Mobile Sticky Navigation (bottom bar) */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full bg-slate-900 border-t border-slate-800 z-50 py-2 shadow-2xl backdrop-blur-md">
        <div className="flex justify-around items-center px-2">
          {navItems.map(item => {
            const IconComponent = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all duration-150 ${
                  isActive
                    ? item.highlight
                      ? "text-amber-400 bg-amber-500/10 scale-105"
                      : "text-emerald-400 bg-emerald-500/10 scale-105"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <IconComponent className={`w-5 h-5 mb-1 ${isActive && "stroke-[2.5px]"}`} />
                <span className="text-[10px] font-sans font-medium tracking-tight whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Desktop Responsive Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-900/90 border-r border-slate-800 shrink-0 select-none sticky top-[72px] h-[calc(100vh-72px)] py-6 px-4 gap-6 font-sans">
        <div className="flex flex-col gap-2">
          <p className="text-[10px] text-slate-500 font-extrabold uppercase tracking-widest px-3 mb-1">
            MANAGEMENT HUB
          </p>
          {navItems.map(item => {
            const IconComponent = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-3.5 w-full py-3 px-4 rounded-xl text-sm font-medium transition-all duration-150 relative ${
                  isActive
                    ? item.highlight
                      ? "text-amber-400 bg-amber-500/10 border-l-4 border-amber-500 pl-3"
                      : "text-emerald-400 bg-emerald-500/10 border-l-4 border-emerald-500 pl-3"
                    : "text-slate-400 hover:text-slate-100 hover:bg-slate-800/40"
                }`}
              >
                <IconComponent className={`w-4.5 h-4.5 ${isActive ? "stroke-[2.5px]" : "stroke-[1.8px]"}`} />
                <span>{item.label}</span>

                {item.highlight && !user.isPro && (
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[9px] bg-amber-400 text-slate-950 font-extrabold px-1.5 py-0.5 rounded uppercase">
                    TRY
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Dynamic Ad space or Sponsor Banner depending on subscription tier */}
        <div className="mt-auto bg-slate-950/60 border border-slate-800/80 rounded-2xl p-4 flex flex-col gap-2 relative overflow-hidden">
          <div className="absolute -right-6 -bottom-6 w-20 h-20 rounded-full bg-emerald-500/5 blur-2xl"></div>
          
          <h4 className="text-xs font-bold text-slate-200">
            {user.isPro ? "✨ Premium Benefits Active" : "🚀 Upgrade to PRO"}
          </h4>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            {user.isPro
              ? "Gain a tactical edge with an Extra Wildcard chip and custom kit designs."
              : "Unlock advanced analytical statistics, unlimited global leagues, and scout logs."}
          </p>

          {!user.isPro && (
            <button
              onClick={() => setActiveTab("subscription")}
              className="mt-1 w-full bg-gradient-to-r from-amber-400 to-amber-500 hover:brightness-110 text-slate-950 text-xs font-bold py-2 rounded-lg transition shadow-md shadow-amber-500/10 cursor-pointer text-center"
            >
              Get PRO Pass • €4.99
            </button>
          )}
        </div>
      </aside>
    </>
  );
}
