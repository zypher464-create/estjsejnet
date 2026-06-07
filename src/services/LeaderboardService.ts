/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Interface detailing a member's leaderboard attributes, decoded from Redis Sorted Set values.
 */
export interface LeaderboardMember {
  rank: number;
  id: string; // Member key/identifier
  points: number;
  timestamp: number;
  // Metadata for rendering
  teamName: string;
  managerName: string;
  country: string;
  flag: string;
}

/**
 * LeaderboardService simulates a high-fidelity Redis Sorted Set server in-memory,
 * featuring standard redis-like command verbs and realistic float scores to implement
 * perfect millisecond-precision tiebreaker ranking.
 *
 * TIE-BREAKER MATHEMATICAL DESIGN:
 * Score = Points + Ratio of chronological closeness
 * Formula: Score = Points + max(0, 1 - (Timestamp / 10^13))
 * Since a lower timestamp means a player achieved their score earlier,
 * the fractional part will be higher for earlier scorers, sorting them above others.
 */
export class LeaderboardService {
  // In-memory Redis database simulation
  // Every key maps to a Map of member keys => RedisScores
  private static redisDB: Map<string, Map<string, number>> = new Map();
  
  // Cache to store member registry metadata (teamName, managerName, flag, country)
  private static metadataRegistry: Map<string, {
    teamName: string;
    managerName: string;
    country: string;
    flag: string;
  }> = new Map();

  // Baseline divisor for timestamp processing (approx. year 2280 is 10^13 ms)
  private static readonly TIMESTAMP_DIVISOR = 10000000000000;

  /**
   * Encodes core points and a timestamp into a single 64-bit float Redis Score.
   * Earlier timestamps result in a marginally higher score for identical points.
   */
  public static encodeScore(points: number, timestamp: number): number {
    const rawTimestampFraction = timestamp / LeaderboardService.TIMESTAMP_DIVISOR;
    // Cap the fraction to guarantee it fits safely within [0, 0.9999999]
    const clampedFraction = Math.max(0, Math.min(0.9999999, rawTimestampFraction));
    // Score is points + inverse of chronological offset
    return points + (1 - clampedFraction);
  }

  /**
   * Decodes a 64-bit float Redis Score back into its original points and timestamp values.
   */
  public static decodeScore(score: number): { points: number; timestamp: number } {
    const points = Math.floor(score);
    const fraction = score - points;
    const clampedFraction = Math.max(0, Math.min(0.9999999, 1 - fraction));
    const timestamp = Math.round(clampedFraction * LeaderboardService.TIMESTAMP_DIVISOR);
    return { points, timestamp };
  }

  /**
   * Register or update player/manager information.
   */
  public static registerMetadata(
    memberId: string,
    metadata: { teamName: string; managerName: string; country: string; flag: string }
  ): void {
    this.metadataRegistry.set(memberId, metadata);
  }

  /**
   * Retrieves player metadata. Useful for rendering full leaderboard screens.
   */
  public static getMetadata(memberId: string) {
    return this.metadataRegistry.get(memberId) || {
      teamName: "Unknown Team",
      managerName: "Player " + memberId.substring(0, 5),
      country: "Global",
      flag: "🌐"
    };
  }

  /**
   * Updates/increments a member's points in the sorted set and assigns the new timestamp.
   * Leverages the simulated Redis ZINCRBY command with stable timestamp encoding.
   */
  public static async updateScore(
    key: string,
    memberId: string,
    pointsIncrement: number,
    timestamp: number = Date.now()
  ): Promise<number> {
    return this.zIncrBy(key, memberId, pointsIncrement, timestamp);
  }

  /**
   * Retrieves the top players with complete LeaderboardMember telemetry, ranks, and metadata.
   */
  public static async getTopPlayers(
    key: string,
    start: number = 0,
    stop: number = 50
  ): Promise<LeaderboardMember[]> {
    return this.getLeaderboard(key, start, stop);
  }

  /**
   * Redis ZADD command: Adds or updates a member in the sorted set with a score.
   */
  public static async zAdd(
    key: string,
    memberId: string,
    points: number,
    timestamp: number = Date.now()
  ): Promise<void> {
    if (!this.redisDB.has(key)) {
      this.redisDB.set(key, new Map());
    }
    const set = this.redisDB.get(key)!;
    const score = this.encodeScore(points, timestamp);
    set.set(memberId, score);
  }

  /**
   * Redis ZINCRBY command: Increments the score of a member in the sorted set.
   */
  public static async zIncrBy(
    key: string,
    memberId: string,
    pointsIncrement: number,
    timestamp: number = Date.now()
  ): Promise<number> {
    if (!this.redisDB.has(key)) {
      this.redisDB.set(key, new Map());
    }
    const set = this.redisDB.get(key)!;
    
    let currentPoints = 0;
    const existingScore = set.get(memberId);
    
    if (existingScore !== undefined) {
      currentPoints = this.decodeScore(existingScore).points;
    }

    const nextPoints = currentPoints + pointsIncrement;
    const nextScore = this.encodeScore(nextPoints, timestamp);
    set.set(memberId, nextScore);
    
    return nextPoints;
  }

  /**
   * Redis ZSCORE command: Returns the score of a member.
   */
  public static async zScore(key: string, memberId: string): Promise<number | null> {
    const set = this.redisDB.get(key);
    if (!set) return null;
    const score = set.get(memberId);
    return score !== undefined ? score : null;
  }

  /**
   * Redis ZCARD command: Returns the sorted set cardinality (number of members).
   */
  public static async zCard(key: string): Promise<number> {
    const set = this.redisDB.get(key);
    return set ? set.size : 0;
  }

  /**
   * Redis ZREM command: Removes members from a sorted set.
   */
  public static async zRem(key: string, memberId: string): Promise<boolean> {
    const set = this.redisDB.get(key);
    if (!set) return false;
    return set.delete(memberId);
  }

  /**
   * Redis ZREVRANGE command: Returns a range of members ordered by score high to low (0-indexed).
   */
  public static async zRevRange(
    key: string,
    start: number,
    stop: number
  ): Promise<string[]> {
    const set = this.redisDB.get(key);
    if (!set) return [];

    // Sort entries descending
    const sortedEntries = Array.from(set.entries())
      .sort((a, b) => b[1] - a[1]);

    const end = stop < 0 ? sortedEntries.length + stop + 1 : stop + 1;
    return sortedEntries
      .slice(start, end)
      .map(entry => entry[0]);
  }

  /**
   * Redis ZREVRANGEBYSCORE equivalent returning complete data objects with stable tie-break ranks.
   */
  public static async getLeaderboard(
    key: string,
    start: number = 0,
    stop: number = 50
  ): Promise<LeaderboardMember[]> {
    const set = this.redisDB.get(key);
    if (!set) return [];

    // Sort descending
    const sortedEntries = Array.from(set.entries())
      .sort((a, b) => b[1] - a[1]);

    const end = stop < 0 ? sortedEntries.length + stop + 1 : stop + 1;
    const slice = sortedEntries.slice(start, end);

    return slice.map((entry, index) => {
      const [memberId, score] = entry;
      const { points, timestamp } = this.decodeScore(score);
      const metadata = this.getMetadata(memberId);

      return {
        rank: start + index + 1,
        id: memberId,
        points,
        timestamp,
        ...metadata
      };
    });
  }

  /**
   * Redis ZREVRANK command: Returns the 0-indexed rank of a member ordered descending.
   */
  public static async zRevRank(key: string, memberId: string): Promise<number | null> {
    const set = this.redisDB.get(key);
    if (!set || !set.has(memberId)) return null;

    const sortedEntries = Array.from(set.entries())
      .sort((a, b) => b[1] - a[1]);

    const index = sortedEntries.findIndex(entry => entry[0] === memberId);
    return index !== -1 ? index : null;
  }

  /**
   * Seed original global leaderboard into memory using simulated Redis keys.
   */
  public static seedLeaderboard(
    seededEntries: { teamName: string; managerName: string; points: number; country: string; flag: string }[]
  ): void {
    const key = "leaderboard:global";
    
    // Seed at a baseline timestamp (slightly spaced out to demonstrate tie breaking results)
    const baseTime = 1767225600000; // Jan 1 2026 GMT
    
    seededEntries.forEach((entry, idx) => {
      const memberId = `mgr-${idx + 1}`;
      
      // Register credentials
      this.registerMetadata(memberId, {
        teamName: entry.teamName,
        managerName: entry.managerName,
        country: entry.country,
        flag: entry.flag
      });

      // ZADD into the global set
      // Spacing out timestamp: lower index gets the earliest timestamp
      const itemTimestamp = baseTime + (idx * 60000); // 1 minute intervals
      this.zAdd(key, memberId, entry.points, itemTimestamp);
    });
  }
}
