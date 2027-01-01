// Where passing the last placement probe puts a player, before and from TOP_PLACEMENT_FROM.
import { expect, test } from "bun:test";
import {
  type Attempt,
  deriveLadder,
  PLACEMENT_TIERS,
  TOP_PLACEMENT_FROM,
} from "../src/shared/ladder";

/** Every DSA probe in turn from `from`, all passed but the last, which scores `last` of 1. */
function placed(from: number, last: number) {
  const tiers = PLACEMENT_TIERS.dsa;
  const attempts = tiers.flatMap((tier, i): Attempt[] => {
    const game = { kind: "placement", gameId: `g${i}`, track: "dsa", tier } as const;
    const at = from + i * 60 * 60_000;
    const part = {
      category: "trace",
      subconceptId: "dsa.arrays.hash-tracking",
      section: "drills",
      itemId: "first-repeat",
      weight: 1,
    } as const;
    const got = i === tiers.length - 1 ? last : 1;
    return [
      { ...game, id: `g${i}`, at, phase: "start", durationMs: 30 * 60_000, parts: [part] },
      { ...game, id: `g${i}:end`, at: at + 60_000, phase: "end", results: [{ got, of: 1 }] },
    ] as Attempt[];
  });
  return deriveLadder(attempts).state.ranks.dsa;
}

test("the last probe, passed, places at Master 3", () => {
  expect(placed(TOP_PLACEMENT_FROM, 1)).toEqual({ tier: "master", subtier: 3, rr: 0 });
});

test("the last probe, failed, places at Master 1", () => {
  expect(placed(TOP_PLACEMENT_FROM, 0)).toEqual({ tier: "master", subtier: 1, rr: 0 });
});

test("a log from before the rule folds as it did", () => {
  const before = TOP_PLACEMENT_FROM - 24 * 60 * 60_000;
  expect(placed(before, 1)).toEqual({ tier: "master", subtier: 1, rr: 0 });
});
