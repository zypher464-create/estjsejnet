/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Service to provide stable, stunning athletic headshot profiles for fantasy football players.
 * Every playerId or name deterministically resolves to a high-quality human athlete portrait.
 */
export class PlayerImageService {
  private static readonly ATHELETE_HEADSHOTS = [
    // Sportsmen portraits from Unsplash
    "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80", // Athlete F1
    "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80", // Athlete M1
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80", // Athlete M2
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80", // Athlete M3
    "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80", // Athlete M4
    "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150&auto=format&fit=crop&q=80", // Athlete M5
    "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80", // Athlete M6
    "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80", // Athlete M7
    "https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?w=150&auto=format&fit=crop&q=80", // Athlete M8
    "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80", // Athlete M9
    "https://images.unsplash.com/photo-1531427186611-ecfd6d936c79?w=150&auto=format&fit=crop&q=80", // Athlete M10
    "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=150&auto=format&fit=crop&q=80", // Athlete F2
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80", // Athlete F3
    "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80", // Athlete F4
    "https://images.unsplash.com/photo-1488161628813-04466f872be2?w=150&auto=format&fit=crop&q=80", // Athlete M11
    "https://images.unsplash.com/photo-1504257486386-b4a895e01b1b?w=150&auto=format&fit=crop&q=80", // Athlete M12
    "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80", // Athlete F5
    "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80"  // Athlete F6
  ];

  /**
   * Deterministically returns a stunning athlete photo URL for any given playerId.
   */
  public static getPlayerImage(playerId: string): string {
    if (!playerId) return this.ATHELETE_HEADSHOTS[0];
    
    let hash = 0;
    for (let i = 0; i < playerId.length; i++) {
      hash = playerId.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    const index = Math.abs(hash) % this.ATHELETE_HEADSHOTS.length;
    return this.ATHELETE_HEADSHOTS[index];
  }
}
