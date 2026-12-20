# Argent homepage v2: plan

v1 was rated 2/10 by Louie (19 Dec): it was Midas reskinned, used their moonlit imagery (he wants to move away from it), and
didn't show real study of the references. v1 is kept in `site/` for reference only. v2 is built in `v2/`.

## What the site is for (from every note we have)
- **Who has to land here:**
  1. Litecoin OGs, who have mined since 2011 and never used a DEX (Robbie). Argent will be "the very first DEX they ever use".
  2. LPs and DeFi users weighing the yield.
  3. Investors before Consensus HK (1-3 Feb). Argent has the largest raise in the cohort.
  4. LitVM projects that need pools. Argent is the cohort's anchor: "every project plugs in".
- **The job:** look premium and trustworthy. Team call 15 Dec: "right now branding is an afterthought. Direction: a pressed silver
  coin or coat of arms (argent means silver, and money)."
- **Positioning:**
  - the native, chain-aligned DEX (Trantor), not an extractive multichain one
  - "the liquidity hub of LitVM" (Louie)
  - "Litecoin is silver to Bitcoin's gold" (Robbie, 15 years of recall)
  - "A thousand ARG for every Litecoin" (84B vs 84M)
- **Education:** Robbie suggested gamifying the experience; Aztec stressed that people understand risk as well as opportunity. So the page explains plainly and lets you try it with no risk.
- **Goal action:** Launch app (testnet, free test tokens). Secondary: Docs, X.

## What the references teach (studied 19 Dec, captures in research/refs)
- **Lusion (Louie's favourite):**
  - a light page with a rounded frame of real-time glossy 3D objects that react to the cursor
  - one 3D element that travels through the layout as you scroll
  - a big neutral sans, one accent colour, tiny precise UI (pill buttons, + crosshair marks, mono micro-labels)
- **Refactory:** one material tells the story as you scroll (scrap breaks down → twist → wireframe stool), with hairline blueprint grids.
- **Lottici:** a scroll-driven 3D narrative; cubes form letters; interaction is a feature ("one click sets off the shock").
- **tomdekoning / Sybiosme / Brand NW:** a full-width wordmark as the image, a strict two-tone palette with one accent, and generous
  negative space; serif only as an accent.

## Direction: "Struck in silver"
- **Palette (heraldic):** Argent (silver-white paper #EEF0F3), Sable (ink #0B0D10) and Azure (one accent, deep heraldic blue).
  Light page, which is the opposite of v1 and Midas. One inverted (sable) chapter for contrast and the final CTA.
- **Type:**
  - General Sans (neutral grotesk, close to Aeonik), tight tracking, very large
  - Geist Mono for micro-labels (it is their app's mono)
  - no serif
- **Signature object:** real-time pressed silver ARG coins:
  - chrome, a milled edge, their A struck in relief
  - in the hero they tumble in a rounded frame and the cursor pushes them (the Lusion craft, our object)
  - one hero coin then travels with the scroll and becomes each chapter's object (minted → flows → locked)
- **Restraint:** one 3D system and everything else typographic. No photos and no moonlit scene.

## Page
1. **Hero:** a rounded canvas full of chrome coins (with a few sable and one azure). The headline "The native exchange for Litecoin's next chapter."
   Launch app.
2. **Statement:** "Litecoin was always the silver to Bitcoin's gold. Now it gets an exchange of its own." It lights up word by word.
3. **Supply:** "A thousand ARG for every Litecoin." 84,000,000 LTC → 84,000,000,000 ARG. The coin flips, fixed at genesis, no
   mint function. The allocation follows.
4. **What you can do:** Trade, Earn, Launch, as three plain-language cards with mini UIs linking into the app.
5. **The engine:** "Rewards follow the fees. Every hour." A clean light-mode visual.
6. **Try it (Robbie):** "Your first swap, with no risk." A play-money swap that shows where the fee goes (LPs 90%, veARG 10%) and
   what slippage means, then hands off to the testnet.
7. **veARG + Machine (sable chapter):** lock, earn, renew; the Machine buys and locks forever.
8. **Native, not extractive (Trantor):** value stays on LitVM.
9. **Trust:** the team behind GIGA ($569M+ volume), Cantina-reviewed code, immutable pools.
10. **FAQ for first-timers, final CTA (sable, full-width ARGENT wordmark), footer.**

## Build
- **Stack:** static HTML/CSS/JS. three.js r185 and RoomEnvironment are copied from an already-installed local package (ForceX), plus GSAP,
  ScrollTrigger and Lenis copied from Midas. No npm installs.
- **Coins:**
  - InstancedMesh with PBR chrome (metalness 1) and a PMREM studio env
  - the face relief is a normal map baked from their mark
  - the edge reeding is a procedural normal map
  - cheap sphere-collision physics plus cursor repulsion
  - pauses offscreen; capped DPR
- **QA:** desktop 1440 + phone 390, viewed as screenshots every round.
