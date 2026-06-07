/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { useFantasy } from "../context/FantasyContext";
import { Player, Position } from "../types";
import { Zap, Shield, ArrowLeftRight, User, Star, Award, MoreVertical, TrendingUp, X } from "lucide-react";
import { PlayerImageService } from "../services/PlayerImageService";

interface PlayerSlot {
  index: number;
  player: Player | null;
  position: Position;
}

export default function PitchView() {
  const { squad, players, setCaptain, setViceCaptain, swapPlayers, transferPlayerInMarket, setActiveTab } = useFantasy();
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);

  // Group starting XI and bench into position arrays
  const starters = players.filter(p => squad.startingXI.includes(p.id));
  const benchPlayers = players.filter(p => squad.bench.includes(p.id));
  
  const starterGks = starters.filter(p => p.position === Position.GK);
  const starterDefs = starters.filter(p => p.position === Position.DEF);
  const starterMids = starters.filter(p => p.position === Position.MID);
  const starterFwds = starters.filter(p => p.position === Position.FWD);

  const parts = squad.formation.split("-").map(Number);
  const defCount = parts[0] || 4;
  const midCount = parts[1] || 4;
  const fwdCount = parts[2] || 2;

  // Helper to build rows padded to starting XI capacity matching layout rows
  const makeRowSlots = (startingPlayersOfPosition: Player[], capacity: number, position: Position): PlayerSlot[] => {
    return Array.from({ length: capacity }).map((_, idx) => ({
      index: idx,
      player: startingPlayersOfPosition[idx] || null,
      position
    }));
  };

  const gkSlots = makeRowSlots(starterGks, 1, Position.GK);
  const defSlots = makeRowSlots(starterDefs, defCount, Position.DEF);
  const midSlots = makeRowSlots(starterMids, midCount, Position.MID);
  const fwdSlots = makeRowSlots(starterFwds, fwdCount, Position.FWD);

  const handlePlayerClick = (player: Player) => {
    setSelectedPlayer(player);
  };

  const handleSubAction = (benchPlayer: Player) => {
    if (!selectedPlayer) return;
    const error = swapPlayers(selectedPlayer.id, benchPlayer.id);
    if (error) {
      alert(error);
    } else {
      setSelectedPlayer(null);
    }
  };

  const renderSlot = (slot: PlayerSlot) => {
    const { player } = slot;
    if (!player) {
      return (
        <button
          key={`empty-${slot.position}-${slot.index}`}
          onClick={() => {
            const target = document.getElementById("transfer-pool-title");
            if (target) target.scrollIntoView({ behavior: "smooth" });
          }}
          className="flex flex-col items-center p-0.5 group cursor-pointer transition-all duration-200"
        >
          <div className="relative">
            <div className="w-11 h-11 md:w-14 md:h-14 rounded-full border-2 border-dashed border-slate-700/80 bg-slate-950/50 flex flex-col items-center justify-center text-slate-500 hover:text-emerald-400 hover:border-emerald-500 hover:bg-slate-900/60 transition-all duration-200 shadow-inner">
              <span className="font-extrabold text-sm leading-none">+</span>
              <span className="text-[6px] md:text-[7px] text-slate-600 uppercase tracking-wider font-extrabold font-mono mt-0.5 md:mt-1 leading-none">
                {slot.position}
              </span>
            </div>
          </div>
          <div className="mt-1.5 bg-slate-950/30 border border-slate-900/50 text-slate-500 font-sans text-[8px] md:text-[9px] py-0.5 px-1.5 rounded font-bold leading-none uppercase tracking-wider select-none">
            EMPTY
          </div>
        </button>
      );
    }

    const isCaptain = player.id === squad.captain;
    const isVice = player.id === squad.viceCaptain;
    const isBench = squad.bench.includes(player.id);

    // Position-based thematic styles
    const config = {
      [Position.FWD]: {
        glow: "shadow-[0_0_15px_#bd00ff,inset_0_0_8px_rgba(189,0,255,0.3)]",
        border: "border-purple-500",
        bg: "bg-purple-950/20",
        text: "text-purple-200",
        accent: "text-purple-400",
      },
      [Position.MID]: {
        glow: "shadow-[0_0_15px_#ff007f,inset_0_0_8px_rgba(255,0,127,0.3)]",
        border: "border-pink-500",
        bg: "bg-pink-950/20",
        text: "text-pink-200",
        accent: "text-pink-400",
      },
      [Position.DEF]: {
        glow: "shadow-[0_0_15px_#06b6d4,inset_0_0_8px_rgba(6,182,212,0.3)]",
        border: "border-cyan-500",
        bg: "bg-cyan-950/20",
        text: "text-cyan-200",
        accent: "text-cyan-400",
      },
      [Position.GK]: {
        glow: "shadow-[0_0_15px_#10b981,inset_0_0_8px_rgba(16,185,129,0.3)]",
        border: "border-emerald-500",
        bg: "bg-emerald-950/20",
        text: "text-emerald-250",
        accent: "text-emerald-400",
      },
    }[player.position];

    return (
      <button
        key={player.id}
        onClick={() => handlePlayerClick(player)}
        className={`flex flex-col items-center p-0.5 cursor-pointer group hover:scale-110 active:scale-95 transition-all duration-200 ${
          isBench ? "opacity-75" : ""
        }`}
        id={`starter-${player.id}`}
      >
        <div className="relative">
          <div className={`w-11 h-11 md:w-14 md:h-14 rounded-full flex flex-col items-center justify-center border-2 transition-all relative font-mono ${
            config.bg
          } ${
            isBench ? "border-dashed opacity-80" : config.border
          } ${
            isCaptain 
              ? "ring-4 ring-yellow-500/30 scale-105 shadow-[0_0_20px_rgba(234,179,8,0.7)]" 
              : isVice 
              ? "ring-4 ring-sky-500/30 shadow-[0_0_20px_rgba(14,165,233,0.7)]" 
              : config.glow
          }`}>
            <span className={`font-mono font-black text-[10px] md:text-xs tracking-tight uppercase ${config.text}`}>
              {player.name.substring(0, 2).toUpperCase()}
            </span>

            <span className="absolute bottom-0.5 md:bottom-1 inset-x-0 text-[6px] md:text-[7px] text-center opacity-85 pointer-events-none uppercase tracking-wider leading-none font-extrabold">
              {player.position}
            </span>
          </div>

          {/* Roles badges */}
          {isCaptain && (
            <span className="absolute -top-1 -right-1 bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-black text-[8px] md:text-[9px] w-4 h-4 md:w-5 md:h-5 rounded-lg border border-slate-950 flex items-center justify-center shadow-md animate-pulse font-sans">
              C
            </span>
          )}
          {isVice && (
            <span className="absolute -top-1 -right-1 bg-gradient-to-r from-blue-400 to-blue-500 text-white font-black text-[8px] md:text-[9px] w-4 h-4 md:w-5 md:h-5 rounded-lg border border-slate-950 flex items-center justify-center shadow-md font-sans">
              V
            </span>
          )}

          {/* Bench Badge */}
          {isBench && !isCaptain && !isVice && (
            <span className="absolute -bottom-1 -right-1 bg-slate-900 border border-slate-800 text-[6px] text-slate-400 font-mono font-bold py-0.5 px-1 rounded shadow leading-none scale-90">
              SUB
            </span>
          )}
        </div>

        {/* Player name/price board */}
        <div className="mt-1 md:mt-2 bg-slate-950/95 border border-slate-850/80 text-slate-100 font-sans text-[8px] md:text-[10px] py-0.5 md:py-1 px-1.5 md:px-2.5 rounded text-center w-20 md:w-24 shadow-lg group-hover:bg-slate-900 transition-all duration-200">
          <p className="font-bold truncate leading-none mb-0.5">{player.name.split(" ").pop()}</p>
          <p className="text-emerald-450 font-mono text-[7px] md:text-[8px] font-medium leading-none">
            {player.points}p • £{player.price.toFixed(1)}m
          </p>
        </div>
      </button>
    );
  };

  return (
    <div className="relative flex flex-col items-center w-full select-none">
      
      {/* Dynamic Pitch Container */}
      <div className="w-full max-w-2xl aspect-[3/4] bg-emerald-950 rounded-3xl overflow-hidden border border-emerald-800 shadow-2xl relative">
        
        {/* Soccer Grass Pattern and Pitch Markings */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-emerald-800 to-emerald-950 opacity-90"></div>
        
        {/* Professional Stadium Lines */}
        <div className="absolute inset-x-0 inset-y-0 p-4 border border-white/10 rounded-2xl pointer-events-none">
          {/* Halfway Line */}
          <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-white/10"></div>
          {/* Center Circle */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-28 h-28 rounded-full border border-white/10"></div>
          
          {/* Penalty Area (Bottom) */}
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-64 h-24 border border-white/10 border-b-0"></div>
          {/* Goal Area (Bottom) */}
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-32 h-10 border border-white/10 border-b-0"></div>
          {/* Penalty Spot (Bottom) */}
          <div className="absolute bottom-16 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-white/25"></div>

          {/* Penalty Area (Top) */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-24 border border-white/10 border-t-0"></div>
          {/* Goal Area (Top) */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-10 border border-white/10 border-t-0"></div>
          {/* Penalty Spot (Top) */}
          <div className="absolute top-16 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-white/25"></div>
        </div>

        {/* Players Placed on the Field in 4 perfectly aligned, concurrent lanes */}
        <div className="absolute inset-0 flex flex-col justify-around py-4 md:py-8 px-1 md:px-4 z-10">
          
          {/* Goalkeepers Line (Row 1) */}
          <div className="flex justify-center items-center gap-x-6 md:gap-x-12 w-full">
            {gkSlots.map((slot) => renderSlot(slot))}
          </div>

          {/* Defenders Line (Row 2) */}
          <div className="flex justify-center flex-row items-center gap-x-1.5 sm:gap-x-2.5 md:gap-x-4 w-full">
            {defSlots.map((slot) => renderSlot(slot))}
          </div>

          {/* Midfielders Line (Row 3) */}
          <div className="flex justify-center flex-row items-center gap-x-1.5 sm:gap-x-2.5 md:gap-x-4 w-full">
            {midSlots.map((slot) => renderSlot(slot))}
          </div>

          {/* Forwards Line (Row 4) */}
          <div className="flex justify-center items-center gap-x-6 md:gap-x-12 w-full">
            {fwdSlots.map((slot) => renderSlot(slot))}
          </div>

        </div>
      </div>

      {/* Bench substitution layout */}
      <div className="w-full max-w-2xl mt-5 bg-slate-900/95 border border-slate-800 rounded-2xl p-4 shadow-xl">
        <h3 className="font-sans font-semibold text-xs text-slate-400 uppercase tracking-widest mb-3.5 flex items-center gap-2">
          <ArrowLeftRight className="w-4 h-4 text-emerald-400" />
          Substitutes Bench (ordered)
        </h3>

        <div className="grid grid-cols-4 gap-3 bg-slate-950/45 p-3 rounded-xl border border-slate-800/60">
          {benchPlayers.map((player, index) => {
            return (
              <button
                key={player.id}
                onClick={() => handlePlayerClick(player)}
                className="flex flex-col items-center gap-1.5 p-2 rounded-xl border border-dashed border-slate-800/60 hover:border-slate-700 hover:bg-slate-900/40 transition cursor-pointer"
                id={`bench-${player.id}`}
              >
                <div className="relative">
                  <div className={`w-10 h-10 rounded-full flex flex-col items-center justify-center border transition-all relative font-mono text-[10px] ${
                    player.position === Position.FWD
                      ? "bg-amber-500/25 border-amber-500/80 text-amber-300 shadow-[0_0_10px_rgba(189,0,255,0.65)]"
                      : player.position === Position.MID
                      ? "bg-blue-500/25 border-blue-500/80 text-blue-300 shadow-[0_0_10px_rgba(255,0,127,0.65)]"
                      : player.position === Position.DEF
                      ? "bg-emerald-500/25 border-emerald-500/80 text-emerald-350 shadow-[0_0_10px_rgba(0,240,255,0.65)]"
                      : "bg-rose-500/25 border-rose-500/80 text-rose-300 shadow-[0_0_10px_rgba(255,0,68,0.65)]"
                  }`}>
                    <span className="font-mono font-extrabold tracking-tight uppercase leading-none">
                      {player.name.substring(0, 2).toUpperCase()}
                    </span>
                  </div>
                  {/* Index marker */}
                  <span className="absolute -bottom-1 -right-1.5 bg-slate-900 text-slate-300 text-[8px] font-mono font-bold w-4.5 h-4.5 rounded-full border border-slate-800 flex items-center justify-center shadow">
                    #{index + 1}
                  </span>
                </div>

                <div className="text-center font-sans text-[10px] w-full">
                  <p className="font-bold text-slate-200 truncate leading-none mb-0.5">{player.name.split(" ").pop()}</p>
                  <p className="text-slate-450 text-[9px] font-mono leading-none">
                    {player.position} • {player.points} pts
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Action Dialog Modal Overlay (when clicking a player) */}
      {selectedPlayer && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl relative font-sans text-slate-200">
            {/* Modal header banner */}
            <div className="bg-emerald-950/40 p-5 border-b border-emerald-900/30 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{selectedPlayer.flag}</span>
                <div>
                  <h4 className="font-bold text-base leading-tight">{selectedPlayer.name}</h4>
                  <p className="text-xs text-emerald-400 font-mono">
                    {selectedPlayer.position} • {selectedPlayer.team} • £{selectedPlayer.price.toFixed(1)}m Value
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedPlayer(null)}
                className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content actions */}
            <div className="p-5 flex flex-col gap-4">
              
              {/* Stats overview card */}
              <div className="grid grid-cols-4 gap-2 bg-slate-950/50 p-3 rounded-xl text-center font-mono border border-slate-800/80">
                <div>
                  <p className="text-[10px] text-slate-500 font-semibold uppercase leading-tight">Goals</p>
                  <p className="text-sm font-bold mt-0.5">{selectedPlayer.goals}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 font-semibold uppercase leading-tight">Assists</p>
                  <p className="text-sm font-bold mt-0.5">{selectedPlayer.assists}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 font-semibold uppercase leading-tight">Clean Sheets</p>
                  <p className="text-sm font-bold mt-0.5">{selectedPlayer.cleanSheets}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 font-semibold uppercase leading-tight">BPS</p>
                  <p className="text-sm font-bold mt-0.5 text-amber-400">{selectedPlayer.bps}</p>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                {/* Dynamic Actions */}
                {squad.startingXI.includes(selectedPlayer.id) ? (
                  <>
                    <button
                      onClick={() => {
                        setCaptain(selectedPlayer.id);
                        setSelectedPlayer(null);
                      }}
                      disabled={squad.captain === selectedPlayer.id}
                      className="flex items-center gap-3 w-full py-2.5 px-4 rounded-xl text-sm font-medium border border-slate-800 bg-slate-800/40 hover:bg-slate-850 hover:text-white transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed text-left"
                    >
                      <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
                      <div>
                        <p className="font-bold">Appoint Captain</p>
                        <p className="text-xs text-slate-400">Earn double points from this manager asset</p>
                      </div>
                    </button>

                    <button
                      onClick={() => {
                        setViceCaptain(selectedPlayer.id);
                        setSelectedPlayer(null);
                      }}
                      disabled={squad.viceCaptain === selectedPlayer.id || squad.captain === selectedPlayer.id}
                      className="flex items-center gap-3 w-full py-2.5 px-4 rounded-xl text-sm font-medium border border-slate-800 bg-slate-800/40 hover:bg-slate-850 hover:text-white transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed text-left"
                    >
                      <Award className="w-5 h-5 text-slate-350 fill-slate-300" />
                      <div>
                        <p className="font-bold">Appoint Vice Captain</p>
                        <p className="text-xs text-slate-400">Activated if captain doesn't field</p>
                      </div>
                    </button>
                  </>
                ) : null}

                {/* Sub Action (if selected player is on field, reveal eligible bench swaps, if bench, reveal starting players of compatible positions) */}
                <div className="border border-slate-800/80 bg-slate-950/20 p-4 rounded-2xl">
                  <p className="text-xs font-semibold text-slate-400 mb-2.5 flex items-center gap-1.5">
                    <ArrowLeftRight className="w-4 h-4 text-emerald-450" />
                    {squad.startingXI.includes(selectedPlayer.id)
                      ? "Substitution: Swap with Bench Player"
                      : "Tactics: Promote to Starting XI"}
                  </p>

                  <div className="flex flex-col gap-2">
                    {squad.startingXI.includes(selectedPlayer.id) ? (
                      // Starter: propose bench player options
                      benchPlayers.map(bp => {
                        return (
                          <button
                            key={bp.id}
                            onClick={() => handleSubAction(bp)}
                            className="flex items-center justify-between w-full p-2 rounded-xl bg-slate-800/30 hover:bg-slate-800 border border-slate-800 text-xs text-left transition cursor-pointer"
                          >
                            <span className="font-bold">{bp.flag} {bp.name} ({bp.position})</span>
                            <span className="text-emerald-400 font-semibold font-mono">Select Swap &rarr;</span>
                          </button>
                        );
                      })
                    ) : (
                      // Bencher: propose starter options with same positions or arbitrary
                      starters.map(sp => {
                        return (
                          <button
                            key={sp.id}
                            onClick={() => {
                              const error = swapPlayers(sp.id, selectedPlayer.id);
                              if (error) {
                                alert(error);
                              } else {
                                setSelectedPlayer(null);
                              }
                            }}
                            className="flex items-center justify-between w-full p-2 rounded-xl bg-slate-800/30 hover:bg-slate-800 border border-slate-800 text-xs text-left transition cursor-pointer"
                          >
                            <span className="font-bold">{sp.flag} {sp.name} ({sp.position})</span>
                            <span className="text-emerald-400 font-semibold font-mono">Select Swap &rarr;</span>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Sell player in market option */}
                <button
                  onClick={() => {
                    setSelectedPlayer(null);
                    setActiveTab("squad"); // keeps them on squad to view transfers list (we will implement dynamic transfer market there!)
                  }}
                  className="mt-1 flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-dashed border-slate-800 hover:border-emerald-500/20 hover:bg-emerald-500/5 text-xs text-emerald-400 font-bold transition cursor-pointer"
                >
                  <TrendingUp className="w-4 h-4" />
                  Trade Player on Transfer Market
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
