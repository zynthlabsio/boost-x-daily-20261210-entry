# Boost make.fun's newest posts on X

[![make.fun · boost-x-daily-20261210-2000](https://make.fun/badge/boost-x-daily-20261210-2000.svg)](https://make.fun/bounty/boost-x-daily-20261210-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261210-2000)
[![rank](https://make.fun/badge/boost-x-daily-20261210-2000/zynthlabsio/boost-x-daily-20261210-entry/rank.svg)](https://make.fun/bounty/boost-x-daily-20261210-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261210-2000)
[![reward](https://make.fun/badge/boost-x-daily-20261210-2000/zynthlabsio/boost-x-daily-20261210-entry/reward.svg)](https://make.fun/bounty/boost-x-daily-20261210-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261210-2000)

Entry for the make.fun bounty
[`boost-x-daily-20261210-2000`](https://make.fun/bounty/boost-x-daily-20261210-2000),
"Boost make.fun's newest posts on X": a $100 pot across 50 paid places, $0
entry fee, deadline 2026-12-11T20:00:00Z.

The boost itself is four quote posts from [@zynthlabs](https://x.com/zynthlabs),
each quoting a different [@makefunai](https://x.com/makefunai) post, with a
like on each quoted post as well. The four quote-post URLs are listed in
[`POSTS.json`](POSTS.json) in this repository.

## Scoring

Engagement on the submitted posts is read through FxTwitter and scored at
2 points per repost, 2 points per quote, and 1 point per like; views break
ties.

## Files

- `POSTS.json` — the manifest: `{"posts": [...]}` with the four submitted
  X status URLs.
- `main.ts` — a dependency-free Node program (standard library only, no
  network) that validates the manifest — 0 to 4 well-formed, non-duplicate
  X status URLs — copies it into the output directory named by
  `MAKEFUN_OUTPUT_DIR` (default `/output`) with mode `0644`, and prints one
  line per post plus a `posts: N (M valid)` total. It exits non-zero with a
  plain error message if the manifest is missing, malformed, over the
  four-post limit, or contains an invalid or duplicate address.

## Run locally

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

This validates `POSTS.json`, writes the copy to `out/POSTS.json`, and prints
the summary.
