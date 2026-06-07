/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState } from "react";
import { useFantasy } from "../context/FantasyContext";
import { Trophy, Globe, UserCheck, Users, ArrowLeftRight, Link, PlusCircle, UserPlus, Info } from "lucide-react";

export default function LeaguesScreen() {
  const {
    user,
    globalLeaderboard,
    countryLeaderboard,
    privateLeagues,
    headToHeadSchedule,
    joinPrivateLeague,
    createPrivateLeague
  } = useFantasy();

  const [activeSubTab, setActiveSubTab] = useState<"global" | "country" | "h2h" | "private">("global");

  // Private league form bindings
  const [joinCode, setJoinCode] = useState<string>("");
  const [newLeagueName, setNewLeagueName] = useState<string>("");
  const [createdCodeFeedback, setCreatedCodeFeedback] = useState<string | null>(null);
  const [joinStatus, setJoinStatus] = useState<string | null>(null);

  // Core H2H points standing (Sum up points and records)
  const wins = headToHeadSchedule.filter(h => h.result === "WIN").length;
  const draws = headToHeadSchedule.filter(h => h.result === "DRAW").length;
  const losses = headToHeadSchedule.filter(h => h.result === "LOST").length;
  const points = wins * 3 + draws * 1;

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    setJoinStatus(null);
    if (!joinCode) {
      setJoinStatus("Please enter a valid 6-character code.");
      return;
    }
    const error = joinPrivateLeague(joinCode);
    if (error) {
      setJoinStatus(`⚠️ ${error}`);
    } else {
      setJoinStatus("🎉 Successfully joined the private league!");
      setJoinCode("");
    }
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setCreatedCodeFeedback(null);
    if (!newLeagueName.trim()) {
      alert("Please provide a name for your private league.");
      return;
    }
    const code = createPrivateLeague(newLeagueName);
    setCreatedCodeFeedback(`🎉 League created successfully! Share this invitation code: ${code}`);
    setNewLeagueName("");
  };

  return (
    <div className="flex flex-col gap-6 py-6 px-4 md:px-8 max-w-7xl mx-auto w-full font-sans text-slate-200">
      
      {/* Title block */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            🏆 Manager Leagues & Leaderboards
          </h2>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed">
            Stand tall on the Global Leaderboard. Filter by Country Leagues, review your round Head-to-Head standings, or join friend pools using invite codes.
          </p>
        </div>
      </div>

      {/* Nav tab selectors */}
      <div className="flex flex-wrap items-center bg-slate-900 border border-slate-800 p-1.5 rounded-2xl w-fit">
        <button
          onClick={() => setActiveSubTab("global")}
          className={`py-2 px-4 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
            activeSubTab === "global" ? "bg-emerald-500 text-white shadow" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <Globe className="w-4 h-4" />
          Global League
        </button>

        <button
          onClick={() => setActiveSubTab("country")}
          className={`py-2 px-4 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
            activeSubTab === "country" ? "bg-emerald-500 text-white shadow" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <UserCheck className="w-4 h-4" />
          {user.country} League
        </button>

        <button
          onClick={() => setActiveSubTab("h2h")}
          className={`py-2 px-4 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
            activeSubTab === "h2h" ? "bg-emerald-500 text-white shadow" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <ArrowLeftRight className="w-4 h-4" />
          Head-to-Head
        </button>

        <button
          onClick={() => setActiveSubTab("private")}
          className={`py-2 px-4 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
            activeSubTab === "private" ? "bg-emerald-500 text-white shadow" : "text-slate-450 hover:text-slate-200"
          }`}
        >
          <Users className="w-4 h-4" />
          Private Pools
        </button>
      </div>

      {/* Content boards */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col gap-4">
        
        {/* TAB 1: Global */}
        {activeSubTab === "global" && (
          <div className="flex flex-col gap-4">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest leading-none">Global Rankings Overview</h3>
            <div className="bg-slate-950/40 border border-slate-850 rounded-2xl overflow-hidden font-sans text-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-850/80 bg-slate-950/60 font-black text-[10px] text-slate-500 uppercase tracking-wider">
                    <th className="py-3.5 px-4 text-center">Rank</th>
                    <th className="py-3.5 px-4">Squad Name</th>
                    <th className="py-3.5 px-4">Country Flag</th>
                    <th className="py-3.5 px-4 text-right pr-6">Total Points</th>
                  </tr>
                </thead>
                <tbody>
                  {globalLeaderboard.map(m => {
                    const isUser = m.managerName === user.name;
                    const achievedTime = new Date(m.timestamp).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                      hour12: false
                    });
                    
                    return (
                      <tr
                        key={m.rank}
                        className={`border-b border-slate-850/20 hover:bg-slate-950/30 transition ${
                          isUser ? "bg-emerald-500/10 font-bold text-slate-200" : "text-slate-355"
                        }`}
                      >
                        <td className={`py-3 px-4 text-center font-bold ${isUser ? "text-emerald-450" : "text-slate-400"}`}>
                          #{m.rank}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <span className="font-bold">{m.teamName}</span>
                            {isUser && (
                              <span className="text-[9px] bg-emerald-500/10 border border-emerald-500/25 text-emerald-450 uppercase py-0.5 px-2 rounded-full font-mono">
                                You
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span className="text-[10px] text-slate-500">{m.managerName}</span>
                            <span className="text-[10px] text-slate-600 font-mono">•</span>
                            <span className="text-[9px] text-slate-500 font-mono bg-slate-950/40 p-0.5 px-1.5 rounded" title="Time when score was achieved">
                              ⌚ {achievedTime}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4">{m.flag} {m.country}</td>
                        <td className={`py-3 px-4 text-right pr-6 font-bold ${isUser ? "text-emerald-450" : "text-slate-200"}`}>
                          {m.points} pts
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: Country filtering leagues */}
        {activeSubTab === "country" && (
          <div className="flex flex-col gap-4">
            <h3 className="text-sm font-bold text-slate-405 uppercase tracking-widest leading-none">
              🌐 Local country rankings: {user.country} League
            </h3>
            
            <div className="bg-slate-950/40 border border-slate-850 rounded-2xl overflow-hidden font-sans text-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-850/80 bg-slate-950/60 font-black text-[10px] text-slate-500 uppercase tracking-wider">
                    <th className="py-3.5 px-4 text-center">Local Rank</th>
                    <th className="py-3.5 px-4">Squad Name</th>
                    <th className="py-3.5 px-4">Manager Registered</th>
                    <th className="py-3.5 px-4 text-right pr-6">Total Points</th>
                  </tr>
                </thead>
                <tbody>
                  {countryLeaderboard.map((m: any) => {
                    const isUser = m.managerName === user.name;
                    const achievedTime = new Date(m.timestamp || Date.now()).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                      hour12: false
                    });

                    return (
                      <tr
                        key={m.rank}
                        className={`border-b border-slate-850/20 hover:bg-slate-950/35 transition ${
                          isUser ? "bg-emerald-500/10 text-slate-200" : "text-slate-355"
                        }`}
                      >
                        <td className={`py-3 px-4 text-center font-bold ${isUser ? "text-emerald-450" : "text-slate-400"}`}>
                          #{m.rank}
                        </td>
                        <td className="py-3 px-4 leading-tight">
                          <div className="flex items-center gap-2">
                            <span className="font-bold">{m.teamName}</span>
                            {isUser && (
                              <span className="text-[9px] bg-emerald-500/10 border border-emerald-500/25 text-emerald-450 uppercase py-0.5 px-2 rounded-full font-mono ml-1">
                                You
                              </span>
                            )}
                          </div>
                          {m.timestamp && (
                            <div className="mt-1 font-mono text-[9px] text-slate-500">
                              ⌚ Achieved: {achievedTime}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4 text-slate-500 font-medium">{m.managerName}</td>
                        <td className="py-3 px-4 text-right pr-6 font-bold text-slate-200">{m.points} pts</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: H2H schedules */}
        {activeSubTab === "h2h" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Split A: general record stats */}
            <div className="md:col-span-1 bg-slate-950/50 border border-slate-850 p-5 rounded-2xl flex flex-col gap-4 font-sans text-xs">
              <h4 className="font-bold text-slate-300 uppercase tracking-wide">My Head-to-Head Record</h4>
              
              <div className="grid grid-cols-3 gap-2 text-center p-3.5 bg-slate-900 border border-slate-850/50 rounded-xl">
                <div>
                  <p className="text-[9px] text-slate-500 uppercase font-bold tracking-wider leading-none">Wins (W)</p>
                  <p className="text-sm font-black text-emerald-450 mt-1">{wins}</p>
                </div>
                <div>
                  <p className="text-[9px] text-slate-500 uppercase font-bold tracking-wider leading-none">Draws (D)</p>
                  <p className="text-sm font-black text-slate-400 mt-1">{draws}</p>
                </div>
                <div>
                  <p className="text-[9px] text-slate-500 uppercase font-bold tracking-wider leading-none">Losses (L)</p>
                  <p className="text-sm font-black text-rose-450 mt-1">{losses}</p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-slate-900 pt-3 text-slate-400">
                <span>Leagues H2H points:</span>
                <span className="font-bold text-white text-sm">{points} pts</span>
              </div>
            </div>

            {/* Split B: Matches grid */}
            <div className="md:col-span-2 flex flex-col gap-3">
              <h4 className="font-bold text-slate-400 uppercase tracking-wide text-xs">H2H Round Schedules</h4>

              {headToHeadSchedule.map((m, idx) => (
                <div key={idx} className="bg-slate-950/40 p-4 border border-slate-850 rounded-xl flex items-center justify-between gap-4 font-sans text-xs">
                  <span className="font-mono text-[10px] text-slate-550 font-bold uppercase shrink-0">{m.round}</span>
                  
                  <div className="grow flex items-center justify-around gap-4">
                    <div className="text-left">
                      <p className="font-bold text-slate-100">{user.teamName}</p>
                      <p className="font-mono text-xs font-medium text-emerald-450 mt-0.5">{m.userPoints} pts</p>
                    </div>

                    <span className="font-bold text-slate-650 shrink-0 font-mono">VS</span>

                    <div className="text-right">
                      <p className="font-bold text-slate-100">{m.opponentFlag} {m.opponent}</p>
                      <p className="font-mono text-xs font-medium text-slate-450 mt-0.5">
                        {m.result === "PENDING" ? "TBD" : `${m.opponentPoints} pts`}
                      </p>
                    </div>
                  </div>

                  <span className={`shrink-0 text-[10px] font-black uppercase py-1 px-2.5 rounded-full ${
                    m.result === "WIN"
                      ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/10"
                      : m.result === "LOST"
                      ? "bg-rose-500/10 text-rose-450 border border-rose-500/10"
                      : m.result === "DRAW"
                      ? "bg-slate-800 text-slate-400 border border-slate-750"
                      : "bg-slate-900 border border-slate-850 text-slate-500 border-dashed"
                  }`}>
                    {m.result}
                  </span>

                </div>
              ))}
            </div>

          </div>
        )}

        {/* TAB 4: Private Pools */}
        {activeSubTab === "private" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start font-sans">
            
            {/* Forms section on left */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              
              {/* Form 1: Join via code */}
              <div className="bg-slate-950/40 border border-slate-850 p-5 rounded-2xl flex flex-col gap-3">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-1 leading-none">
                  <UserPlus className="w-4 h-4 text-emerald-455" />
                  Join Private Friend League
                </h4>
                
                <form onSubmit={handleJoin} className="flex gap-2 text-xs mt-1">
                  <input
                    type="text"
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value)}
                    placeholder="Enter 6-digit Code e.g. WKP932"
                    className="grow bg-slate-900 border border-slate-800 px-3.5 py-2.5 rounded-xl transition outline-none text-slate-100 placeholder:text-slate-600 focus:border-emerald-500 uppercase font-mono tracking-widest text-center"
                    maxLength={6}
                    required
                  />
                  <button type="submit" className="bg-emerald-500 text-white font-bold px-4 py-2.5 rounded-xl hover:brightness-110 cursor-pointer shrink-0 transition">
                    Join League
                  </button>
                </form>

                {joinStatus && (
                  <p className="text-[10px] font-bold text-slate-400 leading-normal animate-pulse">
                    {joinStatus}
                  </p>
                )}
              </div>

              {/* Form 2: Create pool */}
              <div className="bg-slate-950/40 border border-slate-850 p-5 rounded-2xl flex flex-col gap-3">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-1 leading-none">
                  <PlusCircle className="w-4 h-4 text-amber-500" />
                  Create Custom Private League
                </h4>

                <form onSubmit={handleCreate} className="flex flex-col gap-2.5 text-xs mt-1">
                  <input
                    type="text"
                    value={newLeagueName}
                    onChange={(e) => setNewLeagueName(e.target.value)}
                    placeholder="e.g. Workspace Champions"
                    className="bg-slate-900 border border-slate-800 px-3.5 py-2.5 rounded-xl transition outline-none text-slate-100"
                    required
                  />
                  <button type="submit" className="w-full bg-slate-900 hover:bg-slate-850 border border-slate-850/80 text-emerald-400 font-bold py-2 rounded-xl text-center cursor-pointer transition">
                    Generate Invitation Link & Code
                  </button>
                </form>

                {createdCodeFeedback && (
                  <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-3 rounded-xl text-[10px] font-bold leading-relaxed break-all flex items-center gap-2">
                    <span>{createdCodeFeedback}</span>
                  </div>
                )}
              </div>

            </div>

            {/* Existing lists on Right */}
            <div className="lg:col-span-7 flex flex-col gap-4">
              <h4 className="font-bold text-slate-400 uppercase tracking-wide text-xs">My Active Private Pools</h4>
              
              <div className="flex flex-col gap-4">
                {privateLeagues.map(l => (
                  <div key={l.id} className="bg-slate-950/40 p-4 border border-slate-850 rounded-2xl flex flex-col gap-3">
                    
                    {/* Header values */}
                    <div className="flex justify-between items-center bg-slate-900/60 p-2 border border-slate-850 rounded-xl text-xs">
                      <div>
                        <p className="font-bold text-slate-205">{l.name}</p>
                        <p className="text-[9px] text-slate-500 uppercase tracking-widest font-bold mt-0.5">Creator: {l.creator}</p>
                      </div>
                      <div className="text-right flex items-center gap-1.5 font-mono">
                        <span className="text-[10px] bg-emerald-500/15 border border-emerald-500/10 text-emerald-405 font-bold uppercase py-1 px-2.5 rounded-lg">
                          Invite Code: {l.code}
                        </span>
                      </div>
                    </div>

                    {/* Members breakdown */}
                    <div className="flex flex-col gap-2">
                      {l.members.map((m, idx) => {
                        const isUser = m.managerName === user.name;
                        return (
                          <div key={idx} className={`flex items-center justify-between text-xs p-2 rounded-xl transition ${isUser ? "bg-emerald-500/10 border border-emerald-500/10 text-slate-200" : "bg-slate-950 p-2 rounded-xl text-slate-400 border border-slate-850/40"}`}>
                            <div className="flex items-center gap-2 leading-none">
                              <span className="font-bold text-slate-400">#{m.rank}</span>
                              <span className="font-bold">{m.teamName}</span>
                              {isUser && <span className="text-[8px] bg-emerald-500/15 border border-emerald-500/10 text-emerald-450 uppercase py-0.5 px-2 rounded font-mono ml-1">You</span>}
                            </div>
                            <span className="font-mono font-bold">{m.points} pts</span>
                          </div>
                        );
                      })}
                    </div>

                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

      </div>

    </div>
  );
}
