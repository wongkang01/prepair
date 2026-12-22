// Labels for ranks, shared by the screens. The rank rules are in src/shared/ladder.ts.
import type { Rank, Tier, Track, TrackRank } from "../../shared/view-models";

export { compareRanks } from "../../shared/ladder";

export function tierLabel(tier: Tier): string {
  return tier.charAt(0).toUpperCase() + tier.slice(1);
}

export function rankLabel(rank: Rank): string {
  return `${tierLabel(rank.tier)} ${rank.subtier}`;
}

export function trackLabel(track: Track): string {
  return track === "dsa" ? "DSA" : "System design";
}

/** What the next 100 RR leads to: the next subtier, or the promotion game. */
export function nextGoal(rank: TrackRank): string {
  return rank.subtier === 3
    ? "the promotion game"
    : rankLabel({ tier: rank.tier, subtier: rank.subtier === 1 ? 2 : 3 });
}

/** The color class of a game part's score, 0 to 100, or null when it was not marked. */
export function creditTone(percent: number | null): "muted" | "plus" | "warn" | "minus" {
  if (percent === null) return "muted";
  return percent > 80 ? "plus" : percent >= 40 ? "warn" : "minus";
}
