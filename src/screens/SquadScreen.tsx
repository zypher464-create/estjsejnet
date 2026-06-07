/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { useFantasy } from "../context/FantasyContext";
import { Position, Player } from "../types";
import PitchView from "../components/PitchView";
import { 
  Shield, Sparkles, Zap, Search, SlidersHorizontal, ArrowLeftRight, 
  CreditCard, DollarSign, PlusCircle, MinusCircle, AlertCircle,
  LayoutGrid, List, Star, Award, UserCheck, RotateCcw
} from "lucide-react";
import { PlayerImageService } from "../services/PlayerImageService";

export default function SquadScreen() {
  const { 
    user, squad, players, changeFormation, transferPlayerInMarket, 
    toggleWildcard, setCaptain, setViceCaptain, swapPlayers,
    autoPickSquad, resetSquad
  } = useFantasy();

  // Roster layout toggles: Pitch vs High-density list form with portraits
  const [viewMode, setViewMode] = useState<"pitch" | "minimal">("pitch");

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [activePositionFilter, setActivePositionFilter] = useState<Position | "ALL">("ALL");
  const [activeTeamFilter, setActiveTeamFilter] = useState<string>("ALL");
  const [sortBy, setSortBy] = useState<"points" | "price" | "pct">("points");

  // Outgoing selections for trades
  const [outgoingPlayer, setOutgoingPlayer] = useState<Player | null>(null);

  // Lists and stats compilation
  const squadPlayers = players.filter(p => squad.players.includes(p.id));
  const currentCost = squadPlayers.reduce((acc, p) => acc + p.price, 0);
  const remainingBudget = 100.0 - currentCost;

  // Position distributions inside existing squad
  const currentGks = squadPlayers.filter(p => p.position === Position.GK).length;
  const currentDefs = squadPlayers.filter(p => p.position === Position.DEF).length;
  const currentMids = squadPlayers.filter(p => p.position === Position.MID).length;
  const currentFwds = squadPlayers.filter(p => p.position === Position.FWD).length;

  // National country distribution count helpers
  const countryCounts: Record<string, number> = {};
  squadPlayers.forEach(p => {
    countryCounts[p.team] = (countryCounts[p.team] || 0) + 1;
  });

  // Unique country lists in database for filters
  const teamsList = Array.from(new Set(players.map(p => p.team))).sort();

  // Filter player options in market pool (excluding players already in squad)
  const marketPlayers = players
    .filter(p => !squad.players.includes(p.id))
    .filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesPos = activePositionFilter === "ALL" || p.position === activePositionFilter;
      const matchesTeam = activeTeamFilter === "ALL" || p.team === activeTeamFilter;
      return matchesSearch && matchesPos && matchesTeam;
    })
    .sort((a, b) => {
      if (sortBy === "price") return b.price - a.price;
      if (sortBy === "pct") return b.selectedPercentage - a.selectedPercentage;
      return b.points - a.points;
    });

  const handleExecuteTrade = (incoming: Player) => {
    if (!outgoingPlayer) {
      alert("Please select a player from your squad first (outgoing player) to execute a trade.");
      return;
    }

    const message = transferPlayerInMarket(outgoingPlayer.id, incoming.id);
    if (message) {
      alert(message);
    } else {
      setOutgoingPlayer(null);
    }
  };

  const formations = ["4-4-2", "3-4-3", "4-3-3", "5-3-2"];

  return (
    <div className="flex flex-col gap-6 py-6 px-4 md:px-8 max-w-7xl mx-auto w-full font-sans text-slate-200">
      
      {/* Header Tactics Controls Section */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-md">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            🛡️ Squad Tactics Panel
          </h2>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed">
            Drag bench substitutes or tap starting XI players to rearrange roles. Swap outgoing players with incoming transfers down inside the market listing below.
          </p>
        </div>

        {/* Formations button togglers */}
        <div className="flex flex-wrap items-center gap-3">
          
          <div className="flex items-center bg-slate-950/60 p-1 border border-slate-800 rounded-xl">
            {formations.map(f => (
              <button
                key={f}
                onClick={() => changeFormation(f)}
                className={`py-1.5 px-3 rounded-lg text-xs font-bold transition cursor-pointer select-none ${
                  squad.formation === f
                    ? "bg-emerald-500 text-white shadow"
                    : "text-slate-450 hover:text-slate-200"
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          {/* Wildcard Chip status */}
          <button
            onClick={toggleWildcard}
            className={`py-2 px-3.5 rounded-xl text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5 transition select-none cursor-pointer ${
              user.wildcardActive
                ? "bg-emerald-500 text-white animate-pulse shadow-lg shadow-emerald-500/10"
                : "bg-slate-950 border border-slate-800 text-emerald-400 hover:bg-slate-900"
            }`}
            title="Unlimited Trades with No Penalty"
          >
            <Zap className={`w-3.5 h-3.5 ${user.wildcardActive ? "fill-current" : ""}`} />
            Wildcard
          </button>

          {/* Auto Pick Button */}
          <button
            onClick={() => {
              autoPickSquad();
            }}
            className="py-2 px-3.5 rounded-xl text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5 bg-amber-500/15 border border-amber-500/35 hover:bg-amber-550/30 text-amber-300 transition select-none cursor-pointer hover:scale-102 active:scale-98"
            title="Auto-build squad with highest scoring players within budget"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            Auto Pick
          </button>

          {/* Reset Squad Button */}
          <button
            onClick={() => {
              resetSquad();
            }}
            className="py-2 px-3.5 rounded-xl text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5 bg-rose-500/15 border border-rose-500/35 hover:bg-rose-550/35 text-rose-300 transition select-none cursor-pointer hover:scale-102 active:scale-98"
            title="Restore squad to draft template"
          >
            <RotateCcw className="w-3.5 h-3.5 text-rose-400" />
            Reset Team
          </button>
        </div>
      </div>

      {/* Main split: Pitch vs. market board */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Col: Interactive pitch view vs Minimal list form */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          
          {/* Quick toggle tab switch bar */}
          <div className="flex items-center justify-between bg-slate-900 border border-slate-800 p-2 rounded-2xl w-full">
            <span className="text-[10px] font-mono tracking-widest text-slate-500 font-extrabold uppercase pl-2 select-none">
              SQUAD LAYOUT ENGINE
            </span>
            <div className="flex items-center bg-slate-950/60 p-0.5 border border-slate-850 rounded-xl">
              <button
                onClick={() => setViewMode("pitch")}
                className={`py-1.5 px-3 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer select-none ${
                    viewMode === "pitch"
                      ? "bg-emerald-500 text-slate-950 shadow font-extrabold"
                      : "text-slate-450 hover:text-slate-200"
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                Pitch Grid
              </button>
              <button
                onClick={() => setViewMode("minimal")}
                className={`py-1.5 px-3 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer select-none ${
                    viewMode === "minimal"
                      ? "bg-emerald-500 text-slate-950 shadow font-extrabold"
                      : "text-slate-450 hover:text-slate-200"
                }`}
              >
                <List className="w-3.5 h-3.5" />
                Minimal Form
              </button>
            </div>
          </div>

          {viewMode === "pitch" ? (
            <PitchView />
          ) : (
            // Optimized, High-Density Minimalist Form Roster Listing
            <div className="w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                    📋 High-Density Roster
                  </h3>
                  <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-0.5 font-mono">Optimized Single-Tap Management</p>
                </div>
                <span className="text-[10px] font-mono text-emerald-450 bg-emerald-500/10 px-2 py-0.5 border border-emerald-500/20 rounded font-bold uppercase tracking-wider">
                  15 / 15 Players
                </span>
              </div>

              {/* Sub-group: Starting XI */}
              <div className="flex flex-col gap-2.5">
                <p className="text-xs font-black text-slate-500 uppercase tracking-widest font-mono">⚔️ Starting XI ({squad.startingXI.length} / 11)</p>
                <div className="flex flex-col gap-2">
                  {players.filter(p => squad.startingXI.includes(p.id)).map(p => {
                    const isCaptain = squad.captain === p.id;
                    const isVice = squad.viceCaptain === p.id;
                    return (
                      <div key={p.id} className="bg-slate-950/40 border border-slate-850 hover:bg-slate-950/80 p-2.5 rounded-2xl flex items-center justify-between gap-3 transition">
                        <div className="flex items-center gap-2.5 min-w-0">
                          {/* Tactical Neon Dot */}
                          <div className={`w-9 h-9 rounded-full flex items-center justify-center border shrink-0 relative font-mono text-[10px] ${
                            isCaptain 
                              ? "ring-2 ring-yellow-500/40" 
                              : isVice 
                              ? "ring-2 ring-sky-500/40" 
                              : ""
                          } ${
                            p.position === Position.FWD
                              ? "bg-amber-500/20 border-amber-500 text-amber-200 shadow-[0_0_10px_rgba(189,0,255,0.6)]"
                              : p.position === Position.MID
                              ? "bg-blue-500/20 border-blue-500 text-blue-200 shadow-[0_0_10px_rgba(255,0,127,0.6)]"
                              : p.position === Position.DEF
                              ? "bg-emerald-500/20 border-emerald-500 text-emerald-350 shadow-[0_0_10px_rgba(0,240,255,0.6)]"
                              : "bg-rose-500/20 border-rose-500 text-rose-200 shadow-[0_0_10px_rgba(255,0,68,0.6)]"
                          }`}>
                            <span className="font-mono font-extrabold tracking-tight uppercase leading-none">
                              {p.name.substring(0, 2).toUpperCase()}
                            </span>
                          </div>
                          
                          <div className="truncate text-left leading-tight">
                            <p className="text-xs font-bold text-slate-100 flex items-center gap-1.5 truncate">
                              {p.name}
                              <span className="shrink-0 text-[8px] text-slate-450 bg-slate-900 border border-slate-800 py-0.5 px-1.5 rounded font-mono font-bold">
                                {p.position}
                              </span>
                            </p>
                            <p className="text-[9px] text-slate-500 font-mono mt-0.5">
                              {p.flag} {p.team} • {p.points} Pts • £{p.price.toFixed(1)}m
                            </p>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-1.5 shrink-0">
                          {/* Captain toggle */}
                          <button
                            onClick={() => setCaptain(p.id)}
                            className={`p-1.5 rounded-lg border transition cursor-pointer select-none ${
                              isCaptain 
                                ? "bg-amber-550/15 text-amber-400 border-amber-500/30 font-bold" 
                                : "hover:bg-slate-800 border-slate-850 text-slate-500"
                            }`}
                            title={isCaptain ? "Primary Captain" : "Make Captain"}
                          >
                            <Star className="w-3.5 h-3.5 fill-current" />
                          </button>

                          {/* Vice Captain Toggle */}
                          <button
                            onClick={() => setViceCaptain(p.id)}
                            disabled={isCaptain}
                            className={`p-1.5 rounded-lg border transition cursor-pointer select-none disabled:opacity-30 ${
                              isVice 
                                ? "bg-blue-550/15 text-blue-400 border-blue-500/30 font-bold" 
                                : "hover:bg-slate-800 border-slate-850 text-slate-500"
                            }`}
                            title={isVice ? "Vice Captain" : "Make Vice-Captain"}
                          >
                            <Award className="w-3.5 h-3.5 fill-current" />
                          </button>

                          {/* Direct trade picker */}
                          <button
                            onClick={() => {
                              setOutgoingPlayer(p);
                              const target = document.getElementById("transfer-pool-title");
                              if (target) target.scrollIntoView({ behavior: "smooth" });
                            }}
                            className={`p-1.5 rounded-lg border transition cursor-pointer select-none ${
                              outgoingPlayer?.id === p.id
                                ? "bg-emerald-500/10 border-emerald-500 text-emerald-400"
                                : "border-slate-850 text-slate-450 hover:border-emerald-500/30 hover:bg-emerald-500/5"
                            }`}
                            title="Set as trade outgoing"
                          >
                            <ArrowLeftRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Sub-group: Bench */}
              <div className="flex flex-col gap-2.5 mt-2">
                <p className="text-xs font-black text-slate-500 uppercase tracking-widest font-mono">🛋️ Substitutes Bench ({squad.bench.length} / 4)</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {players.filter(p => squad.bench.includes(p.id)).map((p, idx) => {
                    return (
                      <div key={p.id} className="bg-slate-950/20 border border-slate-850/60 hover:bg-slate-950/40 p-2.5 rounded-2xl flex items-center justify-between gap-2.5 transition">
                        <div className="flex items-center gap-2 min-w-0">
                          {/* Tactical Neon Dot */}
                          <div className={`w-8.5 h-8.5 rounded-full flex items-center justify-center border shrink-0 relative font-mono text-[9px] ${
                            p.position === Position.FWD
                              ? "bg-amber-500/20 border-amber-500/80 text-amber-300 shadow-[0_0_8px_rgba(189,0,255,0.5)]"
                              : p.position === Position.MID
                              ? "bg-blue-500/20 border-blue-500/80 text-blue-300 shadow-[0_0_8px_rgba(255,0,127,0.5)]"
                              : p.position === Position.DEF
                              ? "bg-emerald-500/20 border-emerald-500/80 text-emerald-350 shadow-[0_0_8px_rgba(0,240,255,0.5)]"
                              : "bg-rose-500/20 border-rose-500/80 text-rose-300 shadow-[0_0_8px_rgba(255,0,68,0.5)]"
                          }`}>
                            <span className="font-mono font-black tracking-tight uppercase leading-none">
                              {p.name.substring(0, 2).toUpperCase()}
                            </span>
                          </div>
                          <div className="truncate text-left leading-tight">
                            <p className="text-[11px] font-black text-slate-100 flex items-center gap-1 truncate">
                              {p.name.split(" ").pop()}
                              <span className="text-[8px] text-slate-450 bg-slate-900 border border-slate-850 p-0.5 rounded font-mono font-bold leading-none">{p.position}</span>
                            </p>
                            <p className="text-[9px] text-slate-500 font-mono mt-0.5">Bench #{idx+1} • {p.points} Pts</p>
                          </div>
                        </div>

                        {/* Quick Promotes */}
                        <button
                          onClick={() => {
                            const compatibleStarter = players
                              .filter(sp => squad.startingXI.includes(sp.id))
                              .find(sp => sp.position === p.position);
                            if (compatibleStarter) {
                              swapPlayers(compatibleStarter.id, p.id);
                            } else {
                              const firstStarter = squad.startingXI[0];
                              if (firstStarter) swapPlayers(firstStarter, p.id);
                            }
                          }}
                          className="bg-slate-950/80 border border-slate-800 hover:border-emerald-500/40 text-emerald-450 hover:bg-emerald-505/10 p-1 px-2.5 rounded text-[8px] font-bold uppercase tracking-wider font-mono transition inline-flex items-center gap-1 cursor-pointer"
                        >
                          PROMOTE
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>
          )}
        </div>

        {/* Right Col: Transfer Market */}
        <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col gap-4">
          
          {/* Market Status Section */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider" id="transfer-pool-title">World Cup Transfer Market</h3>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-0.5">Budget Remaining Block</p>
            </div>

            <div className="flex items-center gap-3">
              <div className="bg-slate-950/70 border border-slate-850 px-3.5 py-1.5 rounded-xl text-center">
                <p className="text-[9px] text-slate-500 uppercase font-black tracking-widest leading-none">In Bank</p>
                <p className="text-sm font-black text-emerald-400 mt-1 font-mono">£{remainingBudget.toFixed(1)}m</p>
              </div>

              <div className="bg-slate-950/70 border border-slate-850 px-3.5 py-1.5 rounded-xl text-center">
                <p className="text-[9px] text-slate-500 uppercase font-black tracking-widest leading-none">Free Sub</p>
                <p className="text-sm font-black text-white mt-1 font-mono">{user.freeTransfersRemaining}</p>
              </div>
            </div>
          </div>

          {/* Interactive Squad validation alerts */}
          <div className="flex flex-wrap gap-2 text-[10px] font-sans font-medium text-slate-400 bg-slate-950/30 p-3 rounded-2xl border border-slate-850/60 leading-none">
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full ${currentGks === 2 ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/10" : "bg-rose-500/10 text-rose-450 border border-rose-500/10"}`}>
              GK: {currentGks}/2
            </span>
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full ${currentDefs === 5 ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/10" : "bg-rose-500/10 text-rose-450 border border-rose-500/10"}`}>
              DEF: {currentDefs}/5
            </span>
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full ${currentMids === 5 ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/10" : "bg-rose-500/10 text-rose-450 border border-rose-500/10"}`}>
              MID: {currentMids}/5
            </span>
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full ${currentFwds === 3 ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/10" : "bg-rose-500/10 text-rose-450 border border-rose-500/10"}`}>
              FWD: {currentFwds}/3
            </span>
          </div>

          {/* OUTGOING TARGET SELECTION PANEL */}
          <div className="bg-slate-950/50 p-4 rounded-2xl border border-slate-850 flex flex-col gap-3">
            <p className="text-xs font-bold text-slate-400 flex items-center gap-1.5">
              <ArrowLeftRight className="w-4 h-4 text-emerald-400" />
              Step 1: Select Outgoing Player from Squad
            </p>

            {/* Outgoing selection scroll list */}
            <div className="flex gap-2 overflow-x-auto pb-1.5 max-w-full">
              {squadPlayers.map(p => {
                const isSelected = outgoingPlayer?.id === p.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => setOutgoingPlayer(p)}
                    className={`shrink-0 flex items-center gap-2 py-2 px-3 rounded-xl text-xs font-medium border transition cursor-pointer ${
                      isSelected
                        ? "bg-emerald-500/20 border-emerald-500 text-emerald-305"
                        : "bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700"
                    }`}
                  >
                    <span>{p.flag}</span>
                    <div className="text-left font-sans">
                      <p className="font-bold">{p.name.split(" ").pop()}</p>
                      <p className="text-[9px] text-slate-500 font-mono">{p.position} • £{p.price.toFixed(1)}m</p>
                    </div>
                  </button>
                );
              })}
            </div>
            
            {outgoingPlayer && (
              <div className="flex items-center justify-between bg-slate-900 border border-slate-800 p-3 rounded-xl text-xs text-slate-300">
                <span className="font-medium text-slate-400">Trading outgoing:</span>
                <span className="font-bold text-white flex items-center gap-1.5">
                  {outgoingPlayer.flag} {outgoingPlayer.name} ({outgoingPlayer.position})
                  <button onClick={() => setOutgoingPlayer(null)} className="text-rose-400 hover:underline cursor-pointer pl-1 font-semibold text-[10px]">Cancel</button>
                </span>
              </div>
            )}
          </div>

          <p className="text-xs font-bold text-slate-450">Step 2: Select Replacement Player from Pool below:</p>

          {/* Filtering inputs */}
          <div className="flex flex-col gap-3 p-3.5 bg-slate-950/30 rounded-2xl border border-slate-850/60">
            {/* Search input */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-505" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search players by name..."
                className="w-full bg-slate-950 border border-slate-850 focus:border-emerald-500 rounded-xl text-xs py-2 pl-9 pr-4 transition outline-none"
              />
            </div>

            {/* Position and team filters */}
            <div className="grid grid-cols-2 gap-2.5">
              <select
                value={activePositionFilter}
                onChange={(e) => setActivePositionFilter(e.target.value as Position | "ALL")}
                className="bg-slate-950 border border-slate-850 rounded-xl text-xs py-2 px-3 outline-none cursor-pointer text-slate-300"
              >
                <option value="ALL">All Positions</option>
                <option value={Position.GK}>GK - Goalkeepers</option>
                <option value={Position.DEF}>DEF - Defenders</option>
                <option value={Position.MID}>MID - Midfielders</option>
                <option value={Position.FWD}>FWD - Forwards</option>
              </select>

              <select
                value={activeTeamFilter}
                onChange={(e) => setActiveTeamFilter(e.target.value)}
                className="bg-slate-950 border border-slate-850 rounded-xl text-xs py-2 px-3 outline-none cursor-pointer text-slate-300"
              >
                <option value="ALL">All Nations</option>
                {teamsList.map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            {/* Sort selectors */}
            <div className="flex items-center gap-2 pt-1">
              <span className="text-[9px] text-slate-550 font-bold uppercase tracking-wider">Sort by</span>
              <div className="flex items-center bg-slate-950/65 rounded-lg p-0.5 border border-slate-850">
                <button onClick={() => setSortBy("points")} className={`px-2 py-1 rounded text-[10px] font-bold ${sortBy === "points" ? "bg-emerald-500 text-white" : "text-slate-500 hover:text-slate-300"}`}>Points</button>
                <button onClick={() => setSortBy("price")} className={`px-2 py-1 rounded text-[10px] font-bold ${sortBy === "price" ? "bg-emerald-500 text-white" : "text-slate-500 hover:text-slate-300"}`}>Price</button>
                <button onClick={() => setSortBy("pct")} className={`px-2 py-1 rounded text-[10px] font-bold ${sortBy === "pct" ? "bg-emerald-500 text-white" : "text-slate-500 hover:text-slate-300"}`}>% Owned</button>
              </div>
            </div>
          </div>

          {/* Pool selection lists */}
          <div className="flex flex-col gap-2.5 max-h-72 overflow-y-auto pr-1">
            {marketPlayers.length > 0 ? (
              marketPlayers.map(p => {
                // Determine trading eligibility
                const isCorrectPosition = outgoingPlayer ? outgoingPlayer.position === p.position : true;
                const matchesTeamCountCap = (countryCounts[p.team] || 0) < 3;
                
                return (
                  <div
                    key={p.id}
                    className={`bg-slate-950/40 hover:bg-slate-950/80 border p-3 rounded-2xl flex items-center justify-between gap-4 font-sans transition ${
                      outgoingPlayer && !isCorrectPosition ? "opacity-40 border-slate-850" : "border-slate-855"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl shrink-0">{p.flag}</span>
                      <div className="text-left leading-tight">
                        <p className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
                          {p.name}
                          <span className="text-[9px] text-slate-450 bg-slate-900 border border-slate-800 py-0.5 px-1.5 rounded font-mono font-medium">
                            {p.position}
                          </span>
                        </p>
                        <p className="text-[10px] text-slate-500 font-mono mt-0.5">{p.team} • {p.selectedPercentage}% Owned</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-right shrink-0">
                      <div>
                        <p className="text-xs font-black text-emerald-400 font-mono">£{p.price.toFixed(1)}m</p>
                        <p className="text-[10px] text-slate-455 font-bold mt-0.5">{p.points} Pts</p>
                      </div>

                      <button
                        onClick={() => handleExecuteTrade(p)}
                        className={`py-1.5 px-3 rounded-xl text-[10px] font-extrabold uppercase tracking-wide flex items-center gap-1.5 transition select-none cursor-pointer ${
                          outgoingPlayer
                            ? isCorrectPosition
                              ? "bg-emerald-500 text-white hover:brightness-110 active:scale-95 shadow"
                              : "bg-slate-900 border border-slate-800 text-slate-500 cursor-not-allowed"
                            : "bg-slate-900 border border-slate-800 text-emerald-400 hover:bg-slate-950"
                        }`}
                        title={outgoingPlayer ? "Complete the player trade" : "Tap an outgoing player above first to replace"}
                      >
                        Buy Swap
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-8 text-xs text-slate-500 bg-slate-955/30 border border-slate-850 border-dashed rounded-2xl leading-relaxed">
                No replacement players matched your filtering settings. Select a different criteria above.
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
