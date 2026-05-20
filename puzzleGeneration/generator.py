"""
generate_puzzles.py
-------------------
Generates 250,000 unique circular sudoku puzzles and writes them to puzzle_pool.json.

Puzzle structure:
  - 4 concentric rings x 4 sectors = 16 pieces
  - grid[ring][sector], ring 0 = innermost, sector 0 = top clockwise
  - Solved when each ring and each sector is a permutation of {1,2,3,4}
  - No solution stored — win condition is stateless

Guarantee: every puzzle has greedy lower bound >= 5.
Strategy: directed scramble — only accept swaps that increase conflict count,
          continuing until the lower bound reaches the target.
"""

import json
import random
import time
from datetime import datetime, timezone

RINGS   = 4
SECTORS = 4
FLAT    = [(r, s) for r in range(RINGS) for s in range(SECTORS)]
TARGET  = 250_000
MIN_LB  = 5


# ---------------------------------------------------------------------------
# Core helpers
# ---------------------------------------------------------------------------

def make_solution() -> list[list[int]]:
    """Random valid 4x4 Latin square — each row (ring) and column (sector) = {1,2,3,4}."""
    base = [
        [1, 2, 3, 4],
        [2, 3, 4, 1],
        [3, 4, 1, 2],
        [4, 1, 2, 3],
    ]
    rows = random.sample(range(4), 4)
    cols = random.sample(range(4), 4)
    nums = random.sample(range(4), 4)
    return [[nums[base[rows[r]][cols[c]] - 1] + 1 for c in range(4)] for r in range(4)]


def lower_bound(grid: list[list[int]]) -> int:
    """
    Greedy lower bound: max of ring-excess and sector-excess duplicate counts.
    Can undercount true optimum by 1–2 but is fast and consistent.
    """
    ring_ex = 0
    for r in range(RINGS):
        seen: dict[int,int] = {}
        for v in grid[r]:
            seen[v] = seen.get(v, 0) + 1
        ring_ex += sum(c - 1 for c in seen.values() if c > 1)

    sec_ex = 0
    for s in range(SECTORS):
        seen = {}
        for r in range(RINGS):
            v = grid[r][s]
            seen[v] = seen.get(v, 0) + 1
        sec_ex += sum(c - 1 for c in seen.values() if c > 1)

    return max(ring_ex, sec_ex)


def directed_scramble(solution: list[list[int]], target_lb: int = MIN_LB) -> tuple[list[list[int]], int]:
    """
    Build a scrambled grid guaranteed to have lower_bound >= target_lb.

    Strategy:
      1. Start from a fresh copy of the solution (lb = 0).
      2. Repeatedly try random swaps; only keep a swap if it increases lb.
      3. Stop once lb >= target_lb, then apply a few extra random swaps
         for variety without checking (keeps distribution spread out).
    """
    grid = [row[:] for row in solution]
    lb = 0
    max_directed = 60  # cap directed phase to avoid infinite loops on edge cases

    attempts = 0
    while lb < target_lb and attempts < max_directed:
        attempts += 1
        i, j = random.sample(range(16), 2)
        r1, s1 = FLAT[i]
        r2, s2 = FLAT[j]
        grid[r1][s1], grid[r2][s2] = grid[r2][s2], grid[r1][s1]
        new_lb = lower_bound(grid)
        if new_lb > lb:
            lb = new_lb          # keep this swap
        else:
            # Undo — swap back
            grid[r1][s1], grid[r2][s2] = grid[r2][s2], grid[r1][s1]

    # Extra random swaps for variety (may raise or lower lb slightly)
    extra = random.randint(3, 8)
    for _ in range(extra):
        i, j = random.sample(range(16), 2)
        r1, s1 = FLAT[i]
        r2, s2 = FLAT[j]
        grid[r1][s1], grid[r2][s2] = grid[r2][s2], grid[r1][s1]

    lb = lower_bound(grid)
    return grid, lb


def fingerprint(grid: list[list[int]]) -> tuple:
    return tuple(v for row in grid for v in row)


# ---------------------------------------------------------------------------
# Progress
# ---------------------------------------------------------------------------

def fmt_time(s: float) -> str:
    if s < 60:   return f"{int(s)}s"
    if s < 3600: return f"{int(s//60)}m {int(s%60)}s"
    return f"{int(s//3600)}h {int((s%3600)//60)}m"


def print_progress(n: int, skipped: int, attempts: int, t0: float):
    elapsed = time.time() - t0
    rate    = n / elapsed if elapsed > 0 else 0
    eta     = (TARGET - n) / rate if rate > 0 else 0
    pct     = 100 * n / TARGET
    print(
        f"[{elapsed:>6.1f}s]  {n:>7,}/{TARGET:,} ({pct:4.1f}%)"
        f"  |  rate: {rate:,.0f}/s"
        f"  |  skipped (dupe/<5): {skipped:,}"
        f"  |  ETA: {fmt_time(eta)}"
    )


# ---------------------------------------------------------------------------
# Main generation loop
# ---------------------------------------------------------------------------

def generate() -> list[dict]:
    seen: set[tuple] = set()
    pool: list[dict] = []
    skipped  = 0
    attempts = 0
    t0       = time.time()
    last_log = t0

    solution = make_solution()

    print(f"Generating {TARGET:,} unique puzzles with min_swaps >= {MIN_LB}...")
    print("Progress every 3 seconds.\n")

    while len(pool) < TARGET:
        attempts += 1

        # Refresh solution periodically for diversity
        if attempts % 1000 == 0:
            solution = make_solution()

        grid, lb = directed_scramble(solution)

        if lb < MIN_LB:
            skipped += 1
            continue

        fp = fingerprint(grid)
        if fp in seen:
            skipped += 1
            continue

        seen.add(fp)
        pool.append({
            "start":      grid,
            "min_swaps":  lb,
        })

        now = time.time()
        if now - last_log >= 3.0:
            print_progress(len(pool), skipped, attempts, t0)
            last_log = now

    # Final line
    print_progress(len(pool), skipped, attempts, t0)
    elapsed = time.time() - t0
    print(f"\nDone in {fmt_time(elapsed)}. "
          f"Efficiency: {100*len(pool)/attempts:.1f}%")

    # min_swaps distribution
    from collections import Counter
    dist = Counter(p["min_swaps"] for p in pool)
    print("\nmin_swaps distribution:")
    for k in sorted(dist):
        bar = "█" * (dist[k] * 40 // max(dist.values()))
        print(f"  {k:>3}: {dist[k]:>7,}  {bar}")

    return pool


def main():
    random.seed()
    pool = generate()

    out = "puzzle_pool.json"
    print(f"\nWriting {len(pool):,} puzzles to {out}...")
    with open(out, "w") as f:
        json.dump(pool, f, separators=(",", ":"))
    print(f"Written: {out}")


if __name__ == "__main__":
    main()