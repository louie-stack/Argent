# ARGENT HOMEPAGE: START HERE

## Where we are (2026-12-31, rounds 20 to 23 are LIVE)
- **Live:** https://argent-chi.vercel.app, pushed 2026-12-31 at 18:35 (it showed round 19 before). Nothing is waiting to be pushed.
- **What went out:** the reviewer's notes and the phone redesign (round 20), the "Our experience" reel (21 to 23, first person, 48 s), new LITVM and veARG tokens (22).
- **Checked on the live address after the push:** all 122 files match this repo (`python tools/livecheck.py`), all 9 film buttons play at 1536x776, the phone checks pass at 390x844, no page errors, every link opens except DefiLlama, which blocks our check.
- **Not checked:** a real iPhone or Android phone, and the voice and music by ear.
- **Louie has not commented on the first-person reel yet**, only said to publish. Expect notes on it.

## Next session: start with this
1. **To change something:** edit in `v2/`, look at it at http://127.0.0.1:5191/ (`node tools/serve.js 5191`) at 1536x776 and 390 wide, run `python tools/bundle2.py` and `node tools/bundlecheck.js`, commit. **Push only when Louie says so: pushing `main` publishes**, in about 20 seconds this time, several minutes before.
   After a push: `python tools/livecheck.py` first and on its own, then `U=https://argent-chi.vercel.app/ node tools/player11.js <out> 1536 776` and `U=... node tools/touch.js <out>`. Run together they share the connection, and films fail to start in time.
2. **To confirm with Argent (UNCONFIRMED), now public:**
   - **Does Apex Labs approve the script?** The reel and the section speak as them ("We're Apex Labs"). That Apex Labs built GIGA DEX is stated only in Argent's own docs.
   - **Who is Trantor?** Cantina's cover page reads "TRANTOR: GIGA-DEX", on screen for about two seconds as the voice says "our reward system". If there is no good answer, drop the cover shot (the shot marked "the report itself" in `exp.js`) and start on the results page.
   - Are they happy with us showing GIGA DEX's logo, screens and artwork, and the Nvidia, Apple and S&P 500 token logos as GIGA displays them?
   - The report also lists 4 low and 2 informational issues. The reel says no critical, high or medium, and shows the full table.
   - GIGA's volume has dropped: $36M in the last 30 days against $876M in all (DefiLlama, 2026-12-31). "$850M+ since July 2026" is true, and the chart in the reel shows the drop.
   - Do they have footage or milestones of their own to add?
3. **Other questions for Argent, not asked yet:**
   - **Why 19% for the ARGENT Machine?** Their docs give the share (15.96B of 84B ARG) but no reason for that number. The film and an FAQ answer state it; neither explains it.
   - The films say "lock your ARG" without the separate staking step, and "Litecoin" for zkLTC. Are they happy with that?
   - The practice swap they asked for became a film button (round 12): tell them why.
   - Is @Argent_DEX the right X account? Can they confirm the zkLTC and LITVM descriptions, say plainly why veARG exists, and send a vector logo?
   - LitVM's wording for "Bridging real Litecoin isn't open yet".
4. **Links to click once by hand:** defillama.com/protocol/giga (the $850M+ figure) blocks our automated check. The X link answered on 2026-12-31.
5. **For Louie:** two Vercel projects deploy from this repo, `argent` and `argent-g6ix`. Both publish on every push. If only one is needed, they can disconnect the other in Vercel, after checking which one owns argent-chi.vercel.app.
- Later ideas, not started: a toolkit for Argent (coin states, style guidelines); liquidity risk mentioned in the Earn film.

## Round 23: "we", not "they" (2026-12-31, live)
- The section is called "Our experience", so the reel and the text beside it now speak in the first person as Apex Labs: "Argent is new. We're not.", "We built it.", "our reward system". Keep "we" in anything added to this section.
- UNCONFIRMED: that Apex Labs is happy to be quoted as "we" for Argent. It rests on Argent's docs, which say Argent is built by Apex Labs, the team behind GIGA DEX.

## Round 22: the reel is about the team, and two new tokens (2026-12-31, live)
- **Voice**: the name is written "Giga Dex" in the script, so the narrator says it as two words. In capitals the voice spelled out the letters. Keep it that way in any new take; captions still show GIGA DEX.
- **Story**: act one is the record (Apex Labs, a working exchange, swaps, stocks, creator pools, "We built it.", $850M+, Cantina's review). Act two is what it brings to Litecoin, on Argent's own test app: trade, earn, open new markets, a place for new LitVM projects to trade. The "$40M in a day" line is gone.
- **Ending**: "Argent" lands 8 beats before the track's real last hit; the coin turns once and settles on that hit, then it rings out in a room (`vo2/d3/bed_exp.py`). Before, the music died half a second after the name.
- **Real material**: 25 zkLTC for 1,209.96 USDC.arb is the quote testnetargentdex.com gave on 2026-12-31. It is test money. The empty figure columns behind "New markets." are faded out. The night sea is the app's own background. The coins falling into a pool stand for new projects; no real project is named.
- **Tokens**: LITVM is black glass in a steel frame with the blue piece lit; veARG is the ARG coin held in a blue padlock. `gen/kit/tokens.py` (which: litvm, vearg), then `tok20_vearg.py`.
- Render: `SMP=36 bash run19.sh exp 48.18`. Page preview: seconds 9.05 to 17.05 of the film at 1280x720.

## Round 21: the reel rebuilt around the real GIGA DEX (2026-12-31, live)
- The first reel (850 coins, one per $1M) is gone: it sounded like each coin was worth a million. The new one lives in GIGA's own red and black world.
- **Real material:** their wordmark, moon texture and typeface; screens captured from www.gigadex.fi on 2026-12-31 (swap with a live quote, stock pools, creator page with its running diagram, volume chart); pages of Cantina's report; and Argent's own test app at the end, where a pass of light turns GIGA's swap page into Argent's. No wallet was connected.
- **Tidied by us:** the chart's filter buttons are painted out so "$850M+" has room, the bars are rebuilt in 3D from the chart's own bar sizes, the red terrain is redrawn, and small token logos were sharpened.
- Code: `gen/film/giga.js` (the world), `exp.js` (shots), `logo2.py`, `vo2/d3/bed_exp.py` (music opens up on "GIGA" and "$850M", last hit on "Argent"). Captures: `gen/film/tex/giga/` and `research/giga/cap*.js` (this computer only). Quick stills: `bash gen/film/st.sh 1.4,7.7,24 8 3`. Render: see round 22.
- `giga_daily.json` is no longer used by the film.

## Round 20: review notes, then the phone (2026-12-31, live)
- **Nav**: "What you can do" is gone (it only jumped one screen down); "Team" is "Our experience". The footer has the same names in the same order, and no Creator link.
- **One positioning line everywhere**: "LitVM's native DEX and liquidity hub" (hero, footer, page title, share text).
- **Tokens**: five rendered stills that differ in colour and shape: LTC Litecoin blue, zkLTC lit azure glass, ARG silver with the azure stroke, veARG and LITVM (both redrawn in round 22). One line of text each. `gen/kit/tokens.py`, `run_tok20.sh`, `tok20_post.py` -> `v2/img/tok20/`. They replaced live 3D coins, so the page does less work. The single LTC beside the thousand ARG, and the Litecoin icon lower down, are Litecoin blue too.
- **Our experience** (`#experience`) replaces "Trace it": the 45 s reel and three facts that link to their source.
- **The reel** was replaced in round 21.
- **Phone** (`@media (max-width:760px)` in main.css): hero fits one screen; top bar leaves as you read down; a bottom bar holds "Open testnet app"; the three cards are a swiped row with dots; full-screen menu; every target is 44 px or more, no text under 14 px. Length 8.7 screens, was 10.2.
- **Phone film player**: title, film, the whole script following along (tap a line to jump), next film. Pull down to close. Sideways shows only the film. Desktop player unchanged.
- **Tablet and sideways phone**: finger-sized targets through `(pointer:coarse)`.
- **New checks**: `tools/phone.js` (screens, overflow, small targets), `tools/touch.js` (menu, swipe, bars, player; prints ok/FAIL), `tools/desk.js` (one shot per section).
- Checked: 1440, 1536 and 1920 wide, 768, 430, 390, 360, and 844x390 sideways; every film button at two sizes; section joins; links. Not checked: a real iPhone or Android phone, and the voice and music by ear.

## Before that (2026-12-30, round 19)
- **Live:** https://argent-chi.vercel.app, pushed 2026-12-30 (rounds 10 to 19 together; before that it showed round 9).
  Checked on the live address after the push: every changed file matches this repo, all 8 film buttons play at 1536x776 and 390x844, no page errors.
- Louie liked the round 18 page and chose the round 19 voice. The voice and music were checked by transcript and level meter, never by ear on our side.
- **To change something:** edit in `v2/`, look at it at 1536x776 and 390, run `python tools/bundle2.py` and `node tools/bundlecheck.js`, commit.
  **Push only when Louie says so:** pushing `main` publishes. The last deploy took several minutes, so wait for `/js/films.js` or whatever changed to match before checking.
- **To view locally:** `node tools/serve.js 5191`, then http://127.0.0.1:5191/. Or double-click `Argent Homepage v2.html` in the folder above this one. Film copies are in "Argent voice options" beside it, old-voice films in its "Old versions".
- This repo is public: keep names, call notes and anything private out of it. Working hours go in `WORKLOG.md` (ignored by git).
- On this computer only, ignored by git: `gen/r9/`, `gen/r11/`, `gen/r15/`, `gen/r17/`, `gen/r18/` (page and film backups), `gen/tok/`, `gen/out/` (renders), `gen/film/tex/`, narration wavs, `gen/film/vo2/d3/music/`.

## Round 19: new narrator in all four films (2026-12-30)
- Louie picked option 3 of six new voices, "Even American man": **`v_echo`** in `gen/film/vo2/d3/gen.py`. It replaces `v_fenrir` everywhere. Scripts, music and scenes are unchanged; every shot is re-timed to the new read.
- `gen/film/run19.sh <film> <seconds>` renders one film from start to finish. `vo2/retime_diff.py` keeps the main film's lines on its music hits, so its `bed.wav` did not change. `vo2/d3/score1.py` checks takes and keeps its results if stopped.
- Three headlines are slightly smaller so they clear what stands beside them: "3% fee", "Up to 90%", "Extra ARG".
- Lengths: Trade 47 s, Earn fees 48 s, Create a pool 46 s, What makes Argent different 56 s. The old-voice films are in `gen/r18/` (this computer only).

## Round 18: what changed (from team feedback)
- **Page order**: hero -> three ways -> What makes Argent different -> Every token has one job -> A thousand ARG -> Trace it -> Fifteen years + the Litecoin question -> FAQ -> testnet. Menu follows it. This replaces the order under round 12.
- **Card names**: Trade and swap / Earn fees / Create a pool (were Trade, Earn, Launch). "Launch" suggested Argent makes tokens. It does not: you bring a token and open a pool. The last two link to the app's Liquidity page, which has its "Create pool" button. The film key is still `launch` in the code.
- **Card loops**: `pool` and `create` in `gen/kit/cards.py`, both on the same footprint as the Trade plinth so the three cards sit level. `bash gen/kit/run_cards18.sh` renders and encodes them. The minting press and the bowl are gone from the page (still in the script).
- **The thousand-coin block** builds inside its own section and the last coin drops in from just above it. Nothing falls out of the hero any more.
- **Films**: Create a pool opens on a token with no market (no minting); Earn fees says you add to a pool that is already trading. Same music. `bash gen/film/run18.sh` renders both; `bash gen/film/patch18.sh <film> <piece>` redoes one 8-second piece and rebuilds the film.
- The star coin's lettering said "STRUCK ON ARGENT"; it now says "TRADED ON ARGENT".
- FAQ is titled "Frequently asked questions." and has a fourth question, on the ARGENT Machine. UNCONFIRMED: its wording is mine, from their docs.
- `gen/gpu.sh <command>` runs a heavy render while holding a lock shared with other sessions on this computer.

## The five films: how to change one (run from `gen/film/`)
| Film | Scenes | Length | Music |
|---|---|---|---|
| different | `different.js` | 56 s | Pixabay 641826, `vo2/d3/bed.py` |
| trade | `trade.js` | 47 s | Pixabay 133249, `vo2/d3/softbed.py` |
| earn ("Earn fees") | `earn.js` + `common.js` | 48 s | same track, `soft_earn` |
| exp ("Our experience") | `exp.js` + `giga.js` | 48 s | Pixabay 499581, `vo2/d3/bed_exp.py` |
| launch ("Create a pool") | `launch.js` + `common.js` | 46 s | same track, `soft_launch` |
1. **Words:** change the line in `vo2/lines.py`, `vo2/d3/lines.py` and `vo2/text.json`. Record in `vo2/d3` with `gen.py v_echo <seeds> <keys>`, score with `score1.py`, put the take in `vo2/picks.json`, then `python prep.py <keys>` in `vo2`. Timing between lines is PACE in `film.js`.
2. **Look:** `node shoot.js <film> still <dir> t1,t2 4` gives stills at those seconds. Look at them before rendering.
3. **Render:** `bash run19.sh <film> <seconds>` does steps 3 to 5 for a whole film. By hand: `bash parts.sh <film> <absolute dir> 20 0 1 2 3 4 5 6`, in 8 s pieces. Under 48 s use pieces 0 to 5 with `LAST=5` in front. After a small picture change, render only the pieces it touches.
4. **Join** the pieces (ffmpeg concat), copy `p0.json` to `<film>.json` beside the joined file, then `python mux.py <film> <file.mp4>`. If the length changed, cut the music again first.
5. **Check:** `python vo2/check.py <film>`, `node tools/player11.js <out> 1536 776`, then rebuild the single file.

**What he wants in the films:** one dark 3D world; every line has its own picture; big 3D words that land as they are spoken, on clear floor, never cropped or covered; words with no letters that sink into the floor (g, j, p, q, y); the same voice (`v_echo` since round 19); calm music. **Not:** flat colour slides, liquid pool, app panels, long still moments, dramatic music in the card films, sound effects.

## Round 15: still icons, and the big film remade (live)
- **Icons**: objects never move now, only one pass of light. `gen/kit/chain.py` -> `gen/out/st_*` -> `bash gen/kit/run_icons15.sh` (same framing and blue as before; shadows fade before the frame edge).
- **"What makes Argent different" remade from nothing** (script, voice, music, every shot). He saw the first 16 s on 2026-12-28 and liked the direction.
  - One connected world: votes fall in a cold room -> an ARG coin rolls through and clears them -> a stage that is a LitVM coin, with six pools as a clock ->
    fees that never leave its edge -> the Machine rises through the middle -> 19 of 100 coins -> locked -> buys, locks, never sells -> everything at once -> the name.
  - Scenes: `gen/film/different.js`. New parts in `world.js`: `letters` (real 3D headlines, outlines from `letters.py`), `stage`, `dish`, `vote`. No liquid, no flat colour slides.
  - Voice (replaced by `v_echo` in round 19): `v_fenrir` in `vo2/d3/gen.py` (Chatterbox, MIT), see Round 15b. The built-in voice (`house2`) was rejected. Louie liked the more human delivery of the first try but ruled that voice out: it is used on another client's film. Do not go back to `mic`, or to the old `liam` one. Script `vo2/d3/lines.py`, scores `score.py`, then `vo2/prep.py`.
  - Music: Pixabay 641826, cut on its own bars by `vo2/d3/bed.py` so its hits land on "Every hour", the finale and the logo. Its own silent moments are filled with other bars. Changing line gaps (PACE in `film.js`) moves the hits: rerun `bed.py`.
  - Render in 8 s pieces: `bash gen/film/parts.sh different <dir> 18 0 1 2 3 4 5 6`, join them, then `mux.py`.
- UNCONFIRMED: "On a lot of newer exchanges, people vote on where the rewards go. And the votes don't always land where the trading is." (my wording of the comparison in Argent's docs). Voice and music were checked by transcript and meters, not by ear.

## Round 14: Louie's notes on round 13 (live)
- LitVM and Argent icons 15% smaller. LTC question answered in two parts (bridge it / testnet) with links to LitVM's docs.
  UNCONFIRMED wording: "Bridging real Litecoin isn't open yet" (from LitVM's Network Status page, 2026-12-28). Update it when the bridge opens.
- FAQ is plain slate. The ending is a rounded blue panel with half a struck coin each side; the blue never blends into the page. Footer notch removed.

## Round 13: refinement
- **One system** in `main.css :root`: `--t1` hero and ending, `--t2` section titles, `--t3` small titles, body 16px, content no wider than 1400px, 16/20px corners. Use these, do not add new sizes.
- Everything smaller and calmer: buttons, menu, cards, labels. Fewer hero coins, and they keep the same size on big screens (`size()` in `coins.js`).
- **A thousand ARG**: one Litecoin beside a block of exactly 1,000 ARG coins (25 stacks of 40). 999 are built in `coin3d.js` (`stack`, `build`) as you scroll; the coin that falls from the hero is number 1,000 and stays there. The old layout with the supply figures either side was called basic and poor.
- **Film preview** (`loop` in `gen/film/films.js`) is now dry: one ARG coin, others passing behind it. FAQ wave lines removed. No water below the hero except inside the films.
- Do not put CSS masks on the icon videos: they froze the first scroll for about a second. `tools/hitch.js` finds pauses like that. `tools/full.py` photographs the page at any size.
- Louie's own screen shows the page at about 1536x776. Always check that size.

## Round 12: the page now (this replaces the page order described under round 10)
Boxed hero -> A thousand ARG -> Fifteen years (three icons) + "Do I need to move my Litecoin?" -> Three ways -> What makes Argent different ->
Every token has one job (one screen) -> Trace it -> FAQ (3 questions) -> testnet. About 9 screens tall, was about 15.6.
- **Hero**: coins back in the rounded box (round 9 look), headline "Your Litecoin can do more.", buttons "See how a swap works" (Trade film) and
  "Open testnet app". The menu bar is clear at the top and turns to glass on scroll.
- **The falling coin is one of the box's coins**: coin 0 in `coins.js` is simulated with the rest but drawn by `coin3d.js` (`window.__runner`),
  so it can leave the box. It lands in the supply section and stays there. Under 900px the hero words fade as it passes.
- **Removed**: practice swap section, all waterlines, the skipping coin, the coin at the end, the sideways token scroll.
- Checks: `tools/func12.js` (replaces func10), `tools/seams.js` ("end" is a known false reading), `tools/health10.js`, `tools/og.js` (share image).

## Round 11: what changed
- **All four explainer films rebuilt** (Trade 45 s, Earn 41 s, Launch 30 s, Different 55 s): new scenes, app-style panels with a cursor,
  one-line type slides, sharper coins, new slower voice, music.
- **Swap section**: the coins now dive into and surface from a pool that spans the section. Chain icons bigger and closer to the site's azure.
  Ending tightened. New clip behind the main film button, with the same dark label pill as the other film buttons.
- **Film pipeline** (`gen/film/`, replaces the round 10 steps):
  `vo2/gen.py` (Chatterbox, Buildstitch vo6 venv, reference `vo2/ref_slow.wav`) -> `vo2/pick.py` -> `vo2/prep.py` (cuts, `len.json`, `words.json`)
  -> `mint4k.py` (coin faces into `tex/`, only if missing) -> `films.js` / `ui.js` (scenes, timed on words) ->
  `node shoot.js <film> full ../out/film11/<film>.mp4 14` -> `python mux.py <film> <mp4>` (voice, ducked music, captions, poster, `v2/js/films.js`).
  Then `vo2/check.py` (transcript, levels, gaps) and `node tools/player11.js <out> [w h]` (every film button on the page).
- **Scroll pauses, measured** (`qa/r10/again.js`; the graphics card was at 98% beforehand, so treat as a worst case): first visit had eight
  one-off pauses of 0.07 to 0.18 s, second visit one, third visit none. That fits the browser preparing effects once.

## Round 11: UNCONFIRMED (my choices, for Louie / the client to check)
- The numbers on the film panels (swap amounts, pool shares, the 3% Creator fee) are examples. The hourly pools panel says "Example pools".
- Film USDC coin reads "USD COIN"; the page's practice coin still reads "PRACTICE TOKEN".
- Music is Mixkit "Masking the Masters"; check the Mixkit licence covers a client site before launch.

## Round 10: what the page is now
Order: hero -> "A thousand ARG for every Litecoin" -> Why Argent -> practice swap -> Trade / Earn / Launch -> Every token has one job ->
What makes Argent different (film) -> Team, "Trace it" -> FAQ -> Now try it on testnet.
- **One travelling coin** (`v2/js/coin3d.js`): floats in the hero, falls out, lands on the waterline between the two supplies, skips across
  Litecoin / LitVM / Argent, and surfaces from the blue at the end. `[data-coin]` elements mark its stops. Waterlines are in `main.js`
  (`window.__water[name].hit(x, force)`).
- **Token row** scrolls sideways while pinned: LTC -> zkLTC -> ARG -> veARG -> LITVM, joined by what you do ("Lock it", "Get paid in").
- **Practice swap** keeps its maths and balances; the pool, curve and slippage panel is gone.
- **Films** replace the old engine, veARG, Machine, native and allocation sections. Built in `gen/film/`:
  `script.txt` (narration) -> `vo.py 0.9 am_liam` (local Kokoro voice) -> `films.js` (scenes, timed to the narration) ->
  `shoot.js <film> full gen/out/film/<film>.mp4 12` -> `mux.py <film> <mp4>` (voice, captions, poster, lengths into `v2/js/films.js`).
  Stills: `shoot.js <film> still <dir> t1,t2`. `loop` is the silent clip behind the play button. About 1 to 3 minutes a film on the GPU.
- **Card loops**: `gen/kit/cards.py`, encoded with `AZURE=1 bash gen/kit/encode.sh ...` (pulls Blender's cobalt onto the site's azure).
- Token coins: `gen/obverse.py 1024 <arg|ltc|zkltc|litvm|yours>`.
- QA: `tools/r10.js` (shots at chosen points), `tools/func10.js` (swap, nav, player, FAQ, tab order), `tools/seams.js` (the "end" number is
  false: that section has no backdrop layer).

- Scroll smoothness: coins and waterlines are drawn once in advance, clips start one at a time. First visit still showed one-off pauses
  (about 0.1 to 0.5 s) when measured with the graphics card fully busy with another render. **Re-measure on an idle machine**
  (`tools/health10.js` prints frame times, link checks and load weight; first load is about 1.7 MB).
- DefiLlama refuses automated visits, so its page (defillama.com/protocol/giga) has not been opened by us: click it once.
- Engraved lines now load as `img/bg/*.webp` (redraw with `tools/bgwebp.js`).

## Round 10: UNCONFIRMED (my wording or choices, for Louie / the client to check)
- Headline "Set your Litecoin in motion."
- LITVM described as "the network's own token", and that LTC is brought across to become zkLTC (docs intent, not live on mainnet).
- Lettering on the LTC, zkLTC, LITVM and star coins, and MMXXVI on the ARG coin's reverse, are ours.
- "$850M+ traded on GIGA DEX since July 2026" is DefiLlama's V2 + V3 all-time total ($857M on 2026-12-23). It replaces $569M+.
- The Cantina review covers GIGA, not Argent. The page says so; Argent's own review is still in progress per their docs.
- "Keep up to 90% of the fee" is for Creator pools, which projects apply for.
- Film narration is a local synthetic voice.
- Share image link is absolute (argent-chi.vercel.app): change it if the domain changes.
- Still wanted from Apex Labs: vector logo, X handle.

## Previous: where we left off (2026-12-21, OLD, use the top of this file)
- **Round 9 went live and was sent for review by Louie on 2026-12-21** (since replaced): https://argent-chi.vercel.app (branch `main`).
  **Next step: wait for the review feedback Louie passes on.** Discuss notes first, then build.
- **Dark only (Louie's decision).** Toggle and light theme removed; the light version is in git at 766c6cc.
  Do NOT take design cues from Argent's current app: we are going to redesign it.
- Last copy change: practice swap title is now "See how a swap works." ("This is a swap. Have a go." did not read well.)
  Alternatives offered: "Try a swap. Risk nothing." / "Swap first. Connect later." / "Practice makes sense."
- The review message drafted for Louie asked for: overall thoughts and accuracy, a check of the "Mainnet, later" line, and their vector logo.
- **To view locally:** double-click `~/Desktop/Argent Homepage v2.html` (matches live), or `node tools/serve.js 5191` and open
  http://127.0.0.1:5191/. Use serve.js, not Python's http.server (it drops parallel requests). Port 5192 is Lithium Lend.
- **To ship a change (only when he says push):** edit in `v2/`, check at 1440 and 390, `python tools/bundle2.py`, commit,
  `git push origin main`. Vercel redeploys in under a minute.
- The GitHub repo is publicly readable (seen 2026-12-21), including this file. Flagged to Louie; keep private client info out of it.

## Open points
- UNCONFIRMED: the "Mainnet, later" row (LTC comes to LitVM as zkLTC is the docs' intended design, not live). Asked in the review message.
- Vector logo from Apex Labs to replace our rebuild. Asked in the review message.
- Other unconfirmed items: see "REAL vs UNCONFIRMED" below ($569M+ is per Apex Labs, X handle, MMXXVI on the coin).

## Round 9: the slate moves
- Each section has a `.bd` backdrop (end of main.css). `--t` / `--m` / `--b` are its top / middle / bottom tones, and each top equals the
  previous section's bottom. After changing any, run `node tools/seams.js <url> [w h]`: steps should stay about 1 or less.
- Videos are baked on flat colours, so keep #1d2025 behind `.chain` and #121417 behind the veARG dial and the Machine.
- `.lt` = soft light, `.eng` = engraved lines from the coin (`gen/engrave.py`): rim in Why Argent (desktop only), rays in Team, waves in FAQ.
  They drift or turn slightly on scroll. Keep lines out of body copy. Grain is dither only; at 3x strength it read as fabric.
- Phone fix: "x 1,000" no longer overlaps "ARG supply". Share image is now dark. Phone pass done.

## Round 8 (2026-12-21): newcomer order + dark theme
Team feedback: page explained tokenomics before showing what a swap is. Now:
- Order: hero -> 01 practice swap -> 02 "Do I need to move my LTC?" -> 03 Why Argent chain -> 04 app -> 05 team ->
  "Want the detail?" strip -> 06 engine -> 07 veARG -> 08 Machine -> 09 native -> 10 token -> 11 FAQ -> end.
- Hero: "Your first swap starts here." / "Built on LitVM for the LTC community." / main button "Try a practice swap",
  second "Open testnet app" (all "Launch app" buttons renamed to match) / no-wallet note.
- Practice swap keeps state (wallet + pool balances, price moves, Start over). Same maths as before.
- Past tense for the ARG mint ("were minted at genesis") was flagged as fine by the client: leave it. Docs agree.
- Dark videos `media/*_dark.mp4` are the same Blender frames
  composited on #1d2025 (page) / #292e35 (native_in) / #121417 (veARG, Machine). The page only loads the `_dark` set now.
  Changing those three hex values in CSS means re-encoding.
- Share image `v2/img/og.jpg` regenerated with the new logo coins (`tools/og.js`).
- QA (server on 5191): `tools/flow8.js` (swap, both sizes), `tools/bundlecheck.js` (single file), `tools/seams.js` (section joins),
  `tools/v2shots.js` + `tools/contact.py` (whole page as contact sheets), `tools/shotat.js` (one section).

## Repo, deploy and rating history
- **LIVE on Vercel**: Louie connected the GitHub repo to Vercel and it works. URL: https://argent-chi.vercel.app. Pushing to `main` redeploys automatically.
- **Repo**: https://github.com/louie-stack/Argent (branch `main`). `vercel.json` at the root publishes `v2/`.
- **Single-file copy**: rebuild `~/Desktop/Argent Homepage v2.html` with `python tools/bundle2.py` after any change.
- **Rating history**: v1 2/10 -> v2 7/10 ("the base") -> 7.5 -> "much better" -> round 5 "really like it" ->
  round 7 -> round 8 "looks really nice" -> round 9 (dark only) "yeah its nice", live and sent for review.

## Round 7 summary (2026-12-20; section numbers and hero copy here are the old ones)
1. Every section graphic is now pre-rendered in Blender from one kit (`gen/kit/`), as one premium set: satin white
   ceramic + brushed/proof silver + deep azure lacquer + clear glass. Embedded as looping mp4s (`v2/media/`).
   - 01 Why Argent: Litecoin stack with real milled ridges + standing coin (soft glint, no turn); LitVM 3D mark
     (blue piece slides out and clicks home); Argent official mark in silver with the azure swoosh laid over it (floats).
   - 04 Engine: live canvas drawing Blender sprites (white plinth with azure groove, ridged ARG coins).
   - 06 veARG: white ceramic time-lock dial holding the silver coin; 6 keys light one month at a time; fee comets.
   - 07 Machine: glass vault on a ceramic base, glass pipe of azure beads, coins drop onto a stack that only grows.
   - 08 Native: white hub; out = 3 glass pipes growing out of moulded sockets, silver beads leaving;
     in = closed glass ring of azure beads circling the hub (spokes removed: Louie disliked visible tube ends).
2. Official Argent logo: Louie saved it from their X (`~/Desktop/argent dex logo.jpg`, copy in `gen/logo/src.jpg`).
   Rebuilt as clean vector in `gen/logo/build.py` -> `v2/img/mark.svg` (nav, footer, loader, favicon) and
   `gen/logo/mark_x.json` (coin face + 3D icon).
3. Coin front (`gen/obverse.py`) is struck like the reverse: legend "ARGENT · LIQUIDITY HUB" / "NATIVE DEX · LITVM",
   beaded border, stars, soft sunburst, raised rim; the A is optically centred (lifted).
4. Hero coins are solid: hard contact + damped bounce, they never pass through each other (`v2/js/coins.js`).
5. Trust cards (09): refined inline SVG line icons (pool curve, padlock, document + check seal, shield + block),
   same line language as the pool diagram. $569M+ is white.
6. Copy he chose: hero "Liquidity Hub, Native DEX." (title nudged down 6px); Why Argent "Fifteen years of Litecoin.
   Now with a market of its own."; Argent card "Liquidity built for LitVM, deepening as the chain grows."
7. Spacing: less space under the hero and under the FAQ. Heading line masks no longer clip descenders.

## Polish ideas (optional, nothing asked for)
- veARG fee comets could be richer; the Machine could sit a little larger; engine coin stacks read a bit dark grey;
  phone sizes of the native cards are small.

## How Louie works on this project (follow these)
- Premium bar is Lusion; he hates anything that looks drawn/cheap/AI. One uniform style: white/silver + azure.
- He looks closely: misaligned/floating joints, visible tube ends, mirrored logos, clipped text, uneven icon
  positions, video loop jolts all get noticed. Check every change as screenshots (1440 and 390) before reporting.
- Small copy/layout notes: just do them, then confirm with one line.
- Discuss bigger ideas, but when he says work unattended, keep going without stopping or asking.
- No em dashes in copy. No npm installs (Secure npm policy). Brave only for automation.
- Repo: pushing `main` publishes the site. Push when he asks to upload or go live; "save" on unreviewed work = local commit.

## Asset pipeline cheat-sheet
- Blender: `~/tools/blender-5.2.3-windows-x64/blender.exe` (Cycles CUDA, OptiX fails; OIDN; AgX Punchy).
  Each scene script has its usage line at the top. Examples (from `gen/kit/`):
  `blender -b -P chain.py -- ltc <outdir> 96 anim 40` ; `blender -b -P native.py -- out <outdir> 120 anim 36 1000 516`
  then `bash encode.sh <outdir> <section hex> ~/Desktop/Argent/v2/media/<name> 24 20`.
  Section colours: light #eef0f3 (chain, native out), white #ffffff (native in), dark #0b0d10 (veARG, Machine).
  Dark theme versions: #1d2025 (chain, native out), #292e35 (native in), #121417 (veARG, Machine), saved as `<name>_dark`.
- `run3.sh` re-renders everything in sequence (~40 min when the GPU is cool, up to ~2.5 h when it throttles).
  Never encode a partially rendered folder: that caused the loop "jolt" once.
- Engine sprites: `engine_sprites.py` -> `gen/out/eng/*.png` -> convert to `v2/img/eng/*.webp` (see run3.sh).
- Coin maps: `python gen/obverse.py 2048` writes `coin_n.png`/`coin_r.png` (three.js, mirrored) and
  `coin_n_bl.png` (Blender). The page loads 1536 WebP copies: re-make them after regenerating
  (snippet: resize to 1536, save `v2/img/coin_*.webp` quality 92).
- QA: `MSYS_NO_PATHCONV=1 node tools/shotat.js <url> <out.png> <selector> [offset] [w h]` (playwright-core
  from ~/litvm-mobile-qa, headless Brave).

## Dependencies
No third-party dependencies were added, removed or updated. Vendor files in `v2/vendor/` were copied from
already-installed packages (three.js r185 incl. SVGLoader/RoundedBoxGeometry examples, GSAP, Lenis); licences alongside.

## Not in the repo (local only, deliberately)
`research/` (their deck, call notes, reference captures: private), `WORKLOG.md` (hours), `qa/` screenshots,
`gen/out/` render frames, `site/` (rejected v1). See `.gitignore`.

---
# HISTORY (older rounds, kept for context)

## Status (2026-12-19)
- v1 (`site/`, moonlit sea + Blender A, serif) was rated 2/10 by Louie: it looked like Midas, used their deck imagery
  he wants to move away from, and the reference sites hadn't been studied. Its notes are in `HANDOFF-v1.md`.
- v2 (`v2/`) is a ground-up rebuild from `PLAN-v2.md`. All 7 reference sites were captured in `research/refs/`
  (Lusion headed in `refs/lusion2/`), and all the call and plan notes were read. LOCAL ONLY: no repo, no deploy.
- Single-file copy for review: `~/Desktop/Argent Homepage v2.html` (opens by double-click). Rebuild it with `python tools/bundle2.py`.

## Round 3 (2026-12-19, after Louie rated v2 7/10: "more Lusion, some Sybiosme, better motion and transitions")
- Loader: their mark + hairline, then a curtain lift; the hero frame opens and the coins rise out of the dark, centre first.
- Hero pins briefly (desktop) while a wave turns every coin to its "84B ARG" reverse, then the frame pulls away.
- Travelling coin now blends between anchors: rolls in along a line under the statement, lands as the token coin and
  flips. On phones it hands over (fades) instead, so it never crosses text.
- Engine section pins (desktop) and scroll drives Measure / Weigh / Pay across two simulated hours.
- veARG chapter opens from a card to full screen and closes again (Lusion "play reel"), halftone grain lit by the cursor (Sybiosme).
- Labels roll on hover (Sybiosme), letter-by-letter hero title and footer wordmark, + corner marks and "Scroll to explore"
  in the frame, a scroll progress rail, multichain list struck through, product cards lean toward the cursor, end frame scales in.
- QA helpers: `tools/intro.js` (timed intro frames, TS=ms list), `tools/seq.js` (smooth scroll sequence from a selector).

## Round 4 (2026-12-19, Louie 7.5/10)
Notes: no hero flip, more Lusion motion in the box; story block weak (but keep the coin roll); veARG full screen;
no giant ARGENT footer, slot the footer in like polygon.technology; condense dense text into motion graphics; more asset variety.
- Hero: a Lusion-style cloud of tumbling coins in depth, mixed silver / black chrome / azure, shoving each other; the cursor
  ploughs through. The old flat sheet is kept as `js/coins_sheet.bak.js`.
- Story: headline + Litecoin → LitVM → Argent chain with drawn-in line icons, then the coin roll (kept).
- veARG: always full bleed. Big coin replaced by a live dial (`js/viz.js`): 6 month-segments filling, azure renew window,
  fees streaming in from every pool. The Machine is a loop graphic (revenue → market buy → a vault stack that only grows).
- Native: two animated diagrams (fees leaking out vs circling inside LitVM) replace the two lists.
- Team: a bento (azure gradient $569M+ card with rising bars + 4 small animated icon cards) replaces the paragraph + ticks.
- End: full-bleed azure gradient band with a faint grid. The footer is a gridded panel that overlaps it with a 45° chamfer
  (after polygon.technology). Giant wordmark removed.
- Polygon reference captured in `research/refs/polygon`.

## Round 6 (2026-12-19, Louie: "one main style", Litecoin coins, 3D LitVM logo, frosted glass + blue; brighter hero; better coin reverse)
- **One object set** (`js/set.js`): every asset is made from frosted glass (the body), polished silver (trim and coins) and azure (the accent), seen from the same raised three-quarter angle with the same contact shadow.
  - Chain: a stack of frosted-glass Litecoins with silver edges and one stood up, the Litecoin mark inlaid in azure glass; the LitVM mark extruded in 3D (the L in frosted glass, the stepped block in azure); the Argent mark extruded the same way. The marks are built from the real logo paths (LitVM and Litecoin SVGs from earlier LitVM work, Argent from img/mark.svg).
  - Engine: silver ARG coin stacks now stand on frosted-glass bases with an azure edge.
  - veARG: a silver ARG coin inside a frosted capsule, silver band, azure month-ticks and trails.
  - Machine: a frosted glass column, silver lip, azure buy ring and light beads.
  - Native: frosted spheres; silver beads leak out of the multichain one, azure light circles inside Argent's.
- **Hero brighter, like Lusion**: a pale milky liquid instead of black. Bright studio with dark flags so silver keeps its banding, light haze for depth, the silver / dark / blue coin mix kept.
- **New coin reverse**: a pressed-silver proof design generated by `gen/reverse.py`. An exchange hall (six fluted columns, the Argent mark in the pediment) in front of a sunburst, on three waves of liquidity; legend "ARGENT · NATIVE TO LITVM" / "84,000,000,000 ARG · MMXXVI", a beaded border, a raised rim; frosted devices on a mirror field. The old maps are kept in `gen/old_reverse/`.
- `vendor/SVGLoader.js` copied from the three.js examples already installed in ForceX (import rewritten). No new dependencies.
- UNCONFIRMED: "MMXXVI" (2026) on the reverse assumes a 2026 launch; "NATIVE TO LITVM" is my legend.

## Round 5 (2026-12-19, Louie: "looking much better", wants liquid hero, glass nav, real premium assets)
- Hero: coins now hang in a liquid. Heavy drag, a slow swirling current carries them, contact eases rather than bounces, the cursor drags the water and coins roll around the hand. Far coins sink into a blue-black haze (FogExp2), fine particles drift up through it with a few soft out-of-focus motes, and the key light wanders like light through water. A soft top light sits on the frame.
- Nav: the full-width fade band is gone. Once scrolled, the nav sits in a contained frosted-glass bar (rounded, light border, inner highlight, soft shadow) with dark and blue variants over veARG and the end band.
- All drawn 2D graphics replaced with real rendered 3D sharing one studio (`js/studio.js`: lighting envs, chrome/satin/glass materials, the ARG coin kit). The scenes live in `js/scenes.js`:
  - Chain: a polished silver ingot pair (Litecoin), stacked frosted-glass layers with a lit azure core (LitVM), linked chrome + azure rings (Argent).
  - Engine: the stacks are real ARG coins (engine.js now only draws labels, the timeline and fee tags, and exposes `window.__eng`). Coins drop in with gravity and a small bounce and lift off as shares fall; an azure ring pulses during Measure.
  - veARG: a dark veARG coin sealed in a clear glass capsule with a satin lock band whose six month-ticks light up in turn; light trails arrive from six pools and pulse the band.
  - Machine: revenue beads run along a rail into a spinning chrome buy ring; ARG coins drop into a clear glass column that only fills (older coins sink out of view).
  - Native: two glass spheres. Multichain: value drifts out through the shell and away. Argent: value circles in two closed loops inside and never leaves.
- `js/viz.js` (the old 2D drawings) is no longer loaded; kept on disk for reference.
- `vendor/RoundedBoxGeometry.js` copied from the three.js examples already installed in ForceX (import path rewritten). No new dependencies.
- The bundle now uses an import map, so each module is embedded once: 5.1 MB instead of 8.4.
- 8 WebGL canvases on the page, each paused offscreen.

## Run it
- `python -m http.server 5191 --bind 127.0.0.1` inside `v2/`, open http://127.0.0.1:5191/
- QA (playwright-core from ~/litvm-mobile-qa, headless Brave; run node with `MSYS_NO_PATHCONV=1` from Git Bash):
  - `node tools/v2shots.js <url> <outdir> [w h]` full-page scroll frames
  - `node tools/shotat.js <url> <out.png> <selector> [offset]` one section
  - `node tools/wake.js` hero with a mouse sweep
  - Add `#back` or `#front` to the URL to lock the token coin's face, for checking.

## Direction: "Struck in silver"
Argent means silver, and Litecoin is the silver to Bitcoin's gold. The mark is treated as a pressed silver coin: premium,
trustworthy, and a no-risk first DEX experience for long-time Litecoin holders. So:
- Heraldic palette: argent #EEF0F3 page, sable #0B0D10 chapters, one azure #3A5CFF accent. General Sans
  (Fontshare, free licence) + Geist Mono. No serif, none of their moonlit imagery.
- One hero idea (Lusion-style craft): a real-time three.js sheet of pressed-silver ARG coins (their mark, baked normal
  and proof-finish roughness maps, reeded edges, studio softbox lighting). A slow swell rolls through it, and the
  cursor cuts a wake that tilts coins into the light. A ghost cursor takes over when idle. It pauses offscreen.
- One travelling coin (`js/coin3d.js`): it flips from the A to its reverse ("84B ARG", rim legend) in the token section,
  then turns in the veARG chapter.
- A "try it" playground: a play-money constant-product swap with live price impact, a curve and the fee split.

## Files
`v2/index.html`, `v2/css/main.css`, `v2/js/{main,engine,coins,coin3d}.js`, `v2/vendor/` (GSAP, ScrollTrigger, Lenis copied
from the Midas vendor folder; three.js r185 copied from ForceX's installed node_modules; licences alongside).
No npm installs. Textures are in `v2/img/coin_*.png` and `edge_n.png`, made from `gen/mark.json` (traced from their mark).

## REAL vs UNCONFIRMED
REAL (from their docs, deck or app): 84B fixed supply / 1,000 per LTC, the allocation table, veARG 6-month lock, 30-day
renew, no exit penalty, hourly fee-based emissions, 90/10 fee split, creator pools up to 90%, Uniswap v2 / PancakeSwap v3
designs, immutable pools, Cantina review on GIGA, Argent Protect, the 5 testnet pairs, app URLs.
UNCONFIRMED (invented or derived by me; check before launch):
- (superseded in round 10: the team figure is now $850M+, from DefiLlama)
- "15% of all ARG allocated to LitVM" is the sum of the docs' LitVM strategic + foundation + stakers rows.
- The engine's fees/hour and shares are simulated, and labelled as such. The rebalance countdown runs to the top of each hour.
- The playground pool (1,000 zkLTC / 42,840 USDC) is illustrative and labelled. The Trade card uses the same maths.
- X link: x.com/Argent_DEX (assumed handle).
- The coin artwork (obverse A, reverse "84B ARG" + legend) is our design, not their brand.
- FAQ wording is mine (testnet tokens have no value; you only vote if you want to; no new ARG can be minted).

## Open questions for Louie
- Which X handle and which launch-date wording to use (mainnet date is TBC).
- Keep the azure accent, or go pure silver/sable?

## Round 7 (graphics rebuilt in Blender)
Louie's note: the graphics in chain / engine / veARG / Machine / native looked like different styles and not premium.
All five are now pre-rendered in Blender 5.2 (Cycles, CUDA, OIDN, AgX Punchy) from one kit, so they share materials,
lighting and camera language: satin white ceramic, brushed/proof silver, deep azure lacquer, clear glass, azure glow.
- Kit: `gen/kit/kit.py` (materials, lathe/coin/logo builders, studio rigs, render setup). One scene script per graphic:
  `chain.py` (ltc | litvm | argent), `engine_sprites.py`, `vearg.py`, `machine.py`, `native.py` (out | in).
- Pipeline: render RGBA frames -> `comp.py` composites onto the exact section colour -> `encode.sh` makes an H.264
  mp4 (bt709, faststart) plus a jpg poster in `v2/media/`. Pages use `<video autoplay muted loop playsinline>` with a
  soft radial mask so edges dissolve into the section.
- Engine stays live and data-driven: it draws Blender sprites (`v2/img/eng/plinth|coin_s|coin_f.webp`) rendered at
  the exact ortho angle the canvas uses, so stacks of any height layer perfectly.
- Coins now have real milled edges (geometry, `kit.coin_reeded`), not a bump texture.
- Hero: coins are solid bodies now (hard contact + soft damped bounce), they never pass through each other.
- Old real-time scene modules (`studio.js`, `set.js`, `scenes.js`) are no longer loaded; kept for reference.
- Re-render: `blender -b -P gen/kit/<scene>.py -- <args>` (usage line at the top of each script), then `encode.sh`.
UNCONFIRMED: veARG dial keys = 6 months of the lock (one per month) is my visual reading of the 6-month lock.
- Logo: the official Argent A (Louie saved it from their X, `~/Desktop/argent dex logo.jpg`) rebuilt as clean vector
  geometry in `gen/logo/build.py` -> `gen/logo/mark.svg` (now `v2/img/mark.svg`: nav, footer, loader, favicon),
  `mark_x.json` (coin face via `gen/obverse.py`, 3D icon via `gen/kit/logos.json`). The old traced A is in
  `gen/logo/mark_old.svg`. UNCONFIRMED: a vector file from Apex Labs would be better than our rebuild; ask for one.
- Coin face maps: `coin_n.png`/`coin_r.png` are for three.js (mirrored, as it samples them); `coin_n_bl.png` is for Blender.
- Coin front is now struck like the reverse (legend band, beads, stars, soft sunburst); the A is optically centred.
- Trust icons are refined inline SVG line drawings (same language as the pool diagram); the 3D stills in
  `v2/img/trust/` are unused but kept.
- Bundle: unused real-time 3D modules dropped and coin maps shipped as 1536 WebP: 17.5 MB -> 6.05 MB.
- TODO: og.jpg (social share image) still shows the old A; regenerate.

- **Round 15b (2026-12-28), his review of the film:** direction good; voice (house2) rejected; some words did not fit their scenes. He picked option 1 of five: `v_fenrir` in `vo2/d3/gen.py` (Chatterbox, Kokoro am_fenrir as reference). He then asked for the same voice in the other films. Headlines now stand on clear ground, no letters below the baseline sink into the floor, and those on the coin follow its rim. Film is 56 s; hits: `bed.py 13.243 44.743 56.14`. NEXT: his review, then Trade, Earn, Launch.

- **Round 16 (2026-12-28): Trade film remade.** He approved the main film ("i actually like it") and asked for the three card films in the same voice, Trade first; review it before starting Earn and Launch. New: `gen/film/trade.js` (scenes), script in `vo2/lines.py` (trade1 to trade9), voice `v_fenrir`, music `bed.py 13.305 38.505 49.95 bed_trade`, render `parts.sh trade gen/out/film16`. 50 s. Prices in it (84 USDC per zkLTC) are made up and labelled "Example price". Card loops on the page unchanged.

- **Trade music (2026-12-28):** he liked the film but found the music too dramatic. Three calm versions in "Argent Trade music options" on his Desktop, all Pixabay: 1 = 186328 Technology Chill (`soft_a`), 2 = 546253 Soft Technology Ambient Corporate (`soft_b`), 3 = 133249 Ambient Electronic (`soft_d`): HE PICKED THIS ONE, it is in the page. Cut by `vo2/d3/softbed.py`. After his pick, set it in `BEDW` in `mux.py` and use the same mood for Earn and Launch. The main film keeps its music.

- **Round 17 (2026-12-28): Earn and Launch films remade** in the Trade style, same voice (`v_fenrir`) and the same calm track (Pixabay 133249: `soft_earn`, `soft_launch`). Scenes: `gen/film/earn.js`, `gen/film/launch.js`, shared set pieces in `gen/film/common.js` (pool, stacks, swaps, closing logo; `trade.js` still carries its own copies). Scripts: `vo2/lines.py` (earn1 to 8, launch1 to 8). Render: `LAST=5 bash parts.sh <film> <out> 20 0 1 2 3 4 5` (films under 48 s have six pieces; LAST is the piece that runs to the end). Facts are from the docs: swap fee share, ARG emissions follow pool revenue, 6-month lock kept renewed, creator pool fee 1 to 5% and up to 90% to the creator. Simplified on purpose, UNCONFIRMED that Argent is happy with it: the films say "lock" and leave out the separate staking step; they say "Litecoin" for zkLTC. Old versions are in `gen/r15/` (not in git). No film uses the Mixkit track any more.
