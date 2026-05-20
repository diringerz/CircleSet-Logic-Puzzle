"""
schedule_puzzles.py
--------------------
Reads puzzle_pool.json, trims to the 100,000 most difficult puzzles,
and assigns one per consecutive day starting May 1, 2026 (covering ~274 years).

Every puzzle is used exactly once. No splitting or bucketing.

Approach:
  1. Sort all puzzles by min_swaps ascending.
  2. Walk the calendar and collect weekday slots and weekend slots in order.
  3. Assign the easier puzzles (front of sorted list) to weekday slots
     and harder puzzles (back of sorted list) to weekend slots,
     interleaving by index so difficulty is relative, not threshold-based.

Usage:
  python schedule_puzzles.py
  python schedule_puzzles.py --start 2026-05-01 --pool puzzle_pool.json --seed 42
"""

import json
import random
import argparse
from datetime import date, timedelta

START_DATE = date(2026, 5, 1)


def load_pool(path: str) -> list:
    print(f"Loading pool from {path}...")
    with open(path) as f:
        pool = json.load(f)
    print(f"  Loaded {len(pool):,} puzzles.")
    return pool


def schedule(pool: list, start: date, seed: int) -> list:
    n = len(pool)
    rng = random.Random(seed)

    # Sort by min_swaps; break ties randomly
    shuffled = list(pool)
    rng.shuffle(shuffled)
    sorted_pool = sorted(shuffled, key=lambda p: p["min_swaps"])

    # Walk the calendar and record which positions are weekday vs weekend
    weekday_indices = []  # positions in the calendar (0..n-1)
    weekend_indices = []
    for i in range(n):
        dow = (start + timedelta(days=i)).weekday()
        if dow < 5:
            weekday_indices.append(i)
        else:
            weekend_indices.append(i)

    # Assign easier puzzles to weekday slots, harder to weekend slots
    # Both lists stay in sorted order so difficulty increases over time
    # within each group, giving a natural feel without hard thresholds.
    n_weekday = len(weekday_indices)
    n_weekend = len(weekend_indices)

    weekday_puzzles = sorted_pool[:n_weekday]   # easier end
    weekend_puzzles = sorted_pool[n_weekday:]   # harder end

    # Shuffle within each group so consecutive weekdays aren't
    # monotonically increasing — just relatively easier than weekends
    rng.shuffle(weekday_puzzles)
    rng.shuffle(weekend_puzzles)

    # Place into calendar slots
    calendar = [None] * n
    for slot, puzzle in zip(weekday_indices, weekday_puzzles):
        calendar[slot] = puzzle
    for slot, puzzle in zip(weekend_indices, weekend_puzzles):
        calendar[slot] = puzzle

    # Attach date metadata
    scheduled = []
    for i, puzzle in enumerate(calendar):
        d = start + timedelta(days=i)
        entry = dict(puzzle)
        entry["date"] = d.isoformat()
        entry["day_of_week"] = d.strftime("%A")
        scheduled.append(entry)

    return scheduled


def validate(scheduled: list):
    errors = 0
    dates_seen = set()
    starts_seen = set()

    for entry in scheduled:
        d = entry["date"]
        fp = tuple(v for row in entry["start"] for v in row)

        if d in dates_seen:
            print(f"  ERROR: duplicate date {d}")
            errors += 1
        if fp in starts_seen:
            print(f"  ERROR: duplicate puzzle on {d}")
            errors += 1

        dates_seen.add(d)
        starts_seen.add(fp)

        if entry["min_swaps"] < 5:
            print(f"  ERROR: puzzle on {d} has min_swaps={entry['min_swaps']}")
            errors += 1

    if errors == 0:
        print(f"  Validation passed — {len(scheduled):,} days, all unique, all valid.")
    else:
        print(f"  Validation FAILED — {errors} error(s).")


def print_summary(scheduled: list):
    weekday_swaps = [e["min_swaps"] for e in scheduled if e["day_of_week"] not in ("Saturday", "Sunday")]
    weekend_swaps = [e["min_swaps"] for e in scheduled if e["day_of_week"] in ("Saturday", "Sunday")]
    print(f"\n  Date range : {scheduled[0]['date']} -> {scheduled[-1]['date']}")
    print(f"  Total days : {len(scheduled):,}")
    print(f"  Weekday avg min_swaps : {sum(weekday_swaps)/len(weekday_swaps):.2f}")
    print(f"  Weekend avg min_swaps : {sum(weekend_swaps)/len(weekend_swaps):.2f}")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--pool",  default="puzzle_pool.json")
    parser.add_argument("--out",   default="scheduled_puzzles.json")
    parser.add_argument("--start", default=START_DATE.isoformat())
    parser.add_argument("--seed",  type=int, default=42)
    args = parser.parse_args()

    start = date.fromisoformat(args.start)
    pool  = load_pool(args.pool)

    # Keep only the 100,000 most difficult puzzles
    pool = sorted(pool, key=lambda p: p["min_swaps"], reverse=True)[:100_000]
    print(f"  Trimmed to top 100,000 hardest (min_swaps {pool[-1]['min_swaps']}-{pool[0]['min_swaps']}).")

    print(f"\nScheduling {len(pool):,} puzzles from {start}...")
    scheduled = schedule(pool, start, args.seed)

    print("Validating...")
    validate(scheduled)
    print_summary(scheduled)

    print(f"\nWriting to {args.out}...")
    with open(args.out, "w") as f:
        json.dump(scheduled, f, indent=2)
    print("Done.")


if __name__ == "__main__":
    main()