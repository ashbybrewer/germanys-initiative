# What Destroyed Germany's Initiative

*Wing II · The World War · The War Room Atlas · Nov 1942 – Feb 1943*

**[▶ Open the live visualization](https://ashbybrewer.github.io/germanys-initiative/)**

Stalingrad as a war diary: dated entries from encirclement to capitulation.

## What you're looking at

A cause-weighting instrument built as a war diary: dated entries from Operation Uranus to Paulus's surrender, each weighted for what it removed from German initiative — fuel, aircraft, men, time, belief. The companion piece to the Reich overview; this is the close-up of the hinge.

## How to explore

Read the diary in sequence; each dated entry carries its weight in the cause ledger.

## Sourced vs. modeled

Every figure on the board is labeled for what it is. Archival and census-derived numbers carry **SOURCED**; constructed indices, interpolations, and forecasts carry **MODELED**. The line is never blurred.

## Build

The entire piece is one self-contained `index.html` — React 18 and all data inlined, only fonts load from a CDN. No servers, no API keys, no install. Open it anywhere, it runs forever.

The original JSX source lives in `src/`. To rebuild from source, use the esbuild pipeline in [war-room-atlas](https://github.com/ashbybrewer/war-room-atlas):

```
node build/build.mjs src/<file>.jsx
```

## Authorship

Designed and directed by **William Brewer** (Nashville, Tennessee). Built in collaboration with AI (Anthropic's Claude). The research direction, historical judgment, error-catching, and product decisions are the human contribution — the framing says so honestly, because that honesty is the point.

Part of [**The War Room Atlas**](https://github.com/ashbybrewer/war-room-atlas) — interactive instruments for reading power.

Licensed MIT — free to use, adapt, and teach with.
