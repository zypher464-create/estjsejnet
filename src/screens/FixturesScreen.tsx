/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { useFantasy } from "../context/FantasyContext";
import { Fixture, Position } from "../types";
import { 
  Calendar, Play, RotateCcw, Info, Sparkles, ChevronLeft, ChevronRight, HelpCircle
} from "lucide-react";

function KickoffCountdown({ datetime }: { datetime?: string }) {
  const [timeLeft, setTimeLeft] = useState<string>("");

  useEffect(() => {
    if (!datetime) return;

    const calculateTime = () => {
      // Using simulated time as of June 7, 2026. The actual environment baseline is Date.now()
      const now = Date.now();
      const kickoff = new Date(datetime).getTime();
      const diff = kickoff - now;

      if (diff <= 0) {
        setTimeLeft("");
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

      let parts: string[] = [];
      if (days > 0) parts.push(`${days}d`);
      if (hours > 0) parts.push(`${hours}h`);
      parts.push(`${minutes}m`);

      setTimeLeft(parts.join(" "));
    };

    calculateTime();
    const interval = setInterval(calculateTime, 30000);
    return () => clearInterval(interval);
  }, [datetime]);

  if (!timeLeft) return null;

  return (
    <span className="text-[8px] text-amber-400 font-mono font-bold bg-amber-550/10 px-2 py-0.5 rounded-full border border-amber-500/20 shadow-sm animate-pulse whitespace-nowrap">
      ⌛ {timeLeft}
    </span>
  );
}

export default function FixturesScreen() {
  const { fixtures, players, squad } = useFantasy();
  const [selectedFixtureId, setSelectedFixtureId] = useState<string | null>(null);

  // Group matches by date to display identical to the mockup layout
  const groupedFixtures: Record<string, Fixture[]> = {};
  fixtures.forEach(f => {
    const d = f.date;
    if (!groupedFixtures[d]) {
      groupedFixtures[d] = [];
    }
    groupedFixtures[d].push(f);
  });

  // Filter squad players points contribution in finished or live games
  const getSimulatedSquadPointsForMatch = (fixture: Fixture) => {
    const matchingSquadPlayers = players.filter(p => {
      const isStarter = squad.startingXI.includes(p.id);
      const inHomeTeam = p.team === fixture.homeTeam;
      const inAwayTeam = p.team === fixture.awayTeam;
      return isStarter && (inHomeTeam || inAwayTeam);
    });

    return matchingSquadPlayers;
  };

  const getGroupColorClass = (group?: string): { border: string; text: string; bg: string } => {
    if (!group) return { border: "border-slate-800", text: "text-slate-400", bg: "bg-slate-900/40" };
    const g = group.toUpperCase();
    if (g.includes("A")) return { border: "border-emerald-500/30", text: "text-emerald-400", bg: "bg-emerald-500/5" };
    if (g.includes("B")) return { border: "border-violet-500/30", text: "text-violet-400", bg: "bg-violet-500/5" };
    if (g.includes("C")) return { border: "border-amber-500/30", text: "text-amber-400", bg: "bg-amber-500/5" };
    if (g.includes("D")) return { border: "border-blue-500/30", text: "text-blue-400", bg: "bg-blue-500/5" };
    if (g.includes("E")) return { border: "border-purple-500/30", text: "text-purple-400", bg: "bg-purple-500/5" };
    if (g.includes("F")) return { border: "border-rose-500/30", text: "text-rose-400", bg: "bg-rose-505/5" };
    if (g.includes("G")) return { border: "border-pink-500/30", text: "text-pink-400", bg: "bg-pink-500/5" };
    if (g.includes("H")) return { border: "border-cyan-500/30", text: "text-cyan-400", bg: "bg-cyan-500/5" };
    if (g.includes("I")) return { border: "border-indigo-500/30", text: "text-indigo-400", bg: "bg-indigo-505/5" };
    if (g.includes("J")) return { border: "border-teal-500/30", text: "text-teal-400", bg: "bg-teal-500/5" };
    if (g.includes("K")) return { border: "border-orange-500/30", text: "text-orange-400", bg: "bg-orange-500/5" };
    if (g.includes("L")) return { border: "border-red-500/30", text: "text-red-400", bg: "bg-red-500/5" };
    return { border: "border-slate-800", text: "text-slate-300", bg: "bg-slate-900/40" };
  };

  return (
    <div className="flex flex-col gap-6 py-6 px-4 md:px-8 max-w-2xl mx-auto w-full font-sans text-slate-200">
      
      {/* SECTION 1: Key Card Legend identical to the mockup top */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl text-slate-300">
        <div className="flex items-center justify-between border-b border-slate-800/60 pb-2 mb-3">
          <span className="text-[11px] font-black uppercase text-slate-400 tracking-wider">Key</span>
          <a href="#scores" className="text-[11px] text-zinc-400 hover:text-white font-bold hover:underline flex items-center gap-1">
            How to score points
          </a>
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-semibold">
          <span className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-full bg-slate-950 border border-slate-850 flex items-center justify-center text-[8px] font-black text-slate-300 shadow">✚</span> 
            Add
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-full bg-slate-950 border border-slate-850 flex items-center justify-center text-[8px] font-black text-slate-300 shadow">━</span> 
            Remove
          </span>
          <span className="flex items-center gap-1">🩹 Injured</span>
          <span className="flex items-center gap-1">🚫 Suspended</span>
          <span className="flex items-center gap-1">💀 Eliminated</span>
          <span className="flex items-center gap-1">⭐ Starting</span>
          <span className="flex items-center gap-1">⚪ Out of squad</span>
          <span className="flex items-center gap-1">💺 Bench</span>
        </div>
      </div>

      {/* SECTION 3: Main Fixtures & Results List widget */}
      <div className="bg-[#0e0e11] border border-slate-900 rounded-3xl shadow-2xl overflow-hidden pb-4">
        
        {/* Header Block mockup style */}
        <div className="bg-[#0c0c0e] py-4 px-6 border-b border-slate-900 flex flex-col gap-3">
          <div className="flex items-center justify-center text-center">
            <h3 className="text-sm font-extrabold text-white tracking-widest uppercase flex items-center gap-2">
              <span>FIXTURES & RESULTS</span>
            </h3>
          </div>

          {/* Round Toggle Bar */}
          <div className="flex items-center justify-between bg-[#131318] py-2 px-4 rounded-xl border border-slate-901 select-none">
            <button className="text-slate-500 hover:text-white transition cursor-pointer">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-extrabold tracking-wider text-slate-200">
              Matchday 1
            </span>
            <button className="text-slate-500 hover:text-white transition cursor-pointer">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* List content grouped by date */}
        <div className="flex flex-col p-4 gap-6">
          {Object.keys(groupedFixtures).map((date) => (
            <div key={date} className="flex flex-col gap-4">
              
              {/* Date Header Badge */}
              <div className="text-center">
                <span className="text-[11px] font-semibold text-slate-500 tracking-wide uppercase">
                  {date}
                </span>
                <div className="w-12 h-0.5 bg-slate-800/40 mx-auto mt-1 rounded-full"></div>
              </div>

              {/* Matchrows inside this date group */}
              <div className="flex flex-col gap-3">
                {groupedFixtures[date].map((f, index) => {
                  const isExpanded = selectedFixtureId === f.id;
                  const pointContribution = getSimulatedSquadPointsForMatch(f);
                  const groupColors = getGroupColorClass(f.group);

                  return (
                    <div
                      key={f.id}
                      className="group flex flex-col transition"
                    >
                      {/* Flex row matching the design mockup */}
                      <div 
                        onClick={() => setSelectedFixtureId(isExpanded ? null : f.id)}
                        className="bg-[#111115]/50 hover:bg-[#111115] border border-slate-900/60 p-4 rounded-2xl flex flex-col items-center justify-center gap-3 transition cursor-pointer relative"
                      >
                        {/* High-fidelity matchup row */}
                        <div className="grid grid-cols-12 items-center w-full max-w-xl">
                          
                          {/* Home team */}
                          <div className="col-span-5 flex items-center gap-2 justify-end text-right">
                            <span className="text-xs md:text-sm font-black text-slate-200 tracking-wide truncate max-w-[120px] md:max-w-[180px]">
                              {f.homeTeam}
                            </span>
                            <span className="text-lg md:text-xl shrink-0 filter drop-shadow">
                              {f.homeFlag}
                            </span>
                          </div>

                          {/* Scores or Kickoff center badge */}
                          <div className="col-span-2 flex flex-col items-center justify-center shrink-0 gap-1 mx-1">
                            {f.status === "FINISHED" ? (
                              <div className="text-[11px] font-mono font-black text-amber-400 bg-slate-900 px-3 py-1 rounded-xl border border-slate-800 shadow min-w-[50px] text-center">
                                {f.homeScore !== undefined ? `${f.homeScore} - ${f.awayScore}` : "FT"}
                              </div>
                            ) : f.status === "LIVE" ? (
                              <div className="text-[11px] font-mono font-black text-emerald-450 bg-emerald-500/10 px-2.5 py-1 rounded-xl border border-emerald-500/20 shadow min-w-[50px] text-center animate-pulse flex items-center gap-1 justify-center">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                                {f.homeScore !== undefined ? `${f.homeScore} - ${f.awayScore}` : "LIVE"}
                              </div>
                            ) : (
                              <div className={`text-[11px] font-mono font-black text-slate-150 bg-[#16161c] px-3.5 py-1 rounded-xl border ${groupColors.border} shadow tracking-wider text-center`}>
                                {f.time}
                              </div>
                            )}
                          </div>

                          {/* Away team */}
                          <div className="col-span-5 flex items-center gap-2 justify-start text-left">
                            <span className="text-lg md:text-xl shrink-0 filter drop-shadow">
                              {f.awayFlag}
                            </span>
                            <span className="text-xs md:text-sm font-black text-slate-200 tracking-wide truncate max-w-[120px] md:max-w-[180px]">
                              {f.awayTeam}
                            </span>
                          </div>

                        </div>

                        {/* Group and Countdown badges row */}
                        <div className="flex items-center gap-2 justify-center -mt-1 flex-wrap">
                          <span className={`text-[8px] font-black uppercase px-2.5 py-0.5 rounded-full border tracking-widest ${groupColors.border} ${groupColors.text} ${groupColors.bg}`}>
                            {f.group || "Group"}
                          </span>
                          {f.status === "UPCOMING" && (
                            <KickoffCountdown datetime={f.kickoff_datetime} />
                          )}
                          {f.status === "LIVE" && (
                            <span className="text-[8px] font-black uppercase bg-red-500/10 text-red-400 border border-red-500/20 px-2.5 py-0.5 rounded-full tracking-widest animate-pulse">
                              LIVE {f.minute ? `${f.minute}'` : ""}
                            </span>
                          )}
                          {f.status === "FINISHED" && (
                            <span className="text-[8px] font-black uppercase bg-slate-800 text-slate-400 border border-slate-700 px-2.5 py-0.5 rounded-full tracking-widest">
                              FINISHED
                            </span>
                          )}
                        </div>

                      </div>

                      {/* Expandable Point Sheet */}
                      {isExpanded && (
                        <div className="bg-[#121217] border-x border-b border-slate-900/40 rounded-b-2xl p-4 -mt-2 pt-5 animate-fade-in flex flex-col gap-3 text-xs">
                          
                          {/* Live booking summaries for match center feel */}
                          <div className="border-b border-slate-850/35 pb-2">
                            <span className="text-[9px] font-black uppercase text-slate-500 tracking-widest">Stadium Context</span>
                            <p className="text-slate-400 text-[10px] mt-0.5">{f.stadium}</p>
                          </div>

                          {/* Fantasy Points yields of active users lineup */}
                          <div>
                            <span className="text-[9px] font-black uppercase text-slate-500 tracking-widest leading-none">Your Squad Player yields</span>
                            <div className="mt-2 flex flex-col gap-2">
                              {pointContribution.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                  {pointContribution.map(p => {
                                    const isCap = p.id === squad.captain;
                                    return (
                                      <div key={p.id} className="bg-slate-900/40 p-2 border border-slate-850/70 rounded-xl flex items-center justify-between">
                                        <div>
                                          <p className="font-bold text-[11px] text-slate-300">{p.flag} {p.name}</p>
                                          <p className="text-[8px] text-slate-550 font-mono uppercase tracking-wider">{p.position} • {p.team}</p>
                                        </div>
                                        <div className="text-right shrink-0">
                                          <span className="font-mono text-[10px] font-black text-amber-400 bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 rounded leading-none">
                                            +{isCap ? p.points * 2 : p.points} pts
                                          </span>
                                          {isCap && <p className="text-[8px] text-amber-500 font-extrabold uppercase mt-0.5 leading-none">Captain</p>}
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              ) : (
                                <p className="text-[10px] text-slate-500 leading-normal italic">
                                  You have no starting XI squad players in this fixture.
                                </p>
                              )}
                            </div>
                          </div>

                        </div>
                      )}

                      {/* Divider line except last element inside group */}
                      {index < groupedFixtures[date].length - 1 && (
                        <div className="h-px bg-slate-900/45 my-2 mx-6"></div>
                      )}

                    </div>
                  );
                })}
              </div>

            </div>
          ))}
        </div>

      </div>

    </div>
  );
}
