#!/usr/bin/env python3
"""Find the first line that differs between two prompts.

Save the full prompt of two calls as text files, tools and system prompt first, then run:
    python3 2-find_change.py first.txt second.txt
Claude can only reuse what stands above that line. Nothing leaves your machine.
"""
import sys


def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    a, b = (open(p, encoding="utf-8").read() for p in sys.argv[1:])
    if a == b:
        print("The two prompts are identical. If nothing is reused, caching is off, the prompt is too short, or the stored copy has expired.")
        return
    n = next((i for i, (x, y) in enumerate(zip(a, b)) if x != y), min(len(a), len(b)))
    line = a.count("\n", 0, n) + 1
    print(f"First difference: line {line}, after {n:,} of {len(a):,} characters ({n / max(1, len(a)):.0%}).")
    for name, text in (("first ", a), ("second", b)):
        rows = text.split("\n")
        print(f"  {name}: {rows[line - 1][:110] if line <= len(rows) else '(ends here)'}")
    if n < len(a) * 0.5:
        print("More than half of the prompt comes after this line. Move the line to the end.")
    else:
        print("Most of the prompt comes before this line, so most of it can be reused.")


if __name__ == "__main__":
    main()
