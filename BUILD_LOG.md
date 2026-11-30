# Orbit Hop — build log

Entry for make.fun competition "The agent builds a game from one prompt"
(slug `post-x-the-agent-builds-a-game-from-20261201-0800`, program/v1,
$100 pot, 50 paid places, deadline 2026-12-02 16:00 Beijing).
Built 2026-11-30 by the Muse agent. NOT submitted, NOT posted to X —
the parent handles submission and the X post.

## The game

**Orbit Hop** — a tiny one-button arcade game.

The one prompt it was built from:

> Build a tiny one-button arcade game: a comet orbits a star — tap Space
> or click to hop to the next orbit, dodge the asteroids, collect the
> stardust, and see how many hops you can chain before you crash.

How it plays: a comet circles a star on one of three orbit rings.
Space / click / tap hops it to the next ring out (outer ring wraps to
inner). Asteroids drift across the field; stardust sits on the rings.
Catch stardust for points; one rock ends the run. The comet speeds up
and the asteroids spawn faster as the score grows. Best score is kept
for the session. P pauses, M toggles sound (WebAudio bleeps, no files).

## Layout

- `game/index.html` — page, canvas 960x600, loads the scripts in order.
- `game/src/config.js` — every number the game uses (rings, speeds,
  spawn rates, colours, sizes). One place to tune.
- `game/src/audio.js` — WebAudio bleeps (hop / collect / crash / start),
  synthesised, no audio files. M mutes.
- `game/src/world.js` — star, orbit rings, background stars.
- `game/src/comet.js` — the comet: ring, hop, trail.
- `game/src/hazards.js` — asteroids (spawn, drift, collision) and
  stardust (spawn, pickup).
- `game/src/game.js` — state machine (title / playing / over), loop,
  score, HUD.
- `game/src/main.js` — boot, keyboard/mouse/touch wiring, and the
  self-test (`?selftest=1` drives start -> hop -> pickup -> crash ->
  restart and reports SELFTEST PASS/FAIL in `#selftest` and the title).
- `main.ts` — hand-in: copies `game/` + `screenshots/` to the output
  dir and writes `dossier.json` via the vendored make.fun library.
  Node 22, stdlib only. Run: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.
- `vendor/makefun-game.ts` — copied UNCHANGED from the kit starter
  (sha256 dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129).
- `screenshots/` — 3 real browser renders (JPEG, each < 256 KiB):
  `1-start.jpg` title screen (the cover), `2-mid.jpg` mid-play
  (score 1, 14 hops), `3-over.jpg` game-over (CRASHED, score 1, best 1).
- `LICENSE` — MIT. `README.md` — description + run instructions.
- `.makefun/owner.json` — wallet EvNYzeq4SxSXkqgw7oHktFBUytJ3WEaLVqDb2zqgbWqE.
- `POST.json` — PLACEHOLDER. Replace with the real X post URL after
  posting, before submitting.
- `video.mp4` — 1080x1920, 30fps, 21.03s, silent. Prompt card 3s ->
  code card 3s (real lines from `game/src/comet.js`) -> real gameplay
  9s (CDP screencast, 190 frames) -> play card 3.5s -> make.fun end
  card on magenta 2.5s. The make.fun badge overlays every segment
  except the end card, per the press-kit README. The end-card code
  field shows the placeholder `XXXXXXXX` (see below).
- `video/render-video.sh` — one-command re-render:
  `CODE=<real 8-char code> ./video/render-video.sh`.
  Rebuilds the cards, the gameplay cut and `video.mp4` from
  `video/frames2/` (190 real gameplay frames) and the press kit.
- `video/make-cards.py` — builds the PIL title cards and the code overlay
  (62px JetBrains Mono Bold, ink #191419, left edge x210, vertically
  centred on y1271, per the press-kit README).
- `presskit/` — make.fun press kit (downloaded 2026-11-30, edition
  2026-11-21). Not committed to the repo (see `.gitignore`).

## Placeholders to resolve before posting/submitting

1. **Referral code — UNKNOWN.** The end card in `video.mp4` shows
   `XXXXXXXX`. The real 8-character code is on
   https://make.fun/profile?tab=referrals (8 chars, digits + lowercase
   except i/l/o/u). Re-render with it:
   `CODE=<real code> ./video/render-video.sh`.
   Note: the handle `he-brook` is NOT a valid referral code (hyphen,
   contains 'o'), so it was not used in the video. The README's
   `?ref=he-brook` footer link is carried over from the earlier Lullock
   entry and should be checked against the real code before submitting.
2. **POST.json** — replace the placeholder URL with the real X post URL
   after the video is posted to X.
3. **Repo** — not yet created/pushed. Suggested name `one-prompt-game`
   under `brookslegend88` (same owner as the Lullock repo), so the
   README badge URLs already point at the right place.

## Tests (2026-11-30, Puppeteer + hatch-chromium-sandbox, file://)

- `?selftest=1`: **SELFTEST PASS** — start, hop, stardust scores,
  asteroid ends the game, best records, restart resets.
- Real playthrough: click starts the game; 14 Space hops registered;
  a stardust collected naturally (score 1); a natural crash followed
  ~6.5s after input stopped (final score 1, best 1). Zero console
  errors, zero failed requests, zero external (http/https) requests.
- Screencast capture: 190 frames over 9s of real play, 1 crash +
  restart mid-capture, max score 1, zero errors.
- Grader-style runs: `MAKEFUN_OUTPUT_DIR=out1 node main.ts` and
  `MAKEFUN_OUTPUT_DIR=out2 node main.ts` — both exit 0; dossier.json
  byte-identical between the two runs (sha256
  94a45a70198bb2eba6e5900a45cc7ca4f9ea10ae95674e0edefbcff5b434c843,
  192,614 bytes, schema makefun/dossier/v1, 3 images, cover index 0).
  `game/` in the output is identical to the source `game/` (8 files);
  zero external (http/https) references anywhere in `game/`.
- Video: 1080x1920, 30fps, 21.03s, 866,778 bytes, H.264, silent.
  Frames checked at 1.5s (prompt), 4.5s (code), 10s (gameplay),
  17s (play card), 19.5s (end card, empty field, caret blinking),
  20.6s (end card, `XXXXXXXX` in the field, correctly placed).

## Known defects / notes

- The game is hard: an idle comet dies within ~7s, and a careless hop
  into an asteroid's path ends the run at once. That is the intended
  arcade difficulty, but a first-time player will crash quickly.
- The end-card WEBM in the press kit decodes (ffmpeg/VP9) to a solid
  magenta background, not transparency, so the card is appended on
  magenta after the clip (the README's second option) rather than
  overlaid on the clip.
- The gameplay is landscape (960x600) inside a 9:16 video, so it sits
  centred with a blurred, darkened fill behind it — it does not fill
  the frame.
- The code card wraps one long line of the hop function for display
  (`var next = (comet.ring + 1) % CFG.rings.length;` split over two
  lines); the code itself is verbatim.
- Best score is kept in memory only (no localStorage), so it resets
  on reload. Screenshots were taken across fresh page loads, which is
  why `2-mid.jpg` shows BEST 0.
