/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Position, Player } from "../types";

/**
 * Detailed statistical performance of a player inside a specific match.
 * These metrics are used by the PointsEngine to compute points and BPS.
 */
export interface PlayerMatchStats {
  minutesPlayed: number;
  goalsScored: number;
  assists: number;
  cleanSheet: boolean;
  saves?: number; // GK only
  goalsConceded: number; // GK & DEF
  yellowCards: number;
  redCards: number;
  penaltiesSaved?: number; // GK only
  penaltiesMissed?: number; // Outfield/GK
  ownGoals?: number;
  tackles?: number;
  keyPasses?: number; // Chances created
  interceptions?: number;
  clearances?: number;
  recoveries?: number;
  dribblesCompleted?: number;
  foulsCommitted?: number;
  foulsWon?: number;
  passCompletionRate?: number; // 0 to 100 percentage
  passesAttempted?: number;
  bigChancesCreated?: number;
  bigChancesMissed?: number;
  errorsLeadingToGoal?: number;
  concededPenalty?: boolean;
}

/**
 * Object structured to return transfer trade point penalization totals.
 */
export interface TransferPenaltyCalculation {
  penaltyPoints: number;
  freeTransfersUsed: number;
  paidTransfersUsed: number;
  remainingFreeTransfers: number;
}

/**
 * Match Player BPS info used to rank and distribute Matchday bonus points (+3, +2, +1).
 */
export interface PlayerBPSInfo {
  playerId: string;
  name: string;
  bps: number;
}

/**
 * PointsEngine handles calculations for individual players' fantasy scores,
 * raw match BPS increments, matchday top performer awards, and squad trade penalizations.
 */
export class PointsEngine {
  
  /**
   * Calculates the Bonus Point System (BPS) score based on player statistics and position.
   * Based on premier fantasy league regulations, player contributions are weighted.
   */
  public static calculateBPS(stats: PlayerMatchStats, position: Position): number {
    let bps = 0;

    // 1. Minutes Played BPS
    if (stats.minutesPlayed > 0) {
      if (stats.minutesPlayed >= 60) {
        bps += 6;
      } else {
        bps += 3;
      }
    }

    // 2. Goals Scored BPS
    if (stats.goalsScored > 0) {
      if (position === Position.GK || position === Position.DEF) {
        bps += stats.goalsScored * 12;
      } else if (position === Position.MID) {
        bps += stats.goalsScored * 18;
      } else if (position === Position.FWD) {
        bps += stats.goalsScored * 24;
      }
    }

    // 3. Assists BPS
    if (stats.assists > 0) {
      bps += stats.assists * 9;
    }

    // 4. Clean Sheet bonus BPS (GK & DEF only, req. 60+ minutes played)
    if (stats.cleanSheet && stats.minutesPlayed >= 60) {
      if (position === Position.GK || position === Position.DEF) {
        bps += 12;
      }
    }

    // 5. Goalkeeper Saves BPS (+2 per save)
    if (position === Position.GK && stats.saves && stats.saves > 0) {
      bps += stats.saves * 2;
    }

    // 6. Penalty Saves (+15 BPS for GK)
    if (position === Position.GK && stats.penaltiesSaved && stats.penaltiesSaved > 0) {
      bps += stats.penaltiesSaved * 15;
    }

    // 7. Tactical Actions (Tackles, Interceptions, Clearances, Recoveries, Key Passes)
    if (stats.tackles && stats.tackles > 0) {
      bps += stats.tackles * 2;
    }

    if (stats.interceptions && stats.interceptions > 0) {
      bps += stats.interceptions * 1;
    }

    if (stats.clearances && stats.clearances > 0) {
      // 1 BPS per 2 clearances
      bps += Math.floor(stats.clearances / 2);
    }

    if (stats.recoveries && stats.recoveries > 0) {
      // 1 BPS per 3 recoveries
      bps += Math.floor(stats.recoveries / 3);
    }

    if (stats.keyPasses && stats.keyPasses > 0) {
      bps += stats.keyPasses * 1;
    }

    if (stats.bigChancesCreated && stats.bigChancesCreated > 0) {
      bps += stats.bigChancesCreated * 3;
    }

    if (stats.dribblesCompleted && stats.dribblesCompleted > 0) {
      bps += stats.dribblesCompleted * 1;
    }

    if (stats.foulsWon && stats.foulsWon > 0) {
      bps += stats.foulsWon * 1;
    }

    // 8. Passing Accuracy BPS (if player attempted more than 30 passes)
    if (stats.passesAttempted && stats.passesAttempted > 30 && stats.passCompletionRate) {
      if (stats.passCompletionRate >= 90) {
        bps += 3;
      } else if (stats.passCompletionRate >= 80) {
        bps += 2;
      } else if (stats.passCompletionRate >= 70) {
        bps += 1;
      }
    }

    // --- NEGATIVE FACTORS ---

    // 9. Fouls Committed (-1 BPS)
    if (stats.foulsCommitted && stats.foulsCommitted > 0) {
      bps -= stats.foulsCommitted * 1;
    }

    // 10. Yellow and Red Cards
    if (stats.yellowCards > 0) {
      bps -= stats.yellowCards * 3;
    }

    if (stats.redCards > 0) {
      bps -= stats.redCards * 9;
    }

    // 11. Penalty Conceded (-3 BPS)
    if (stats.concededPenalty) {
      bps -= 3;
    }

    // 12. Penalty Missed (-6 BPS)
    if (stats.penaltiesMissed && stats.penaltiesMissed > 0) {
      bps -= stats.penaltiesMissed * 6;
    }

    // 13. Own Goals (-6 BPS)
    if (stats.ownGoals && stats.ownGoals > 0) {
      bps -= stats.ownGoals * 6;
    }

    // 14. Goals Conceded (GK / DEF only: -3 BPS for every 2 goals conceded)
    if ((position === Position.GK || position === Position.DEF) && stats.goalsConceded >= 2) {
      bps -= Math.floor(stats.goalsConceded / 2) * 3;
    }

    // 15. Big Chances Missed (-3 BPS)
    if (stats.bigChancesMissed && stats.bigChancesMissed > 0) {
      bps -= stats.bigChancesMissed * 3;
    }

    // 16. Errors leading to goal (-3 BPS)
    if (stats.errorsLeadingToGoal && stats.errorsLeadingToGoal > 0) {
      bps -= stats.errorsLeadingToGoal * 3;
    }

    return bps;
  }

  /**
   * Calculates the standard core fantasy points of a player for a matchday (excluding final top-match BPS bonuses).
   */
  public static calculateCorePoints(stats: PlayerMatchStats, position: Position): number {
    let points = 0;

    // 1. Playing time points
    if (stats.minutesPlayed > 0) {
      if (stats.minutesPlayed >= 60) {
        points += 2;
      } else {
        points += 1;
      }
    } else {
      return 0; // If they did not play, they have 0 points, no defensive deductions apply
    }

    // 2. Goals scored points
    if (stats.goalsScored > 0) {
      if (position === Position.GK || position === Position.DEF) {
        points += stats.goalsScored * 6;
      } else if (position === Position.MID) {
        points += stats.goalsScored * 5;
      } else if (position === Position.FWD) {
        points += stats.goalsScored * 4;
      }
    }

    // 3. Assists points
    if (stats.assists > 0) {
      points += stats.assists * 3;
    }

    // 4. Clean sheet points (Must play at least 60 minutes)
    if (stats.cleanSheet && stats.minutesPlayed >= 60) {
      if (position === Position.GK || position === Position.DEF) {
        points += 4;
      } else if (position === Position.MID) {
        points += 1;
      }
    }

    // 5. Goalkeeper saves Points (+1 pt per 3 saves)
    if (position === Position.GK && stats.saves && stats.saves >= 3) {
      points += Math.floor(stats.saves / 3);
    }

    // 6. Penalty Save (Goalkeeper only)
    if (position === Position.GK && stats.penaltiesSaved && stats.penaltiesSaved > 0) {
      points += stats.penaltiesSaved * 5;
    }

    // 7. Penalty Missed (-2 points)
    if (stats.penaltiesMissed && stats.penaltiesMissed > 0) {
      points -= stats.penaltiesMissed * 2;
    }

    // 8. Goals Conceded deduction (GK & DEF only: -1 pt for every 2 goals conceded)
    if ((position === Position.GK || position === Position.DEF) && stats.goalsConceded >= 2) {
      points -= Math.floor(stats.goalsConceded / 2);
    }

    // 9. Discipline cards deductions
    if (stats.yellowCards > 0) {
      points -= stats.yellowCards * 1;
    }

    if (stats.redCards > 0) {
      points -= stats.redCards * 3;
    }

    // 10. Own goals Deduction (-2 pts per own goal)
    if (stats.ownGoals && stats.ownGoals > 0) {
      points -= stats.ownGoals * 2;
    }

    return points;
  }

  /**
   * Distributes additional BPS matchday bonus points (+3, +2, +1) to the top performers inside a match according to tiebreaking rules.
   * @param players match players' compiled BPS list
   * @returns Record mapping PlayerId to their awarded Bonus Points
   */
  public static calculateMatchBonusPoints(players: PlayerBPSInfo[]): Record<string, number> {
    if (players.length === 0) {
      return {};
    }

    // Sort players in descending order of BPS, then alphabetically by name to stabilize ranks
    const sorted = [...players].sort((a, b) => b.bps - a.bps);

    const bonusAllocation: Record<string, number> = {};

    // Group players by BPS score in descending order to handle ties beautifully
    const groups: { bps: number; players: PlayerBPSInfo[] }[] = [];
    
    sorted.forEach(p => {
      const activeGroup = groups.find(g => g.bps === p.bps);
      if (activeGroup) {
        activeGroup.players.push(p);
      } else {
        groups.push({ bps: p.bps, players: [p] });
      }
    });

    // Award bonus points: top score gets 3, second gets 2, third gets 1
    // Ties can alter the allocation logic:
    let pointsAwardedCount = 0;
    let nextAvailableBonus = 3;

    for (const group of groups) {
      if (pointsAwardedCount >= 3) break;
      
      const groupSize = group.players.length;
      let bonusToGive = 0;

      if (nextAvailableBonus === 3) {
        if (groupSize >= 3) {
          // If 3 or more tie for 1st, they all get 3 bonus points, and 2nd/3rd are skipped
          bonusToGive = 3;
        } else if (groupSize === 2) {
          // If 2 tie for 1st, they both get 3 bonus points, and 2nd is skipped. Next group gets 1 bonus point
          bonusToGive = 3;
        } else {
          bonusToGive = 3;
        }
      } else if (nextAvailableBonus === 2) {
        if (groupSize >= 2) {
          // If 2 or more tie for 2nd, they all get 2, and 3rd is skipped
          bonusToGive = 2;
        } else {
          bonusToGive = 2;
        }
      } else if (nextAvailableBonus === 1) {
        // Anyone in this tie gets 1
        bonusToGive = 1;
      }

      // Assign the points
      group.players.forEach(p => {
        bonusAllocation[p.playerId] = bonusToGive;
      });

      pointsAwardedCount += groupSize;
      
      // Compute the next available tier
      if (nextAvailableBonus === 3) {
        if (groupSize >= 3) {
          nextAvailableBonus = 0; // Completed
        } else if (groupSize === 2) {
          nextAvailableBonus = 1; // Skip 2
        } else {
          nextAvailableBonus = 2; // Ordinary sequence
        }
      } else if (nextAvailableBonus === 2) {
        if (groupSize >= 2) {
          nextAvailableBonus = 0; // Completed
        } else {
          nextAvailableBonus = 1; // Ordinary sequence
        }
      } else {
        nextAvailableBonus = 0; // Completed
      }
    }

    return bonusAllocation;
  }

  /**
   * Applies FPL standard point deductions for exceeding of free trade transfer counts.
   * If Wildcard is currently active, no points penalty is levied, and free limits are preserved.
   */
  public static calculateTransferDeductions(
    transfersCount: number,
    freeTransfersAvailable: number,
    isWildcardActive: boolean,
    costPerTransfer: number = 4
  ): TransferPenaltyCalculation {
    if (isWildcardActive) {
      return {
        penaltyPoints: 0,
        freeTransfersUsed: 0,
        paidTransfersUsed: 0,
        remainingFreeTransfers: freeTransfersAvailable,
      };
    }

    if (transfersCount <= freeTransfersAvailable) {
      return {
        penaltyPoints: 0,
        freeTransfersUsed: transfersCount,
        paidTransfersUsed: 0,
        remainingFreeTransfers: freeTransfersAvailable - transfersCount,
      };
    } else {
      const paidCount = transfersCount - freeTransfersAvailable;
      return {
        penaltyPoints: paidCount * costPerTransfer,
        freeTransfersUsed: freeTransfersAvailable,
        paidTransfersUsed: paidCount,
        remainingFreeTransfers: 0,
      };
    }
  }

  /**
   * Validates a squad against standard tournament rules:
   * 1. Maximum of 3 players from the same national team (country).
   * 2. Total squad cost within the maximum allowed budget (default is £100.0m).
   * 3. Total exact composition requirements if the squad is complete:
   *    - Total players: 15
   *    - Goalkeepers: 2
   *    - Defenders: 5
   *    - Midfielders: 5
   *    - Forwards: 3
   */
  public static validateSquad(
    players: Player[],
    maxBudget: number = 100.0,
    maxPlayersPerTeam: number = 3
  ): {
    isValid: boolean;
    errors: string[];
    totalValue: number;
    teamCounts: Record<string, number>;
    positionCounts: Record<Position, number>;
  } {
    const errors: string[] = [];
    let totalValue = 0;
    const teamCounts: Record<string, number> = {};
    const positionCounts: Record<Position, number> = {
      [Position.GK]: 0,
      [Position.DEF]: 0,
      [Position.MID]: 0,
      [Position.FWD]: 0,
    };

    players.forEach(player => {
      // Aggregate value/price
      totalValue += player.price;

      // Count by national team (country/team)
      const teamName = player.team;
      teamCounts[teamName] = (teamCounts[teamName] || 0) + 1;

      // Count by position
      if (player.position in positionCounts) {
        positionCounts[player.position]++;
      }
    });

    // Check budget limit (round to 1 decimal place to handle floating point issues safely)
    const roundedValue = Math.round(totalValue * 10) / 10;
    if (roundedValue > maxBudget) {
      errors.push(`Total squad value £${roundedValue.toFixed(1)}m exceeds budget limit of £${maxBudget.toFixed(1)}m.`);
    }

    // Check national team (country) limit
    Object.entries(teamCounts).forEach(([team, count]) => {
      if (count > maxPlayersPerTeam) {
        errors.push(`Country limit reached! You already have ${count} players from ${team} (maximum allowed is ${maxPlayersPerTeam}).`);
      }
    });

    // Option to check position limits if the squad is complete (15 players)
    if (players.length === 15) {
      if (positionCounts[Position.GK] !== 2) {
        errors.push(`A complete squad must have exactly 2 Goalkeepers (currently have ${positionCounts[Position.GK]}).`);
      }
      if (positionCounts[Position.DEF] !== 5) {
        errors.push(`A complete squad must have exactly 5 Defenders (currently have ${positionCounts[Position.DEF]}).`);
      }
      if (positionCounts[Position.MID] !== 5) {
        errors.push(`A complete squad must have exactly 5 Midfielders (currently have ${positionCounts[Position.MID]}).`);
      }
      if (positionCounts[Position.FWD] !== 3) {
        errors.push(`A complete squad must have exactly 3 Forwards (currently have ${positionCounts[Position.FWD]}).`);
      }
    } else if (players.length > 15) {
      errors.push(`Squad cannot exceed 15 players (currently have ${players.length}).`);
    }

    return {
      isValid: errors.length === 0,
      errors,
      totalValue: roundedValue,
      teamCounts,
      positionCounts,
    };
  }
}
