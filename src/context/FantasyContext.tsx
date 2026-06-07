/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { Player, Fixture, UserSquad, LeaderboardEntry, PrivateLeague, HeadToHeadMatch, Position, Achievement } from "../types";
import { INITIAL_PLAYERS, INITIAL_FIXTURES, GLOBAL_LEADERBOARD, INITIAL_ACHIEVEMENTS } from "../data";
import { PointsEngine } from "../services/PointsEngine";
import { LeaderboardService } from "../services/LeaderboardService";
import { supabase } from "../supabaseClient";

interface UserProfile {
  name: string;
  email: string;
  loggedIn: boolean;
  teamName: string;
  country: string;
  favoriteTeam: string;
  flag: string;
  rank: number;
  points: number;
  isPro: boolean;
  billingCycle: "monthly" | "yearly";
  hasUsedWildcard: boolean;
  hasUsedProWildcard: boolean;
  wildcardActive: boolean;
  freeTransfersRemaining: number;
}

interface FantasyContextType {
  user: UserProfile;
  players: Player[];
  fixtures: Fixture[];
  squad: UserSquad;
  globalLeaderboard: LeaderboardEntry[];
  countryLeaderboard: LeaderboardEntry[];
  privateLeagues: PrivateLeague[];
  headToHeadSchedule: HeadToHeadMatch[];
  achievements: Achievement[];
  currentRound: string;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  login: (email: string, teamName: string, country: string) => void;
  logout: () => void;
  register: (name: string, email: string, teamName: string, country: string) => void;
  upgradeToPro: (billingCycle: "monthly" | "yearly") => void;
  cancelPro: () => void;
  toggleWildcard: () => void;
  changeFormation: (formation: string) => void;
  setCaptain: (playerId: string) => void;
  setViceCaptain: (playerId: string) => void;
  swapPlayers: (playerOutId: string, playerInId: string) => string | null; // Null means success, string is error
  transferPlayerInMarket: (playerOutId: string, playerInId: string) => string | null;
  joinPrivateLeague: (code: string) => string | null;
  createPrivateLeague: (name: string) => string;
  triggerLiveStep: () => void; // Live simulation tick
  resetLiveSimulation: () => void;
  autoPickSquad: () => void;
  resetSquad: () => void;
}

const FantasyContext = createContext<FantasyContextType | undefined>(undefined);

const DEFAULT_SQUAD: UserSquad = {
  players: [
    "gk-1", "gk-4", // Emiliano Martínez, Jordan Pickford
    "def-1", "def-3", "def-6", "def-9", "def-10", // Romero, Stones, Marquinhos, Cubarsi, Trippier
    "mid-1", "mid-5", "mid-8", "mid-9", "mid-10", // Bellingham, Musiala, Mac Allister, Saka, Pulisic
    "fwd-1", "fwd-6", "fwd-7" // Messi, Yamal, Alvarez
  ],
  startingXI: [
    "gk-1",
    "def-1", "def-3", "def-6", "def-10",
    "mid-1", "mid-5", "mid-8", "mid-9",
    "fwd-1", "fwd-6"
  ],
  captain: "fwd-1",
  viceCaptain: "mid-1",
  formation: "4-4-2",
  bench: ["gk-4", "def-9", "mid-10", "fwd-7"]
};

export const FantasyProvider = ({ children }: { children: ReactNode }) => {
  // Load initial states from local storage or defaults
  const [user, setUser] = useState<UserProfile>(() => {
    const saved = localStorage.getItem("wc_fantasy_user");
    return saved ? JSON.parse(saved) : {
      name: "Alex Morgan",
      email: "zypher464@gmail.com",
      loggedIn: false,
      teamName: "Apex Wanderers",
      country: "England",
      favoriteTeam: "England",
      flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿",
      rank: 2450,
      points: 215,
      isPro: false,
      billingCycle: "monthly",
      hasUsedWildcard: false,
      hasUsedProWildcard: false,
      wildcardActive: false,
      freeTransfersRemaining: 2
    };
  });

  const [players, setPlayers] = useState<Player[]>(() => {
    const saved = localStorage.getItem("wc_fantasy_players");
    return saved ? JSON.parse(saved) : INITIAL_PLAYERS;
  });

  const [fixtures, setFixtures] = useState<Fixture[]>(() => {
    const saved = localStorage.getItem("wc_fantasy_fixtures");
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as Fixture[];
        const hasMatchday1 = parsed.some(f => f.round === "Matchday 1");
        if (!hasMatchday1) {
          return INITIAL_FIXTURES;
        }
        return parsed;
      } catch (err) {
        return INITIAL_FIXTURES;
      }
    }
    return INITIAL_FIXTURES;
  });

  const [squad, setSquad] = useState<UserSquad>(() => {
    const saved = localStorage.getItem("wc_fantasy_squad");
    return saved ? JSON.parse(saved) : DEFAULT_SQUAD;
  });

  const [privateLeagues, setPrivateLeagues] = useState<PrivateLeague[]>(() => {
    const saved = localStorage.getItem("wc_fantasy_private_leagues");
    return saved ? JSON.parse(saved) : [
      {
        id: "priv-1",
        name: "Workspace Champions",
        code: "WKP932",
        creator: "Aidan",
        members: [
          { rank: 1, teamName: "Aidan's XI", managerName: "Aidan", points: 245, country: "England", flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿" },
          { rank: 2, teamName: "Apex Wanderers", managerName: "Alex Morgan", points: 215, country: "England", flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿" },
          { rank: 3, teamName: "Code Red F.C.", managerName: "Elena", points: 198, country: "Spain", flag: "🇪🇸" }
        ]
      }
    ];
  });

  const [achievements, setAchievements] = useState<Achievement[]>(() => {
    const saved = localStorage.getItem("wc_fantasy_achievements");
    return saved ? JSON.parse(saved) : INITIAL_ACHIEVEMENTS;
  });

  const [activeTab, setActiveTab] = useState<string>("home");
  const [currentRound, setCurrentRound] = useState<string>("Matchday 1");

  // Real-time Global and Country Leaderboards managed by LeaderboardService
  const [globalLeaderboard, setGlobalLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [countryLeaderboard, setCountryLeaderboard] = useState<LeaderboardEntry[]>([]);

  // Head-to-Head schedules
  const [headToHeadSchedule, setHeadToHeadSchedule] = useState<HeadToHeadMatch[]>([
    { round: "Matchday 1", opponent: "Sacre Bleu XI", opponentFlag: "🇫🇷", opponentPoints: 0, userPoints: 0, result: "PENDING" },
    { round: "Matchday 2", opponent: "Mainz Machine", opponentFlag: "🇩🇪", opponentPoints: 0, userPoints: 0, result: "PENDING" },
    { round: "Matchday 3", opponent: "La Furia Roja", opponentFlag: "🇪🇸", opponentPoints: 0, userPoints: 0, result: "PENDING" },
    { round: "Round of 16", opponent: "Oasis USA", opponentFlag: "🇺🇸", opponentPoints: 0, userPoints: 0, result: "PENDING" }
  ]);

  // Synchronize Supabase authentication state with user context model
  useEffect(() => {
    const checkUserSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        const loggedUserEmail = session.user?.email || "";
        const loginName = session.user?.user_metadata?.full_name || loggedUserEmail.split("@")[0];
        setUser(prev => {
          if (!prev.loggedIn || prev.email !== loggedUserEmail) {
            return {
              ...prev,
              email: loggedUserEmail,
              name: loginName,
              loggedIn: true
            };
          }
          return prev;
        });
      } else {
        setUser(prev => {
          if (prev.loggedIn) {
            return {
              ...prev,
              loggedIn: false
            };
          }
          return prev;
        });
      }
    };

    checkUserSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        const loggedUserEmail = session.user?.email || "";
        const loginName = session.user?.user_metadata?.full_name || loggedUserEmail.split("@")[0];
        setUser(prev => {
          if (!prev.loggedIn || prev.email !== loggedUserEmail) {
            return {
              ...prev,
              email: loggedUserEmail,
              name: loginName,
              loggedIn: true
            };
          }
          return prev;
        });
      } else {
        setUser(prev => {
          if (prev.loggedIn) {
            return {
              ...prev,
              loggedIn: false
            };
          }
          return prev;
        });
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Persist values on change
  useEffect(() => {
    localStorage.setItem("wc_fantasy_user", JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem("wc_fantasy_players", JSON.stringify(players));
  }, [players]);

  useEffect(() => {
    localStorage.setItem("wc_fantasy_fixtures", JSON.stringify(fixtures));
  }, [fixtures]);

  useEffect(() => {
    localStorage.setItem("wc_fantasy_squad", JSON.stringify(squad));
  }, [squad]);

  useEffect(() => {
    localStorage.setItem("wc_fantasy_private_leagues", JSON.stringify(privateLeagues));
  }, [privateLeagues]);

  useEffect(() => {
    localStorage.setItem("wc_fantasy_achievements", JSON.stringify(achievements));
  }, [achievements]);

  // Synchronize and update real-time rankings from LeaderboardService
  useEffect(() => {
    const syncLeaderboardRegistry = async () => {
      // 1. One-time seeding of static global members
      const globalCount = await LeaderboardService.zCard("leaderboard:global");
      if (globalCount === 0) {
        LeaderboardService.seedLeaderboard(GLOBAL_LEADERBOARD);
      }

      // 2. Register/update user's metadata in the LeaderboardService Registry
      const userCountryToFlag: Record<string, string> = {
        "England": "🏴%c",
        "Argentina": "🇦🇷",
        "France": "🇫🇷",
        "Brazil": "🇧🇷",
        "Germany": "🇩🇪",
        "Spain": "🇪🇸",
        "USA": "🇺🇸"
      };
      // Keep flags consistent
      const userFlagSymbol = user.flag || "🌐";

      LeaderboardService.registerMetadata("user-main", {
        teamName: user.teamName,
        managerName: user.name,
        country: user.country,
        flag: userFlagSymbol
      });

      // 3. Add or update the user inside the global sorted set in Redis with their latest points and timestamp
      const userTimestampKey = "user_score_timestamp";
      const savedTimeStr = localStorage.getItem(userTimestampKey);
      let userScoreTime = savedTimeStr ? parseInt(savedTimeStr, 10) : Date.now();
      
      const savedUserPointsKey = "user_score_last_points";
      const prevPointsStr = localStorage.getItem(savedUserPointsKey);
      const prevPoints = prevPointsStr ? parseInt(prevPointsStr, 10) : -1;
      
      if (prevPoints !== user.points) {
        userScoreTime = Date.now();
        localStorage.setItem(userTimestampKey, userScoreTime.toString());
        localStorage.setItem(savedUserPointsKey, user.points.toString());
      }

      await LeaderboardService.zAdd("leaderboard:global", "user-main", user.points, userScoreTime);

      // Also ensure standard country sorting occurs at the database layer: let's ZADD into country specific keys!
      const countryKey = `leaderboard:country:${user.country.toLowerCase()}`;
      
      // Clear or populate country specific pool
      const countryCount = await LeaderboardService.zCard(countryKey);
      if (countryCount === 0) {
        const matchingCountryMembers = GLOBAL_LEADERBOARD.filter(
          m => m.country.toLowerCase() === user.country.toLowerCase()
        );
        
        for (let i = 0; i < matchingCountryMembers.length; i++) {
          const item = matchingCountryMembers[i];
          const memberId = `country-mgr-${item.managerName}`;
          LeaderboardService.registerMetadata(memberId, {
            teamName: item.teamName,
            managerName: item.managerName,
            country: item.country,
            flag: item.flag
          });
          // Seed at slightly spaced increments
          await LeaderboardService.zAdd(countryKey, memberId, item.points, 1767225600000 + (i * 60000));
        }
      }

      // Add user to country specific key
      await LeaderboardService.zAdd(countryKey, "user-main", user.points, userScoreTime);

      // 4. Retrieve complete sorted sets back to update state
      const globalList = await LeaderboardService.getLeaderboard("leaderboard:global", 0, 100);
      setGlobalLeaderboard(globalList);

      const countryList = await LeaderboardService.getLeaderboard(countryKey, 0, 100);
      setCountryLeaderboard(countryList);

      // Determine the user's correct rank
      const userRankZeroIdx = await LeaderboardService.zRevRank("leaderboard:global", "user-main");
      if (userRankZeroIdx !== null) {
        const nextRank = userRankZeroIdx + 1;
        setUser(prev => {
          if (prev.rank !== nextRank) {
            return { ...prev, rank: nextRank };
          }
          return prev;
        });
      }
    };

    syncLeaderboardRegistry();
  }, [user.points, user.country, user.teamName, user.name]);

  // Auth Operations
  const login = (email: string, teamName: string, country: string) => {
    const countryToFlag: Record<string, string> = {
      "England": "🏴󠁧󠁢󠁥󠁮󠁧󠁿",
      "Argentina": "🇦🇷",
      "France": "🇫🇷",
      "Brazil": "🇧🇷",
      "Germany": "🇩🇪",
      "Spain": "🇪🇸",
      "USA": "🇺🇸"
    };
    setUser(prev => ({
      ...prev,
      email,
      name: email.split("@")[0],
      teamName: teamName || prev.teamName,
      country: country || prev.country,
      flag: countryToFlag[country] || "🌐",
      loggedIn: true
    }));
  };

  const logout = () => {
    supabase.auth.signOut().catch(err => console.error("Error signing out:", err));
    setUser(prev => ({
      ...prev,
      loggedIn: false
    }));
  };

  const register = (name: string, email: string, teamName: string, country: string) => {
    const countryToFlag: Record<string, string> = {
      "England": "🏴󠁧󠁢󠁥󠁮󠁧󠁿",
      "Argentina": "🇦🇷",
      "France": "🇫🇷",
      "Brazil": "🇧🇷",
      "Germany": "🇩🇪",
      "Spain": "🇪🇸",
      "USA": "🇺🇸"
    };
    setUser({
      name,
      email,
      loggedIn: true,
      teamName,
      country,
      favoriteTeam: country,
      flag: countryToFlag[country] || "🌐",
      rank: 5500,
      points: 0,
      isPro: false,
      billingCycle: "monthly",
      hasUsedWildcard: false,
      hasUsedProWildcard: false,
      wildcardActive: false,
      freeTransfersRemaining: 2
    });
    setSquad(DEFAULT_SQUAD);
  };

  // PRO Features
  const upgradeToPro = (billingCycle: "monthly" | "yearly") => {
    setUser(prev => ({
      ...prev,
      isPro: true,
      billingCycle
    }));
    // Unlock PRO achievement
    setAchievements(prev => prev.map(ach => {
      if (ach.id === "ach-4") {
        return { ...ach, unlocked: true, progress: 1 };
      }
      return ach;
    }));
  };

  const cancelPro = () => {
    setUser(prev => ({
      ...prev,
      isPro: false
    }));
  };

  // Wildcard activation
  const toggleWildcard = () => {
    if (user.wildcardActive) {
      setUser(prev => ({ ...prev, wildcardActive: false }));
    } else {
      if (user.isPro) {
        if (user.hasUsedProWildcard && user.hasUsedWildcard) {
          alert("All Wildcard chips have already been used this tournament.");
          return;
        }
        setUser(prev => ({ ...prev, wildcardActive: true }));
      } else {
        if (user.hasUsedWildcard) {
          alert("Your standard Wildcard chip has already been used. Upgrade to PRO for an Extra Wildcard!");
          return;
        }
        setUser(prev => ({ ...prev, wildcardActive: true }));
      }
    }
  };

  // Formation Manager
  const changeFormation = (newFormation: string) => {
    // Standard lineups mapping based on positions
    // Formations require: 1 GK, and adding def, mid, fwd to reach 11
    const parts = newFormation.split("-").map(Number); // [3, 4, 3] etc.
    const reqDef = parts[0];
    const reqMid = parts[1];
    const reqFwd = parts[2];

    const currentSquadPlayers = players.filter(p => squad.players.includes(p.id));

    const gks = currentSquadPlayers.filter(p => p.position === Position.GK);
    const defs = currentSquadPlayers.filter(p => p.position === Position.DEF);
    const mids = currentSquadPlayers.filter(p => p.position === Position.MID);
    const fwds = currentSquadPlayers.filter(p => p.position === Position.FWD);

    // Pick players for starting XI
    const startingGK = gks[0] || currentSquadPlayers[0];
    const startingDEF = defs.slice(0, reqDef);
    const startingMID = mids.slice(0, reqMid);
    const startingFWD = fwds.slice(0, reqFwd);

    const newStartingXI = [
      startingGK.id,
      ...startingDEF.map(p => p.id),
      ...startingMID.map(p => p.id),
      ...startingFWD.map(p => p.id)
    ];

    // Rest of them go to bench
    const newBench = squad.players.filter(id => !newStartingXI.includes(id));

    // Keep active captain & vice-captain, adjust if they got benched
    let captain = squad.captain;
    let viceCaptain = squad.viceCaptain;
    if (!newStartingXI.includes(captain)) {
      captain = newStartingXI.find(id => id !== viceCaptain) || newStartingXI[0];
    }
    if (!newStartingXI.includes(viceCaptain)) {
      viceCaptain = newStartingXI.find(id => id !== captain) || newStartingXI[1];
    }

    setSquad(prev => ({
      ...prev,
      startingXI: newStartingXI,
      formation: newFormation,
      bench: newBench,
      captain,
      viceCaptain
    }));
  };

  // SWAP BENCH / STARTER
  const swapPlayers = (playerOutId: string, playerInId: string): string | null => {
    const outPlayer = players.find(p => p.id === playerOutId);
    const inPlayer = players.find(p => p.id === playerInId);

    if (!outPlayer || !inPlayer) return "Players not found";

    // Bench swap can happen if they are from StartingXI <=> Bench
    const isOutInStarting = squad.startingXI.includes(playerOutId);
    const isInStarting = squad.startingXI.includes(playerInId);

    if (isOutInStarting === isInStarting) {
      return "One player must be a starter and the other must be on the bench";
    }

    const starterId = isOutInStarting ? playerOutId : playerInId;
    const bencherId = isOutInStarting ? playerInId : playerOutId;

    const starterPlayer = players.find(p => p.id === starterId)!;
    const bencherPlayer = players.find(p => p.id === bencherId)!;

    // Check if swap would violate starting limits of positions:
    // Formations must maintain 1 GK, and valid ranges for DEF, MID, FWD
    const updatedStartingXI = squad.startingXI.map(id => id === starterId ? bencherId : id);
    const startingXIPlayers = players.filter(p => updatedStartingXI.includes(p.id));

    const gks = startingXIPlayers.filter(p => p.position === Position.GK).length;
    const defs = startingXIPlayers.filter(p => p.position === Position.DEF).length;
    const mids = startingXIPlayers.filter(p => p.position === Position.MID).length;
    const fwds = startingXIPlayers.filter(p => p.position === Position.FWD).length;

    if (gks !== 1) {
      return "Starting XI must have exactly 1 goalkeeper";
    }

    const currentFormation = `${defs}-${mids}-${fwds}`;
    const validFormations = ["3-4-3", "4-4-2", "4-3-3", "5-3-2", "3-5-2", "5-4-1"];
    if (!validFormations.includes(currentFormation)) {
      return `Invalid formation target (${currentFormation}). Choose standard configurations: 3-4-3, 4-4-2, 4-3-3 or 5-3-2.`;
    }

    // Keep captain settings elegant
    let captain = squad.captain;
    let viceCaptain = squad.viceCaptain;
    if (starterId === captain) captain = bencherId;
    if (starterId === viceCaptain) viceCaptain = bencherId;

    setSquad(prev => {
      const startIdx = prev.startingXI.indexOf(starterId);
      const bIdx = prev.bench.indexOf(bencherId);

      const nextStart = [...prev.startingXI];
      nextStart[startIdx] = bencherId;

      const nextBench = [...prev.bench];
      nextBench[bIdx] = starterId;

      return {
        ...prev,
        startingXI: nextStart,
        bench: nextBench,
        formation: currentFormation,
        captain,
        viceCaptain
      };
    });

    return null;
  };

  const setCaptain = (playerId: string) => {
    if (!squad.startingXI.includes(playerId)) {
      alert("Captain must be selected from the Starting XI");
      return;
    }
    setSquad(prev => ({
      ...prev,
      captain: playerId,
      viceCaptain: prev.viceCaptain === playerId ? prev.startingXI.find(id => id !== playerId) || "" : prev.viceCaptain
    }));
  };

  const setViceCaptain = (playerId: string) => {
    if (!squad.startingXI.includes(playerId)) {
      alert("Vice Captain must be selected from the Starting XI");
      return;
    }
    if (squad.captain === playerId) {
      alert("Vice Captain cannot be the same as the Captain");
      return;
    }
    setSquad(prev => ({
      ...prev,
      viceCaptain: playerId
    }));
  };

  // MARKET TRANSACTIONS (Transfers)
  const transferPlayerInMarket = (playerOutId: string, playerInId: string): string | null => {
    const outPl = players.find(p => p.id === playerOutId);
    const inPl = players.find(p => p.id === playerInId);

    if (!outPl || !inPl) return "Invalid players selected for trade";

    // Verify playerOut is currently in squad and playerIn is NOT
    if (!squad.players.includes(playerOutId)) return "Selected outgoing player is not in your squad";
    if (squad.players.includes(playerInId)) return "Selected incoming player is already in your squad";

    // Positions must match
    if (outPl.position !== inPl.position) {
      return `Position mismatch! Cannot swap a ${outPl.position} with a ${inPl.position}. Transfers must match positions.`;
    }

    // Budget, country limit, and squad structure verification via PointsEngine.validateSquad
    const squadPlayers = players.filter(p => squad.players.includes(p.id));
    const nextSquadPlayers = squadPlayers.map(p => p.id === playerOutId ? inPl : p);
    const validationResult = PointsEngine.validateSquad(nextSquadPlayers);

    if (!validationResult.isValid) {
      return validationResult.errors[0];
    }

    // Adjust squad and points penalty using centralized PointsEngine
    const tradeResult = PointsEngine.calculateTransferDeductions(
      1,
      user.freeTransfersRemaining,
      user.wildcardActive
    );

    setUser(prev => ({
      ...prev,
      freeTransfersRemaining: tradeResult.remainingFreeTransfers,
      points: tradeResult.penaltyPoints > 0 ? Math.max(0, prev.points - tradeResult.penaltyPoints) : prev.points
    }));

    // Apply squad change
    setSquad(prev => {
      const nextPlayers = prev.players.map(id => id === playerOutId ? playerInId : id);
      const nextStartingXI = prev.startingXI.includes(playerOutId)
        ? prev.startingXI.map(id => id === playerOutId ? playerInId : id)
        : prev.startingXI;
      const nextBench = prev.bench.includes(playerOutId)
        ? prev.bench.map(id => id === playerOutId ? playerInId : id)
        : prev.bench;

      let nextCaptain = prev.captain;
      let nextViceCaptain = prev.viceCaptain;
      if (playerOutId === prev.captain) nextCaptain = playerInId;
      if (playerOutId === prev.viceCaptain) nextViceCaptain = playerInId;

      return {
        ...prev,
        players: nextPlayers,
        startingXI: nextStartingXI,
        bench: nextBench,
        captain: nextCaptain,
        viceCaptain: nextViceCaptain
      };
    });

    if (user.wildcardActive) {
      // If wildcard is active, we don't deduct transfers, keep it elegant
      return null;
    }

    return tradeResult.penaltyPoints > 0 
      ? `Transfer successful. -${tradeResult.penaltyPoints} points penalty applied (exceeded free limits)` 
      : "Transfer successful";
  };

  // League invite code implementation
  const joinPrivateLeague = (code: string): string | null => {
    const uppercaseCode = code.trim().toUpperCase();
    const matchIdx = privateLeagues.findIndex(l => l.code === uppercaseCode);
    if (matchIdx === -1) {
      return "League code not found. Please double-check and try again!";
    }

    // Check if already in this league
    const league = privateLeagues[matchIdx];
    const userJoined = league.members.some(m => m.managerName === user.name);
    if (userJoined) {
      return "You are already a member of this private league.";
    }

    const newMember: LeaderboardEntry = {
      rank: league.members.length + 1,
      teamName: user.teamName,
      managerName: user.name,
      points: user.points,
      country: user.country,
      flag: user.flag
    };

    const updatedMembers = [...league.members, newMember].sort((a, b) => b.points - a.points).map((m, idx) => ({
      ...m,
      rank: idx + 1
    }));

    setPrivateLeagues(prev => prev.map(l => l.id === league.id ? { ...l, members: updatedMembers } : l));
    return null;
  };

  const createPrivateLeague = (name: string): string => {
    // Generate a random code
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let code = "";
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }

    const newLeague: PrivateLeague = {
      id: `priv-${Date.now()}`,
      name: name.trim() || "Alpha League",
      code,
      creator: user.name,
      members: [
        {
          rank: 1,
          teamName: user.teamName,
          managerName: user.name,
          points: user.points,
          country: user.country,
          flag: user.flag
        }
      ]
    };

    setPrivateLeagues(prev => [...prev, newLeague]);
    return code;
  };

  // LIVE MATCH SIMULATOR TICK
  const triggerLiveStep = () => {
    setFixtures(prevFixtures => {
      const matchIdx = prevFixtures.findIndex(f => f.status === "LIVE");
      if (matchIdx === -1) return prevFixtures;

      const liveMatch = { ...prevFixtures[matchIdx] };
      let updatedMin = (liveMatch.minute || 65) + 5;
      if (updatedMin > 90) {
        liveMatch.status = "FINISHED";
        updatedMin = 90;
      }
      liveMatch.minute = updatedMin;

      // Randomly simulate actions
      const rand = Math.random();
      const updatedGoals = [...(liveMatch.goals || [])];
      const updatedCards = [...(liveMatch.cards || [])];
      let homeAdd = 0;
      let awayAdd = 0;

      // Real live updates mapping back to player assets inside context to dynamically credit points
      if (rand > 0.70 && updatedMin < 90) {
        // Goal scored! Pick matching player (Brazil: Vinicius, Alisson; Spain: Yamal, Rodri, Cubarsi, etc.)
        const scorers = [
          { player: "Vinícius Júnior", team: "home" as const, id: "fwd-5" },
          { player: "Rodri Hernández", team: "away" as const, id: "mid-7" },
          { player: "Lamine Yamal", team: "away" as const, id: "fwd-6" },
          { player: "Alisson Becker", team: "home" as const, id: "gk-3" } // rare!
        ];
        const selected = scorers[Math.floor(Math.random() * scorers.length)];
        updatedGoals.push({ player: selected.player, time: updatedMin, team: selected.team });
        if (selected.team === "home") homeAdd = 1; else awayAdd = 1;

        // Tally points to the player
        setPlayers(prevPlayers => prevPlayers.map(p => {
          if (p.id === selected.id) {
            // Apply points: Forward goals = +4, Midfielder goals = +5
            const addPoints = p.position === Position.FWD ? 4 : (p.position === Position.MID ? 5 : 10);
            return {
              ...p,
              goals: p.goals + 1,
              points: p.points + addPoints,
              bps: p.bps + 24
            };
          }
          return p;
        }));
      } else if (rand > 0.50 && updatedMin < 90) {
        // Card!
        const cardsList = [
          { player: "Pau Cubarsí", team: "away" as const, id: "def-9" },
          { player: "Rodri Hernández", team: "away" as const, id: "mid-7" },
          { player: "Marquinhos", team: "home" as const, id: "def-6" }
        ];
        const selected = cardsList[Math.floor(Math.random() * cardsList.length)];
        updatedCards.push({ player: selected.player, type: "yellow", time: updatedMin, team: selected.team });

        // Tally penalty point to player
        setPlayers(prevPlayers => prevPlayers.map(p => {
          if (p.id === selected.id) {
            return {
              ...p,
              yellowCards: p.yellowCards + 1,
              points: Math.max(0, p.points - 1),
              bps: Math.max(0, p.bps - 3)
            };
          }
          return p;
        }));
      }

      // Live bonus system calculations: top performers gain +3, +2, +1 points
      liveMatch.homeScore = (liveMatch.homeScore || 0) + homeAdd;
      liveMatch.awayScore = (liveMatch.awayScore || 0) + awayAdd;
      liveMatch.goals = updatedGoals;
      liveMatch.cards = updatedCards;

      const nextFixtures = [...prevFixtures];
      nextFixtures[matchIdx] = liveMatch;

      // If finished, calculate final user points from Starting XI performance + bench substitution if needed
      if (liveMatch.status === "FINISHED") {
        // Compute points of Starting XI
        let roundScore = 0;
        squad.startingXI.forEach(pid => {
          const pl = players.find(p => p.id === pid);
          if (pl) {
            let pts = pl.points;
            if (pid === squad.captain) {
              pts = pts * 2;
            }
            roundScore += pts;
          }
        });

        setUser(prevUser => {
          const nextPoints = prevUser.points + roundScore;
          return {
            ...prevUser,
            points: nextPoints,
            rank: Math.max(1, Math.floor(prevUser.rank * 0.95)) // Move up in ranks as rewards!
          };
        });

        // Update H2H scores
        setHeadToHeadSchedule(prevH2h => prevH2h.map(m => {
          if (m.round === "Matchday 1") {
            const oppScore = 20 + Math.floor(Math.random() * 35);
            return {
              ...m,
              userPoints: roundScore,
              opponentPoints: oppScore,
              result: roundScore > oppScore ? "WIN" : (roundScore === oppScore ? "DRAW" : "LOST")
            };
          }
          return m;
        }));
      }

      return nextFixtures;
    });
  };

  const resetLiveSimulation = () => {
    setFixtures(INITIAL_FIXTURES);
    setPlayers(INITIAL_PLAYERS);
  };

  const autoPickSquad = () => {
    // Collect all players sorted by points (descending) primarily, and then value-for-money
    const sortedGks = [...players].filter(p => p.position === Position.GK).sort((a, b) => b.points - a.points);
    const sortedDefs = [...players].filter(p => p.position === Position.DEF).sort((a, b) => b.points - a.points);
    const sortedMids = [...players].filter(p => p.position === Position.MID).sort((a, b) => b.points - a.points);
    const sortedFwds = [...players].filter(p => p.position === Position.FWD).sort((a, b) => b.points - a.points);

    const selected: Player[] = [];
    const teamCounts: Record<string, number> = {};

    const tryAdd = (p: Player, budgetCap: number): boolean => {
      if (selected.length >= 15) return false;
      if (p.price > budgetCap) return false;
      if ((teamCounts[p.team] || 0) >= 3) return false;

      selected.push(p);
      teamCounts[p.team] = (teamCounts[p.team] || 0) + 1;
      return true;
    };

    // GK picks (need 2)
    let gkCount = 0;
    for (const p of sortedGks) {
      if (gkCount === 0 && tryAdd(p, 6.0)) gkCount++;
      else if (gkCount === 1 && tryAdd(p, 4.5)) { gkCount++; break; }
    }
    for (const p of sortedGks) {
      if (gkCount < 2 && !selected.includes(p) && tryAdd(p, 10.0)) {
        gkCount++;
      }
    }

    // FWD picks (need 3)
    let fwdCount = 0;
    for (const p of sortedFwds) {
      if (fwdCount === 0 && tryAdd(p, 12.0)) fwdCount++;
      else if (fwdCount === 1 && tryAdd(p, 8.0)) fwdCount++;
      else if (fwdCount === 2 && tryAdd(p, 6.0)) { fwdCount++; break; }
    }
    for (const p of sortedFwds) {
      if (fwdCount < 3 && !selected.includes(p) && tryAdd(p, 15.0)) {
        fwdCount++;
      }
    }

    // MID picks (need 5)
    let midCount = 0;
    for (const p of sortedMids) {
      if (midCount === 0 && tryAdd(p, 10.5)) midCount++;
      else if (midCount === 1 && tryAdd(p, 8.5)) midCount++;
      else if (midCount >= 2 && midCount < 5 && tryAdd(p, 6.5)) {
        midCount++;
      }
    }
    for (const p of sortedMids) {
      if (midCount < 5 && !selected.includes(p) && tryAdd(p, 15.0)) {
        midCount++;
      }
    }

    // DEF picks (need 5)
    let defCount = 0;
    for (const p of sortedDefs) {
      if (defCount === 0 && tryAdd(p, 6.5)) defCount++;
      else if (defCount === 1 && tryAdd(p, 5.5)) defCount++;
      else if (defCount >= 2 && defCount < 5 && tryAdd(p, 4.8)) {
        defCount++;
      }
    }
    for (const p of sortedDefs) {
      if (defCount < 5 && !selected.includes(p) && tryAdd(p, 15.0)) {
        defCount++;
      }
    }

    const totalCost = selected.reduce((s, p) => s + p.price, 0);

    if (selected.length < 15 || totalCost > 100.0) {
      setSquad(DEFAULT_SQUAD);
      return;
    }

    const playersIds = selected.map(p => p.id);
    const startingXI = [
      selected.find(p => p.position === Position.GK)!.id,
      ...selected.filter(p => p.position === Position.DEF).slice(0, 4).map(p => p.id),
      ...selected.filter(p => p.position === Position.MID).slice(0, 4).map(p => p.id),
      ...selected.filter(p => p.position === Position.FWD).slice(0, 2).map(p => p.id),
    ];
    const bench = playersIds.filter(id => !startingXI.includes(id));

    const starPlayers = selected.filter(p => startingXI.includes(p.id)).sort((a, b) => b.points - a.points);
    const captain = starPlayers[0]?.id || startingXI[0];
    const viceCaptain = starPlayers[1]?.id || startingXI[1];

    setSquad({
      players: playersIds,
      startingXI,
      bench,
      captain,
      viceCaptain,
      formation: "4-4-2"
    });
  };

  const resetSquad = () => {
    setSquad(DEFAULT_SQUAD);
  };

  return (
    <FantasyContext.Provider value={{
      user,
      players,
      fixtures,
      squad,
      globalLeaderboard,
      countryLeaderboard,
      privateLeagues,
      headToHeadSchedule,
      achievements,
      currentRound,
      activeTab,
      setActiveTab,
      login,
      logout,
      register,
      upgradeToPro,
      cancelPro,
      toggleWildcard,
      changeFormation,
      setCaptain,
      setViceCaptain,
      swapPlayers,
      transferPlayerInMarket,
      joinPrivateLeague,
      createPrivateLeague,
      triggerLiveStep,
      resetLiveSimulation,
      autoPickSquad,
      resetSquad
    }}>
      {children}
    </FantasyContext.Provider>
  );
};

export const useFantasy = () => {
  const context = useContext(FantasyContext);
  if (!context) throw new Error("useFantasy must be wrapped inside a FantasyProvider");
  return context;
};
