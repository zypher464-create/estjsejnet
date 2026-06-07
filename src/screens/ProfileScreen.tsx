/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { useFantasy } from "../context/FantasyContext";
import { Award, Trophy, ChevronRight, CheckCircle2, TrendingUp, Calendar, Zap, AlertTriangle, LogOut } from "lucide-react";

export default function ProfileScreen() {
  const { user, achievements, headToHeadSchedule, logout } = useFantasy();

  // Simulated round performance indexes
  const performanceLogs = [
    { round: "MD 1 (Finished)", score: 64, avg: 52, top: 98 },
    { round: "MD 2 (Current)", score: user.points - 64 > 0 ? user.points - 64 : 0, avg: 45, top: 88 },
    { round: "MD 3 (Upcoming)", score: 0, avg: 0, top: 0 },
    { round: "R16 (Upcoming)", score: 0, avg: 0, top: 0 }
  ];

  const highestScore = Math.max(...performanceLogs.map(p => p.score), 64);
  const totalCompletedRounds = performanceLogs.filter(p => p.score > 0).length;
  const averageScore = totalCompletedRounds > 0 ? Math.floor(user.points / totalCompletedRounds) : user.points;

  return (
    <div className="flex flex-col gap-6 py-6 px-4 md:px-8 max-w-7xl mx-auto w-full font-sans text-slate-200">
      
      {/* Page Title */}
      <div>
        <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
          🏅 Manager profile & achievements
        </h2>
        <p className="text-xs text-slate-400 mt-1 leading-relaxed">
          Monitor your historical performance progress. Review unlocked milestone trophies or verify active progression stats.
        </p>
      </div>

      {/* Grid splits */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left 5 columns: manager profile card & stats */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          
          {/* Section A: Manager card */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-md flex flex-col gap-4 relative overflow-hidden bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-emerald-950/20 via-slate-900 to-slate-900 animate-fade-in">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-white text-2xl font-black font-mono shadow">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h3 className="font-sans font-bold text-slate-100 flex items-center gap-1">
                  {user.name}
                  {user.isPro && (
                    <span className="text-[9px] bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 px-1.5 py-0.5 rounded uppercase font-black tracking-wider animate-pulse">
                      PRO
                    </span>
                  )}
                </h3>
                <p className="text-xs font-semibold text-slate-400">{user.teamName}</p>
                <p className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5 font-mono">
                  <span>{user.flag}</span>
                  <span>{user.country} League manager</span>
                </p>
              </div>
            </div>

            <button 
              type="button"
              onClick={() => logout()}
              className="mt-2 w-full py-2.5 px-4 bg-slate-950 border border-slate-850 hover:bg-slate-900 hover:border-rose-500/30 text-rose-500 hover:text-rose-450 text-[11px] font-black uppercase tracking-wider rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 text-rose-500" />
              <span>Sign Out & Switch Account</span>
            </button>
          </div>

          {/* Section B: Statistical scores indices */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-md flex flex-col gap-4">
            <h4 className="font-bold text-slate-400 uppercase tracking-widest text-xs leading-none">
              📈 Historical Score Index
            </h4>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="bg-slate-950/50 p-3 rounded-xl border border-slate-850">
                <p className="text-[9px] text-slate-500 uppercase font-black leading-none">Total Points</p>
                <p className="text-base font-black text-emerald-400 mt-1.5 font-mono">{user.points}</p>
              </div>

              <div className="bg-slate-950/50 p-3 rounded-xl border border-slate-850">
                <p className="text-[9px] text-slate-500 uppercase font-black leading-none">Match Average</p>
                <p className="text-base font-black text-white mt-1.5 font-mono">{averageScore}</p>
              </div>

              <div className="bg-slate-950/50 p-3 rounded-xl border border-slate-850">
                <p className="text-[9px] text-slate-500 uppercase font-black leading-none">Tournament Peak</p>
                <p className="text-base font-black text-amber-400 mt-1.5 font-mono">{highestScore}</p>
              </div>
            </div>

            {/* Performance round graph bar representations */}
            <div className="flex flex-col gap-3 pt-2.5">
              <p className="text-[10px] font-bold text-slate-505 uppercase tracking-wider mb-1 leading-none">Round points performance comparison</p>
              
              {performanceLogs.map((log, pidx) => {
                const calculatedPercent = log.score > 0 ? (log.score / 120) * 100 : 0;
                return (
                  <div key={pidx} className="flex flex-col gap-1.5">
                    <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold">
                      <span className="truncate">{log.round}</span>
                      <span className="font-mono text-emerald-400">{log.score > 0 ? `${log.score} pts` : "TBD"}</span>
                    </div>

                    {log.score > 0 ? (
                      <div className="w-full bg-slate-950 border border-slate-850 h-2.5 rounded-full overflow-hidden relative">
                        <div
                          className="bg-emerald-500 rounded-full h-full text-[10px] transition-all duration-300"
                          style={{ width: `${calculatedPercent}%` }}
                        ></div>
                      </div>
                    ) : (
                      <div className="w-full bg-slate-950/20 border border-dashed border-slate-850/60 h-2.5 rounded-full"></div>
                    )}
                  </div>
                );
              })}
            </div>

          </div>

        </div>

        {/* Right 7 columns: Achievements trophy cabinet */}
        <div className="lg:col-span-12 xl:col-span-7 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col gap-4">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest leading-none">
            🏆 Achievements & Trophies Milestone
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {achievements.map(ach => (
              <div
                key={ach.id}
                className={`p-4 border rounded-2xl flex items-start gap-3.5 transition ${
                  ach.unlocked
                    ? "bg-gradient-to-br from-emerald-950/20 to-slate-900 border-emerald-900/40"
                    : "bg-slate-950/30 border-slate-850/60"
                }`}
              >
                {/* Trophy icon */}
                <div className={`p-2.5 rounded-xl border shrink-0 ${
                  ach.unlocked
                    ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                    : "bg-slate-900 border-slate-800 text-slate-500"
                }`}>
                  <Trophy className="w-5 h-5" />
                </div>

                {/* Info and progression slider */}
                <div className="grow text-xs leading-relaxed flex flex-col justify-between h-full">
                  <div>
                    <div className="flex items-center gap-1.5 justify-between">
                      <p className={`font-bold ${ach.unlocked ? "text-slate-100" : "text-slate-400"}`}>{ach.title}</p>
                      {ach.unlocked && (
                        <span className="text-[9px] bg-emerald-500/15 border border-emerald-500/10 text-emerald-405 font-bold uppercase py-0.5 px-2 rounded-full tracking-wide">
                          Unlocked
                        </span>
                      )}
                    </div>
                    <p className="text-slate-450 mt-1 leading-normal text-[11px] font-medium">{ach.description}</p>
                  </div>

                  {/* Progress indices */}
                  <div className="mt-3.5">
                    <div className="flex justify-between items-center text-[9px] font-bold text-slate-500 leading-none mb-1 font-mono">
                      <span>Progress:</span>
                      <span>
                        {ach.unlocked 
                          ? `${ach.maxProgress}/${ach.maxProgress}` 
                          : `${ach.progress.toFixed(0)}/${ach.maxProgress.toFixed(0)}`}
                      </span>
                    </div>

                    <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden border border-slate-900">
                      <div
                        className={`h-full rounded-full transition-all ${ach.unlocked ? "bg-emerald-500" : "bg-slate-700"}`}
                        style={{ width: `${ach.unlocked ? 100 : (ach.progress / ach.maxProgress) * 100}%` }}
                      ></div>
                    </div>
                  </div>

                </div>
              </div>
            ))}
          </div>

          {/* Quick instructions foot */}
          <div className="bg-slate-950/40 border border-slate-850 p-4 rounded-2xl flex items-start gap-2.5 text-xs text-slate-450 mt-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-405 shrink-0 mt-0.5" />
            <p className="leading-relaxed font-medium">
              Milestone achievements unlock premium cosmetic team badges and profile frame icons in-app. Upgrade to PRO and draft special budgets to speed up your global collection!
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}
