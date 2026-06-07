/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { useFantasy } from "../context/FantasyContext";
import { Shield, Trophy, Users, Calendar, Sparkles, Zap, ArrowUpRight, Play, RotateCcw, AlertTriangle, ChevronLeft, ChevronRight } from "lucide-react";

const getTeamAbbreviation = (team: string): string => {
  const abbreviations: Record<string, string> = {
    "Argentina": "ARG",
    "Morocco": "MAR",
    "France": "FRA",
    "Germany": "GER",
    "England": "ENG",
    "Croatia": "CRO",
    "Brazil": "BRA",
    "Spain": "ESP",
    "Portugal": "POR",
    "South Africa": "RSA",
    "RSA": "RSA",
    "Mexico": "MEX",
    "Korea": "KOR",
    "Korea Republic": "KOR",
    "CZE": "CZE",
    "Czech Republic": "CZE",
    "USA": "USA",
    "Paraguay": "PAR",
    "Uruguay": "URU",
    "Canada": "CAN",
    "BIH": "BIH",
    "Qatar": "QAT",
    "Switzerland": "SUI"
  };
  return abbreviations[team] || team.substring(0, 3).toUpperCase();
};

const getFixtureGroup = (fixture: any): string => {
  const mapping: Record<string, string> = {
    "Argentina": "Group A",
    "Morocco": "Group A",
    "Croatia": "Group A",
    "Mexico": "Group A",
    "South Africa": "Group A",
    "France": "Group B",
    "Portugal": "Group B",
    "Canada": "Group B",
    "BIH": "Group B",
    "Qatar": "Group B",
    "Switzerland": "Group B",
    "Germany": "Group C",
    "Spain": "Group C",
    "Korea Republic": "Group A",
    "Korea": "Group A",
    "CZE": "Group A",
    "Czech Republic": "Group A",
    "Brazil": "Group D",
    "USA": "Group D",
    "Paraguay": "Group D",
    "Uruguay": "Group C"
  };
  return mapping[fixture.homeTeam] || mapping[fixture.awayTeam] || "Group Stage";
};

const getGroupColorStyles = (group: string) => {
  const clean = group.trim().toUpperCase();
  if (clean.includes("GROUP A")) {
    return "bg-emerald-500/15 text-emerald-400 border-emerald-500/25";
  } else if (clean.includes("GROUP B")) {
    return "bg-pink-500/15 text-pink-405 border-pink-500/25";
  } else if (clean.includes("GROUP C")) {
    return "bg-cyan-500/15 text-cyan-400 border-cyan-500/25";
  } else if (clean.includes("GROUP D")) {
    return "bg-amber-500/15 text-amber-400 border-amber-500/25";
  } else if (clean.includes("GROUP E")) {
    return "bg-purple-500/15 text-purple-400 border-purple-500/25";
  } else {
    return "bg-slate-500/15 text-slate-400 border-slate-500/25";
  }
};

export default function HomeScreen() {
  const { user, squad, players, fixtures, triggerLiveStep, resetLiveSimulation, setActiveTab } = useFantasy();

  const [selectedRound, setSelectedRound] = useState<string>("Matchday 1");

  const activeCaptain = players.find(p => p.id === squad.captain);
  const activeVice = players.find(p => p.id === squad.viceCaptain);

  // Search for the live simulated fixture
  const liveMatch = fixtures.find(f => f.status === "LIVE");
  const upcomingFixtures = fixtures.filter(f => f.status === "UPCOMING").slice(0, 2);

  // Total squad value calculation
  const squadPlayers = players.filter(p => squad.players.includes(p.id));
  const totalValue = squadPlayers.reduce((acc, p) => acc + p.price, 0);

  // Dynamic rounding collection
  const uniqueRounds = Array.from(new Set(fixtures.map(f => f.round))).sort();
  const fixturesOfRound = fixtures.filter(f => f.round === selectedRound);

  // Grouped by date helper
  const groupedFixtures: Record<string, typeof fixtures> = {};
  fixturesOfRound.forEach(f => {
    if (!groupedFixtures[f.date]) {
      groupedFixtures[f.date] = [];
    }
    groupedFixtures[f.date].push(f);
  });

  return (
    <div className="flex flex-col gap-6 py-6 px-4 md:px-8 max-w-7xl mx-auto w-full font-sans text-slate-200">
      
      {/* Hero Welcome banner */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-950 p-6 rounded-3xl border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative overflow-hidden shadow-xl">
        <div className="absolute -right-16 -top-16 w-48 h-48 rounded-full bg-emerald-500/5 blur-3xl"></div>
        <div>
          <h2 className="text-xl md:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            Welcome back, Coach {user.name}! ⚽
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Build your ultimate 15-player squad and stay within the £100.0m limit. Make tactical starting XI swaps before match kickoff.
          </p>
        </div>

        {/* Wildcard Activation quick action depending on current state */}
        <div className="flex items-center gap-2">
          {!user.isPro && (
            <button
              onClick={() => setActiveTab("subscription")}
              className="bg-amber-500 text-slate-950 font-extrabold text-xs py-2 px-4 rounded-xl flex items-center gap-1.5 shadow-lg shadow-amber-500/10 hover:brightness-110 active:scale-95 transition cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 fill-current" />
              Upgrade to PRO
            </button>
          )}

          <button
            onClick={() => setActiveTab("squad")}
            className="bg-emerald-500 text-white font-bold text-xs py-2 px-4 rounded-xl hover:brightness-110 active:scale-95 transition flex items-center gap-1 cursor-pointer"
          >
            Review Lineup
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Primary Overview Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Card 1: Score & Rank */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-md flex flex-col justify-between gap-4 relative overflow-hidden">
          <div className="absolute right-4 top-4 p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
            <Trophy className="w-5 h-5" />
          </div>

          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Tournament Standing</p>
            <h3 className="text-2xl font-black text-white mt-1.5">{user.points} <span className="text-xs text-slate-400 font-normal">points</span></h3>
          </div>

          <div className="border-t border-slate-800 pt-3 flex items-center justify-between text-xs text-slate-400">
            <span>Global Rank:</span>
            <span className="font-bold text-white">#{user.rank.toLocaleString()}</span>
          </div>
        </div>

        {/* Card 2: Starting Lineup Configuration */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-md flex flex-col justify-between gap-4 relative overflow-hidden">
          <div className="absolute right-4 top-4 p-2 rounded-xl bg-blue-500/10 text-blue-400">
            <Shield className="w-5 h-5" />
          </div>

          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Lineup Status</p>
            <h3 className="text-2xl font-black text-white mt-1.5">{squad.formation} <span className="text-xs text-slate-400 font-normal">formation</span></h3>
          </div>

          <div className="border-t border-slate-800 pt-3 flex items-center justify-between text-xs text-slate-400">
            <span>Squad Value:</span>
            <span className={`font-bold ${totalValue > 100.0 ? "text-red-400" : "text-white"}`}>
              £{totalValue.toFixed(1)}m / £100.0m
            </span>
          </div>
        </div>

        {/* Card 3: Captain & Officers */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-md flex flex-col justify-between gap-4 relative overflow-hidden">
          <div className="absolute right-4 top-4 p-2 rounded-xl bg-amber-500/10 text-amber-400">
            <Zap className="w-5 h-5" />
          </div>

          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Active Leaders</p>
            <h3 className="text-lg font-bold text-slate-100 truncate mt-1.5">
              👑 {activeCaptain ? activeCaptain.name : "None selected"}
            </h3>
            <p className="text-xs text-slate-450 leading-none mt-1">Captain receives 2x game points</p>
          </div>

          <div className="border-t border-slate-800 pt-3 flex items-center justify-between text-xs text-slate-400">
            <span>Vice Captain:</span>
            <span className="font-medium text-slate-200">{activeVice ? activeVice.name : "None"}</span>
          </div>
        </div>

      </div>

      {/* Live Simulation Centre Panel (The magic moment interaction) */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-lg flex flex-col gap-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping"></span>
              Live Match Centre (Interactive Simulator)
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed mt-0.5">
              Simulate Matchday 1 live action! Tap "Trigger Match Minute Tick" below to accelerate game time, generate player goals, receive yellow cards, and observe your points update instantly!
            </p>
          </div>

          {/* Controller buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={resetLiveSimulation}
              className="px-3 py-2 rounded-xl border border-slate-800 hover:bg-slate-800 text-xs text-slate-350 hover:text-white flex items-center gap-1.5 transition cursor-pointer"
              title="Reset Simulated State"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Games
            </button>
            
            {liveMatch && (
              <button
                onClick={triggerLiveStep}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-450 text-white font-bold text-xs flex items-center gap-1.5 transition shadow-md shadow-emerald-500/10 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                Simulate Match (5 Min Tick)
              </button>
            )}
          </div>
        </div>

        {/* Live game card details */}
        {liveMatch ? (
          <div className="bg-slate-950/75 border border-slate-850 p-5 rounded-2xl flex flex-col gap-4">
            {/* Flags & scores ticker */}
            <div className="flex items-center justify-around text-center">
              <div>
                <span className="text-4xl">{liveMatch.homeFlag}</span>
                <p className="text-sm font-bold text-slate-200 mt-1">{liveMatch.homeTeam}</p>
              </div>

              <div className="flex flex-col items-center gap-1 select-none">
                <span className="text-2xl font-black text-amber-400 bg-amber-500/5 px-4 py-1.5 border border-amber-500/10 rounded-xl">
                  {liveMatch.homeScore} - {liveMatch.awayScore}
                </span>
                <span className="text-[10px] uppercase font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full tracking-widest animate-pulse">
                  {liveMatch.minute}' minutes
                </span>
              </div>

              <div>
                <span className="text-4xl">{liveMatch.awayFlag}</span>
                <p className="text-sm font-bold text-slate-200 mt-1">{liveMatch.awayTeam}</p>
              </div>
            </div>

            {/* Stadium detail */}
            <p className="text-[10px] text-center font-mono text-slate-500 uppercase tracking-widest">
              📍 {liveMatch.stadium}
            </p>

            {/* Simulated Live Goal logs */}
            {liveMatch.goals && liveMatch.goals.length > 0 && (
              <div className="border-t border-slate-900/60 pt-3">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Simulated Live Events Log</p>
                <div className="flex flex-col gap-1.5 max-h-32 overflow-y-auto pr-1">
                  {liveMatch.goals.map((g, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs bg-slate-900/65 py-1.5 px-3 rounded-lg border border-slate-850/50 font-sans">
                      <span className="font-medium text-slate-300 flex items-center gap-1">
                        ⚽ {g.player}
                      </span>
                      <span className="font-mono text-[10px] font-bold text-emerald-450">{g.time}' min</span>
                    </div>
                  ))}

                  {liveMatch.cards && liveMatch.cards.map((c, idx) => (
                    <div key={`card-${idx}`} className="flex items-center justify-between text-xs bg-slate-900/65 py-1.5 px-3 rounded-lg border border-slate-850/50 font-sans">
                      <span className="font-medium text-slate-300 flex items-center gap-1">
                        🟨 Card: {c.player}
                      </span>
                      <span className="font-mono text-[10px] font-bold text-red-400">{c.time}' min</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-emerald-950/20 border border-emerald-900/10 p-5 rounded-2xl text-center flex flex-col items-center justify-center gap-2">
            <CheckCircle2Icon className="w-8 h-8 text-emerald-400" />
            <h4 className="font-bold text-sm text-slate-250">All Current Matchdays Completed!</h4>
            <p className="text-xs text-slate-450 leading-relaxed max-w-sm">
              Your squads points have been loaded into history. High-fidelty standings are synchronized overall. Tap "Reset Games" above to launch mock fixture simulations anew.
            </p>
          </div>
        )}
      </div>

      {/* Bottom split: upcoming match schedules and tips */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Scheduled Fixtures Slider Section (Matches the Screenshot "FIXTURES & RESULTS") */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-md flex flex-col gap-5">
          <div className="flex flex-col gap-1">
            <h3 className="font-sans font-black text-lg text-white uppercase tracking-wider flex items-center gap-2">
              <Calendar className="w-5 h-5 text-emerald-450" />
              FIXTURES & RESULTS
            </h3>
            <p className="text-xs text-slate-400">
              Check out all World Cup schedule outcomes and upcoming fixture periods.
            </p>
          </div>

          {/* Round Selector Ticker Tool */}
          <div className="bg-slate-950/65 border border-slate-850 p-2 rounded-2xl flex items-center justify-between">
            <button
              onClick={() => {
                const idx = uniqueRounds.indexOf(selectedRound);
                if (idx > 0) {
                  setSelectedRound(uniqueRounds[idx - 1]);
                }
              }}
              disabled={selectedRound === uniqueRounds[0]}
              className="p-1.5 rounded-lg border border-slate-850 hover:bg-slate-800 disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer text-slate-300"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            
            <span className="font-sans font-extrabold text-xs text-slate-205 uppercase tracking-widest px-2">
              {selectedRound}
            </span>

            <button
              onClick={() => {
                const idx = uniqueRounds.indexOf(selectedRound);
                if (idx < uniqueRounds.length - 1) {
                  setSelectedRound(uniqueRounds[idx + 1]);
                }
              }}
              disabled={selectedRound === uniqueRounds[uniqueRounds.length - 1]}
              className="p-1.5 rounded-lg border border-slate-850 hover:bg-slate-800 disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer text-slate-300"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* List of Grouped Fixtures by Date */}
          <div className="flex flex-col gap-5 max-h-[380px] overflow-y-auto pr-1">
            {Object.entries(groupedFixtures).map(([date, dateFixtures]) => (
              <div key={date} className="flex flex-col gap-3">
                {/* Date header */}
                <div className="text-center text-[10px] font-extrabold text-slate-500 uppercase tracking-widest border-y border-slate-850/30 py-1 font-sans">
                  {date}
                </div>

                {/* Fixture rows inside this date */}
                <div className="flex flex-col gap-2">
                  {dateFixtures.map((f) => {
                    const group = getFixtureGroup(f);
                    const groupColorStyle = getGroupColorStyles(group);
                    const homeAbbr = getTeamAbbreviation(f.homeTeam);
                    const awayAbbr = getTeamAbbreviation(f.awayTeam);

                    return (
                      <div key={f.id} className="flex flex-col gap-1.5 bg-slate-950/45 border border-slate-850/50 p-3.5 rounded-2xl items-center hover:border-slate-800 hover:bg-slate-950/75 transition relative overflow-hidden group">
                        
                        {/* Matchup row */}
                        <div className="flex items-center justify-between w-full font-sans text-xs">
                          {/* Home team */}
                          <div className="flex items-center justify-end gap-2 text-right flex-1 min-w-0 pr-1">
                            <span className="font-extrabold text-slate-200 truncate uppercase tracking-widest">
                              {homeAbbr}
                            </span>
                            <span className="text-xl shrink-0 leading-none">{f.homeFlag}</span>
                          </div>

                          {/* Central Score or Time Pill */}
                          <div className="shrink-0 mx-2">
                            {f.status === "FINISHED" ? (
                              <div className="bg-slate-900 border border-slate-800 text-amber-400 font-mono font-black text-xs py-1 px-3.5 rounded-xl text-center min-w-[72px] shadow shadow-slate-950">
                                {f.homeScore} - {f.awayScore}
                              </div>
                            ) : f.status === "LIVE" ? (
                              <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono font-black text-[10px] py-1 px-3 rounded-xl flex items-center justify-center gap-1 min-w-[72px] animate-pulse">
                                <span className="w-1 h-1 rounded-full bg-emerald-500 animate-ping"></span>
                                {f.homeScore} - {f.awayScore}
                              </div>
                            ) : (
                              <div className="bg-slate-950/80 border border-slate-850/70 text-slate-350 font-mono font-bold text-[10px] py-1 px-3.5 rounded-xl text-center min-w-[72px]">
                                {f.time}
                              </div>
                            )}
                          </div>

                          {/* Away team */}
                          <div className="flex items-center justify-start gap-2 text-left flex-1 min-w-0 pl-1">
                            <span className="text-xl shrink-0 leading-none">{f.awayFlag}</span>
                            <span className="font-extrabold text-slate-200 truncate uppercase tracking-widest">
                              {awayAbbr}
                            </span>
                          </div>
                        </div>

                        {/* Group tag centered below */}
                        <div className={`text-[8px] font-black uppercase tracking-widest py-0.5 px-2.5 rounded-full border ${groupColorStyle}`}>
                          {group}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={() => setActiveTab("fixtures")}
            className="w-full mt-1.5 py-2.5 rounded-xl border border-dashed border-slate-800 hover:border-slate-700 hover:bg-slate-800/40 font-bold text-slate-400 text-xs transition text-center cursor-pointer"
          >
            Review Full Tournament Schedule &rarr;
          </button>
        </div>

        {/* Scout tactical tips banner */}
        <div className="bg-slate-900 border border-slate-850 rounded-3xl p-6 shadow-md flex flex-col justify-between gap-4">
          <div>
            <h3 className="font-sans font-bold text-sm text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <Sparkles className="w-4.5 h-4.5 text-amber-500" />
              Scout Advisory Reports
            </h3>
            
            <div className="flex items-start gap-3 bg-slate-950/45 border border-slate-850 p-4 rounded-2xl mt-3 text-xs leading-relaxed">
              <div className="p-1 rounded bg-amber-500/10 text-amber-400 shrink-0 mt-0.5">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div>
                <p className="font-bold text-slate-250">Captain Selection Advisory</p>
                <p className="text-slate-400 mt-1">
                  Lionel Messi (🇦🇷) starts against Morocco in extreme form, yielding an active points index of 26. Maintain captain selections on clinical stars to maximize dual score boosts!
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 border-t border-slate-800 pt-3">
            <span>Market Closes:</span>
            <span className="font-bold text-rose-450 uppercase tracking-wider animate-pulse font-mono">
              90 mins before kickoff
            </span>
          </div>
        </div>

      </div>

    </div>
  );
}

// Inline fallback icon helper for completeness
function CheckCircle2Icon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}
