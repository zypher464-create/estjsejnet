/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum Position {
  GK = "GK",
  DEF = "DEF",
  MID = "MID",
  FWD = "FWD"
}

export interface Player {
  id: string;
  name: string;
  position: Position;
  team: string; // National Team e.g. "Argentina", "France"
  flag: string; // Emoji flag e.g. "🇦🇷", "🇫🇷"
  price: number; // In millions e.g. 11.5 for £11.5m
  points: number; // Current matchday points/total points
  selectedPercentage: number;
  goals: number;
  assists: number;
  cleanSheets: number;
  saves: number;
  yellowCards: number;
  redCards: number;
  bps: number; // Bonus point system score
}

export interface Fixture {
  id: string;
  homeTeam: string;
  homeFlag: string;
  awayTeam: string;
  awayFlag: string;
  date: string;
  time: string;
  stadium: string;
  round: string; // Matchday 1, Matchday 2, Round of 16, etc.
  status: "UPCOMING" | "LIVE" | "FINISHED";
  homeCode?: string;
  awayCode?: string;
  group?: string;
  homeScore?: number;
  awayScore?: number;
  possession?: string; // e.g. "54% - 46%"
  goals?: { player: string; time: number; team: "home" | "away" }[];
  cards?: { player: string; type: "yellow" | "red"; time: number; team: "home" | "away" }[];
  minute?: number; // active minute if LIVE
  
  // New fields for database / user requests
  kickoff_datetime?: string;
  matchday?: number;
  group_name?: string;
  fantasy_points?: number;
}

export interface UserSquad {
  players: string[]; // Player IDs (should be exactly 15)
  startingXI: string[]; // Player IDs (exactly 11, from playerIds)
  captain: string; // Player ID (double points)
  viceCaptain: string; // Player ID (activated if captain points are void/does not play)
  formation: string; // "3-4-3" | "4-4-2" | "4-3-3" | "5-3-2"
  bench: string[]; // Player IDs (remaining 4, ordered substitutions)
}

export interface LeaderboardEntry {
  rank: number;
  teamName: string;
  managerName: string;
  points: number;
  country: string;
  flag: string;
}

export interface PrivateLeague {
  id: string;
  name: string;
  code: string;
  creator: string;
  members: LeaderboardEntry[];
}

export interface HeadToHeadMatch {
  round: string;
  opponent: string;
  opponentFlag: string;
  opponentPoints: number;
  userPoints: number;
  result: "WIN" | "LOST" | "DRAW" | "PENDING";
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  category: "points" | "squad" | "pro";
  unlocked: boolean;
  progress: number;
  maxProgress: number;
}
