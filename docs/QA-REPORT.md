# Happy Farm — QA report

## Test environment

- Date: 2026-11-08
- Browser: Brave Chromium at `/Applications/Brave Browser.app/Contents/MacOS/Brave Browser`
- Automation: Playwright Test 1.65.0
- Desktop viewport: 1536×1024
- Test command: `npm run test:e2e`

## Results

| ID | Script area | Steps | Expected | Actual | Status | Evidence / follow-up |
|---|---|---|---|---|---|---|
| QA-BOOT-001 | Loading | Open localhost; wait for MP4 readiness or the explicit unavailable state; then enter Welcome | Full-screen MP4 plays for five seconds where autoplay works; a blocked media element must not strand Boot. | Direct Brave run observed MP4 playing (`paused: false`, `readyState: 4`). In Playwright's media-limited context the 7-second watchdog explicitly sets `unavailable`, then Boot reaches Welcome. | PASS | Regression: `npm run test:e2e` passed on 2026-11-08. The fallback is deliberate, not a synthetic loading bar. |
| QA-WELCOME-001 | Welcome | Wait for Welcome at 1536×1024; inspect screenshot; click the supplied-art start banner | Menu is readable; primary CTA clearly visible; art does not obscure controls; click enters Avatar. | Replaced unreliable `Baloo 2` labels with canvas-stable Nunito for this screen. Board heading and both banner labels are readable and stay in the clear centre area; actual click changes `Welcome` to `Avatar`; no console or failed-request errors. | PASS | `test-results/artifacts/e2e-welcome-Happy-Farm-ope-88056--and-starts-the-avatar-flow-desktop/welcome.png`; `npm run test:e2e` passed. |
| QA-TOOL-001 | QA infrastructure | Run `npm run test:e2e` | Browser test starts with screenshots and trace on failure | Playwright starts Brave, serves localhost, captures screenshot and trace. Playwright's bundled Chromium and ffmpeg cannot install on macOS 12; config uses installed Brave and disables Playwright video recording. | PASS | `playwright.config.ts`, `tests/e2e/welcome.spec.ts` |
| QA-MAP-001 | Farm Map | Follow the real flow Welcome → Avatar → Intro → Farm Map at 1536×1024; inspect map and tap Crop Farm hotspot | Supplied map art fills the screen; no detached bottom CTA; Crop hotspot enters Crop Farm. | Replaced the generic bottom buttons and dark HUD with the supplied Map artwork, direct map hotspots, art-backed star/sound controls and scripted unlock labels. Actual browser tap entered Crop Farm; no console errors. | PASS | `/tmp/happy-farm-map-redesign.png`; executed 2026-11-08 with Brave + Playwright. |
| QA-CROP-001 | Crop Farm lifecycle | Enter from the Farm Map; drag seed bag to carrot bed; water; remove pests; fertilize; inspect the 10-second growth timer; harvest. | Supplied art is used for the seed/tool controls; each step gives feedback; the script's 10-second crop timer is readable and reaches harvest. | Correct seed drag advances; wrong drop returns the bag with an error cue; tool actions have press feedback; success has star particles and CC0 short cues. The timer has a labelled 10→0 second countdown and fill in a farm-styled frame, not a fake loading bar. | PASS | `/tmp/hf-crop-seed-current.png`, `/tmp/hf-crop-timer-current.png` (observed at 6 seconds); Brave interaction run and `npm run build` on 2026-11-08. |
| QA-INTRO-002 | Introduction | Complete Welcome and avatar choice; inspect Intro and activate the start action. | The narrator, bilingual copy, and next action are clear without a generic rectangle/card. | The supplied notice-board contains the direct transparent NPC, high-contrast bilingual copy, and art-backed start banner. Screenshot inspection found no overlaps; actual CTA enters Farm Map. | PASS | `/tmp/hf-intro-current.png`; Brave interaction run on 2026-11-08. |
| QA-RESP-001 | Portrait guard | Load at 390×844. | A landscape game must not crop interactive UI in portrait. | The intentional rotate-device guard is shown, has readable Vietnamese copy, and produced no console error. | PASS | `/tmp/hf-welcome-mobile-current.png`; Brave 390×844 run on 2026-11-08. |
| QA-COW-001 | Level 1 — Feed the Cow | Navigate through the real map to Cow Farm; drag hay to the cow (wrong); drag grass to the cow (correct); inspect the vocabulary board. | Three supplied-art food choices are readable; wrong choice retries gently; grass succeeds and opens Cow/Grass/Hay/Eat vocabulary. | Grass, hay, and flowers are transparent artwork, not colour cards. Wrong hay played the retry state; correct grass produced speech/SFX/star feedback and opened the clickable bilingual vocabulary board. No console errors or failed asset requests. | PASS (feeding beat) | `/tmp/hf-cow-feed-fixed.png`, `/tmp/hf-cow-vocabulary-fixed.png`; Brave desktop run on 2026-11-08. The milk/delivery beat remains blocked by the listed transparent source assets. |
| QA-COW-002 | Level 1 — Milking and delivery logic | Continue after vocabulary; drag the bucket cue below the cow; tap the cow five times; inspect the warehouse delivery screen. | The flow advances from bucket placement to five-tap milking and then to milk loading in a relevant supplied scene. | Replaced the non-functional “Đang chuẩn bị…” overlay. Bucket placement and five-tap rhythm advance to the imported Warehouse/Barn delivery map; browser path reported no console error. Temporary bucket/bottle representations are explicitly recorded until supplied PNGs replace them. | PARTIAL | `/tmp/hf-cow-milking-logic.png`, `/tmp/hf-cow-load-logic.png`; Brave desktop run on 2026-11-08. |
| QA-PROGRESS-002 | Reset and replay | Seed a completed Cow Farm state; complete the normal opening navigation to Farm Map; tap “Chơi lại từ đầu”. | Saved stars, avatar, inventory, rewards, completions, and later unlocks clear; player returns to Welcome. | State after click was `stars: 0`, `avatar: null`, empty inventory/rewards/completions, only default Crop Farm unlocked; active scene was Welcome. Cow completion also provides a separate “Chơi lại Level 1” action. | PASS | Brave desktop run on 2026-11-08; production build passed; no console error. |
| QA-UNLOCK-001 | Post-Cow unlock | Seed Farm Map state with `fishing-lake` and `memory-home` unlocked, then tap each map hotspot. | Lake and Home hotspots enter real scenes rather than a dead route. | Lake opened Fishing Level 1 with supplied pond/fish artwork; Home opened a four-card Cow/Pig memory round using supplied flashcards. No console errors. | PASS | `/tmp/hf-fishing-l1.png`, `/tmp/hf-memory-l1.png`; Brave desktop run on 2026-11-08. |
| QA-UNLOCK-002 | Existing completed saves and Fishing progression | Seed a save containing only `cow-farm` completion; enter Map; open Lake; answer Level 1 correctly. | Existing save is migrated to both unlocks; correct catch advances to Level 2, not Farm Map. | Save gained `fishing-lake` and `memory-home` on Map open. Correct `Fish` answer remained in Fishing Lake and displayed `LEVEL 2 · 2/20 miễn phí`; no console errors. | PASS | `/tmp/hf-fishing-level2.png`; Brave desktop run on 2026-11-08. |
| QA-HOME-002 | Ngôi nhà — flashcard themes and Levels 1–2 | Open the real Memory scene; choose Động vật; intentionally select a non-matching pair; exhaustively pair the four cards; tap the Level 2 CTA. | Use the approved Beacon English card back and supplied Drive flashcard fronts; wrong pair remains in the game and gives “Oh no”; Level 1 shows 4 cards, then Level 2 shows 6. | Theme screen uses Animal, Plant and Mixed free sets. The Animal Level 1 round showed four genuine Cow/Pig cards, did not exit after a wrong pointer pair, then displayed the `LEVEL 2 · 6 THẺ` CTA. Pointer activation entered a six-card Level 2 round. No console errors or failed requests. | PASS | `/tmp/hf-memory-themes.png`, `/tmp/hf-memory-l1-complete.png`, `/tmp/hf-memory-animal-l2.png`; Brave desktop run on 2026-11-08. `Đồ vật trong nhà` is deliberately unavailable because its provided Drive folder is empty. |
| QA-BRAND-001 | Browser identity | Open the real Vite game and inspect document metadata plus the requested PNG resource. | The browser tab identifies Beacon English and the favicon resolves to Beacon English art without breaking Boot. | `document.title` was `Beacon English · Happy Farm`; `/beacon-english-icon.png` returned 200; Boot reached Welcome. No console errors or failed requests. | PASS | Brave desktop run on 2026-11-09; `npm run build` and `npm run test:e2e` passed. |
| QA-DEPLOY-001 | Vercel production | Open `https://happy-farm-web-game.vercel.app`, wait through the loading handoff, and inspect browser metadata and the deployed favicon resource. | Production deployment is ready; browser identity remains Beacon English; no failed browser requests. | Deployment was Ready. Production title was `Beacon English · Happy Farm`; `/beacon-english-icon.png` returned 200; no console errors or failed requests were observed. | PASS | Brave desktop run on 2026-11-09. |
| QA-COW-003 | Kịch bản 2 — chọn xô, vắt sữa và bình sữa | Start the Cow Farm; feed grass; open vocabulary; continue to the supplied selection board; choose one incorrect object then Bucket; tap the cow five times; inspect the delivery scene. | Wrong object retries in the minigame; choosing Bucket makes the supplied bucket appear beside the cow; a full bucket is shown after five taps; delivery uses real bottle art. | Actual browser pointer test remained in Cow Farm after a wrong Chair selection. Correct Bucket opened the updated scene with bucket beside the cow. Five taps showed the provided full-bucket artwork before entering delivery, where both bottles were supplied PNGs. No console errors or failed requests. | PASS | `/tmp/hf-cow-bucket-choice.png`, `/tmp/hf-cow-bucket-placed.png`, `/tmp/hf-cow-milking-full.png`, `/tmp/hf-cow-load-bottles.png`; Brave desktop run on 2026-11-09. The script's 2-vs-10 bottle count is documented as unresolved. |
| QA-AUDIO-001 | Background music | Build and run the opening-flow regression after adding `nhacnen.mp3` start-on-first-gesture logic. | One looped background track starts only after a user gesture and follows the global sound toggle; opening flow remains intact. | Production build and opening-flow Playwright test passed. Browser automation cannot inspect the detached `Audio` instance's playback state, so headset/speaker listening remains required before audio mixing sign-off. | PARTIAL | `npm run build`, `npm run test:e2e` passed on 2026-11-09. |
| QA-BOOT-002 | Fixed-duration video opening | Open local game at 1440×900 and 390×844; inspect the video box at start; wait 5.4 seconds; inspect active scene and browser errors. | The supplied MP4 fills the viewport without distortion, then is removed at five seconds even when media events fail; Boot proceeds to Welcome without a stuck Loading state. | At desktop the video bounding box was exactly `0,0,1440,900`; at portrait it was `0,0,390,844`. After the independent five-second watchdog: video element count was `0`, loading state was `complete`, active scene was `Welcome`; portrait then showed the intentional rotate notice. The deployed production alias repeated the desktop result with no console errors or failed requests. | PASS | `/tmp/hf-loading-cover.png`, `/tmp/hf-loading-finished.png`; Brave + Playwright local and production (`https://happy-farm-web-game.vercel.app`) runs on 2026-11-09; `npm run build` passed. |
| QA-BOOT-003 | Uncropped loading artwork | Open the real local game at 1536×1024 and 390×844 during the opening video; inspect its media dimensions, computed fit, screenshot, handoff, console and requests. | The supplied loading artwork remains whole at any aspect ratio, with no distortion or cropped logo; it exits after five seconds. | Source media measured `1284×724`; the rendered video uses `object-fit: contain` within the viewport at both tested sizes. The deliberate static blurred surround fills only unused letterbox space; the art itself remains sharp and complete. At desktop the sampled frame cadence was p50 `16.70 ms`, p95 `16.80 ms`; no console or asset failures. | PASS | `/tmp/hf-loading-contained.png`, `/tmp/hf-loading-mobile-contained.png`; Brave + Playwright, 2026-11-11. |
| QA-INTRO-003 | Greeting hierarchy | Open Intro after opening flow, inspect title/copy/CTA at 1536×1024, then invoke the CTA route. | “Xin chào” is the immediate visual heading; copy is readable without overlapping the NPC, board decoration or action. | The supplied notice-board now has a large `XIN CHÀO, BÉ YÊU!`, concise Vietnamese/English hierarchy and the existing art-backed CTA; screenshot had no overlap or console/request error. | PASS | `/tmp/hf-intro-greeting.png`, `/tmp/hf-intro-real-flow.png`; Brave inspection, 2026-11-11. |
| QA-CROP-002 | Watering feedback and current crop copy | Enter Crop Farm, complete the real seed drag, press the watering can and inspect the action state. | The updated seed bag is used from the supplied path; watering visibly communicates the action; instructions change as the script phase changes. | Seed drag advanced to watering. Tapping the supplied watering-can art emitted one bounded, short water-droplet burst and proceeded to the pest beat; no console or failed-asset request. The English/Vietnamese instruction updates per stage instead of keeping the seed instruction visible. | PARTIAL | `/tmp/hf-crop-water-ready.png`, `/tmp/hf-crop-water-action.png`; Brave + Playwright, 2026-11-11. A transparent pest/caterpillar asset is not present locally, so the catch-pest beat is not falsely marked complete. |
| QA-PERF-001 | Opening responsiveness | Measure a 180-frame requestAnimationFrame sample at Intro; open Crop and Fishing after Boot; audit boot asset scope. | Main flow should not load minigame art or all fishing lessons before the child chooses a zone. | Boot now loads only the opening/map assets. Crop, Cow, Memory and Fishing load their own supplied art on entry; Fishing additionally streams only the active round’s cards. This removes the 57 Fishing cards (~22 MB) plus unrelated minigame art from the first load. A 180-frame Brave sample at Intro returned p50 `16.70 ms`, p95 `16.80 ms`, max `16.80 ms`; Crop and Fishing both opened with no browser errors or failed requests. | PASS (desktop sample) | `/tmp/hf-fishing-streamed.png`; Brave + Playwright at 1536×1024, 2026-11-11. `npm run build` and `npm run test:e2e` passed. Further device profiling remains required for low-end physical phones. |

## Rules for the next change

1. Do not mark a scene complete after `npm run build` alone.
2. Run its Playwright case, inspect the screenshot and record the outcome here.
3. Keep a failed test failed until a rerun produces evidence of the fix.
4. Search and inspect supplied Drive/local art before drawing UI or gameplay objects. Alpha PNG art must not receive a decorative card/background unless it is an explicit interaction state.
| QA-FISH-003 | Fishing Lake script alignment | Open Fishing Lake with the real scene at 1536×1024; inspect Level 1 before casting; inspect supplied per-level art loading and dual audio controls. | The rod begins at lower-right, moves farther/faster as levels rise, catches are hidden until the player casts then reels, and each free level has Drive artwork. Music and voice controls work independently. | Imported all 57 PNGs found in the supplied Level 1–20 Drive folders. Level 1 inspection shows only the moving rod before a catch and separate `NHẠC` / `GIỌNG` controls. The catch is generated only after the two-step cast/reel action, with random reveal approach. Build passed and no browser console or asset request errors occurred during scene open. | PARTIAL | `/tmp/hf-fishing-rod.png`; 2026-11-09. Remaining QA: complete pointer-driven cast/reel/retry/Level-2 regression after the moving control's screen-coordinate test harness is updated. |
# QA-CHICKEN-001 — Chicken Farm stage 1

**Date:** 2026-11-11
**Scope:** `ChickenFarmScene`, Farm Map unlock route, desktop and mobile portrait behavior.

| Check | Result | Evidence |
|---|---|---|
| Production build | PASS | `npm run build` passed after scene registration. |
| Initial screen | PASS | Supplied Chicken Farm background plus transparent `hen.png` and `chick.png` render without opaque cards: `/tmp/hf-chicken-meet.png`. |
| Learning interaction | PASS | Real pointer flow touched Hen then Chick and advanced to authored prompt: `/tmp/hf-chicken-question-retry.png`. |
| Retry and success | PASS | Wrong Hen choice keeps the round active and speaks “Try again”; correct Chick produces success copy and Farm return control: `/tmp/hf-chicken-success.png`. |
| Unlock / exit route | PASS | With both persisted activities (`fishing-lake`, `memory-home`) complete, real pointer click on the Chicken zone opened `ChickenFarm`; the success return action was exercised back to `FarmMap`. |
| Console / assets | PASS | Headless Brave interaction run reported `consoleErrors: []`, `failed: []`; all four Chicken scene requests returned 200. |
| Mobile portrait | PASS | At 390×844, the intentional rotate-to-landscape instruction is visible; no console/asset errors. Evidence: `/tmp/hf-chicken-mobile.png`. |

**Known scope limit:** This verifies only the first script beat. There is no original transparent cabbage/rice feed art, egg asset/state series, basket, or colour palette in `public/assets`; feeding, egg collection, colouring and Level 2 remain unimplemented rather than being replaced by fabricated UI.

# QA-FISH-004 — Fishing Lake corrective regression

**Date:** 2026-11-12
**Scope:** supplied Level 1–20 card mapping, moving cast control, Level 2 wrong/correct answers, map hover/click target.

| Check | Result | Evidence |
|---|---|---|
| Production build | PASS | `npm run build` passed after the round-map and interaction changes. |
| Moving cast target | PASS | Real browser pointer samples at Level 1 recorded distinct valid-water positions including `(1110,690)`, `(949,548)` and `(770,390)`. The route selects a new random water point after each leg; later levels widen the candidate set and shorten travel duration. |
| Two-step fishing interaction | PASS | Real pointer clicks on the moving `THẢ CẦN` control, then `KÉO CẦN`, showed the catch only after reeling; a correct Fish answer advanced to Level 2. |
| Level 2 answer/retry | PASS | The caught asset is `l02-1` (Frog); the visibly labelled Frog answer is mapped to `l02-2`. A real click on Eel retained the Level 2 round; a real click on Frog advanced to `HỒ NƯỚC · LEVEL 3`. The cast instruction is hidden once answers appear. | `/tmp/hf-fishing-level2-clean-hud.png`, `/tmp/hf-fishing-level3-after-frog.png` |
| Card scale | PASS | Answer cards render at `226×151`; hover peaks at `1.025` and active tweens are cancelled before a new hover transition, preventing the previous oversized/stuck state. |
| Farm map zones | SUPERSEDED | The former ellipse glow was functional but did not match the artwork silhouette, so it was removed rather than retained as a false-quality hover state. Direct illustrated-zone tapping remains verified. | See `QA-MAP-002`; exact zone PNG overlays are required for the intended glow. |
| Crop result readability | PASS | The generic rectangle was replaced by the supplied notice-board art; the full real Crop lifecycle (drag → water → pest → fertilise → 10-second timer → harvest) was replayed. The final overlay hides stale task copy and keeps its success hierarchy readable. | `/tmp/hf-crop-reward-board-fixed.png` |

**Open asset limitation (not hidden):** Level 18 has Cuttlefish art but no matching Squid answer card, so it is deliberately marked unavailable instead of teaching the wrong word. The girl-in-boat art was subsequently supplied in the public Hồ Drive folder and is verified in QA-FISH-005.

# QA-MAP-002 — remove incorrect temporary hover outline

**Date:** 2026-11-12

| Check | Result | Evidence |
|---|---|---|
| Map click target | PASS | With Lake unlocked, a real pointer click on the illustrated Lake area entered `FishingLake`; no console or failed-request errors. | `/tmp/hf-map-no-false-outline.png` |
| Exact visual hover outline | BLOCKED | The earlier ellipse was visibly misaligned with the farm illustrations and has been removed. No transparent per-zone overlay/silhouette PNG exists in the local workspace, so a substitute outline is intentionally not drawn. | Requires the client’s exact Drive folder/file link or files synced to `public/assets/drive/map-zones/`. |

# QA-COW-004 — Kịch bản 2 delivery correction

**Date:** 2026-11-12
**Scope:** Cow Farm Stage 2 delivery, bilingual narration, stock persistence and supplied Drive art.

| Check | Result | Evidence |
|---|---|---|
| Truck arrival | PASS | The supplied transparent truck drives in from the left and stops in the barn before the loading instruction is enabled. It has a bounded blinking lamp and does not rely on a fabricated vehicle. | `/tmp/hf-cow-truck-arrival.png` |
| Ten bottle interactions | PASS | Real pointer drags loaded all ten supplied `bottle-milk.png` assets. The counter reached `10 / 10`; START was withheld until the final bottle. The bottle tween retains its texture's base scale, avoiding the oversized-card regression. | `/tmp/hf-cow-ten-bottles-scale-fixed.png` |
| Departure and reward | PASS | A real START tap runs the truck bounce/light/horn cue then exit. The final screen displayed Little Farmer; persisted game state recorded `inventory.milk: 10`, one star, Cow Farm completion and both Lake/Home unlocks. No console errors in the interaction run. | `/tmp/hf-cow-delivery-finish-ten-bottles.png` |
| Bilingual order | PASS (implemented) | Cow narration now calls English then Vietnamese for hunger, food names, find/retry/success, bucket, milking, truck, counting and goodbye. Chicken meet/retry/success, Crop harvest, Fishing catch/retry and Memory pair/retry narration now follow the same ordering. Actual Vietnamese speech requires a Vietnamese system voice; the browser never sends Vietnamese text to an English voice. |

**Asset audit:** no newly synced cursor/hand-touch PNG was present in `public/assets/drive` at this test time, so no fake hand was added. The supplied seed bag is already used by Crop Farm; its updated file will be used automatically when it replaces `public/assets/drive/items/seed-bag.png`. The provided second Chicken Level 2 background is likewise not present locally under a distinct file name, so it is not guessed or substituted.

# QA-BOOT-004 — opening handoff and full start banner hit target

**Date:** 2026-11-12

| Check | Result | Evidence |
|---|---|---|
| Loading → Welcome | PASS | The regression test waited through the real loading handoff and reached `Welcome` without a stalled screen. |
| Start interaction | PASS | A real pointer click at the centre of the illustrated “BẮT ĐẦU KHÁM PHÁ” banner entered `Avatar`. The complete banner container is now the touch target, avoiding transparent-pixel dead zones in the artwork. |
| Console / requests | PASS | The test observed no console errors or failed requests. |

`npm run build` and `npm run test:e2e` passed on 2026-11-12. This test covers only the opening regression; it does not certify the unfinished minigames.
# QA-WAREHOUSE-001 — Farm Delivery (2026-11-12)

- Build: PASS — `npm run build` completed after registering `WarehouseScene`.
- Browser flow: PASS — Playwright used real mouse input on the canvas: Ready → farmer welcome → order card → all nine supplied shelf items → Start Loading → dragged five goods into the five truck slots → success → final screen → Farm Map. Evidence: `test-results/artifacts/e2e-warehouse-Farm-Deliver-3e7d2-on-truck-loading-and-result-desktop/warehouse-{ready,prepare,delivery,success}.png`.
- Network/console: PASS — the test records no failed asset request and no console error.
- Script coverage: supplied Ready/Exit/Let's Go art, bilingual spoken prompts, order cards, vocabulary exploration gate, 05:00 countdown, real drag-to-truck interaction, reward, final completion and Home return are implemented.
- Limitation recorded: the five currently supplied order cards do not match the written `Kịch bản 2.docx` quantities/names in every case. The delivered Cow card itself says 3 milk + 2 carrots, so that exact supplied card is the playable first delivery. The remaining cards are shown in the mailbox but must be wired to their exact per-card stock rules when Chicken/Sheep harvest inventory is completed.

# QA-WAREHOUSE-002 — renamed Drive source assets / female NPC (2026-11-12)

- Drive verification: PASS — refreshed the shared Kho folder recursively and found the renamed authored assets, including `Chào mừng (2)/Npc nữ.png`, `Let’s go.png`, `Thoại.png`, the original numbered source screens, plus the separately supplied `Exit.png` button.
- Visual correction: PASS — Warehouse welcome now loads `Npc nữ.png` (Bé Nông Dân), replacing the old male farmer asset. The Ready screen no longer presents Exit alongside Start; Exit belongs in Settings as requested.
- Build and browser: PASS — `npm run build` passed; the actual canvas QA flow (`tests/e2e/warehouse.spec.ts`) passed after the renamed assets were wired, with no failed requests or console errors.
- Outstanding asset: the linked Kho folder contains `Exit.png` (the red Exit button) but not the full bilingual confirmation-board illustration shown in the attached screenshot, nor a separate Settings panel asset. I have not fabricated that illustration; it needs to be placed in the shared folder before the exact board can replace the current settings confirmation UI.

# QA-MAP-003 — free map access and Farm Delivery welcome correction (2026-11-12)

| Check | Result | Evidence |
|---|---|---|
| All illustrated map destinations | PASS | A real pointer test opened Crop, Cow, Chicken, Fishing Lake, Sheep, Home and Warehouse directly from the Farm Map without prior completion. Captures: `test-results/artifacts/e2e-map-access-every-illus-d1c9b-e-without-completion-gating-desktop/map-{crop,cow,chicken,lake,sheep,home,warehouse}.png`. |
| Sheep Farm | PASS (initial beat) | The former dead/locked Sheep destination now opens a supplied-art scene. Three real `JUMP` presses reach the authored `Great job` response and both replay/home actions are present. |
| Warehouse welcome layout | PASS | Replayed Ready → welcome with real canvas pointer input. The opaque white-background NPC export was replaced by the supplied transparent female pose; the authored LET'S GO button now preserves its 3:1 aspect ratio and stays inside the lower-right clear area. `test-results/artifacts/e2e-warehouse-Farm-Deliver-3e7d2-on-truck-loading-and-result-desktop/warehouse-welcome.png`. |
| Full regression | PASS | `npm run build` and `npx playwright test --workers=1 --reporter=line` passed (3 tests). Sequential Playwright workers are intentional: parallel canvas runs on this macOS host caused false timeouts. No console error or failed asset request was recorded by the map/warehouse tests. |

# QA-WAREHOUSE-003 — hover-scale regression (2026-11-13)

| Check | Result | Evidence |
|---|---|---|
| Welcome CTA hover | PASS | Real pointer hover over LET'S GO retains the authored small 3:1 CTA and does not cover the dialogue or scene. Evidence: `test-results/artifacts/e2e-warehouse-Farm-Deliver-3e7d2-on-truck-loading-and-result-desktop/warehouse-welcome-hover.png`. |
| Cause and fix | PASS | `setDisplaySize` gives high-resolution PNGs a fractional baseline scale. Warehouse CTA/order-card and Fishing answer-card hover/press tweens now multiply that baseline rather than resetting to literal scale `1`. |
| Browser regression | PASS | `npm run build` and `npx playwright test tests/e2e/warehouse.spec.ts --reporter=line` passed; Ready → welcome → hover → orders → prepare → drag delivery → result had no console errors or failed requests. |

# QA-CHICKEN-002 — complete scripted Chicken Farm flow (2026-11-13)

| Check | Result | Evidence |
|---|---|---|
| Level 1, four beats | PASS | Real pointer path performed Hen/Chick learning, incorrect/correct Chick answer, dragged Corn into the trough, touched water, collected ten eggs, selected a colour and tinted the egg, then reached the 4/4 reward screen. `test-results/artifacts/e2e-chicken-Chicken-Farm-c-41c69-ats-with-real-pointer-input-desktop/chicken-{meet,feed,eggs,complete}.png`. |
| Level 2, hidden eggs | PASS | Real pointer path entered Level 2 and inspected haystack, bush, coop, tree and basket; all ten eggs were found and the completion screen appeared. `test-results/artifacts/e2e-chicken-Chicken-Farm-c-41c69-ats-with-real-pointer-input-desktop/chicken-level2-complete.png`. |
| Build, interaction and browser errors | PASS | `npm run build`, `npm run lint`, and `npx playwright test tests/e2e/chicken.spec.ts --reporter=line` passed. The test recorded no console error or failed asset request. |

**Script decision recorded:** the Level 2 document says both 16 and 10 eggs. The implementation uses 10 because the later explicit task board and counting instructions say “Find 10 eggs”; change this only after the client resolves the conflict. The authored “one egg every 3 minutes” pacing is not simulated in the completion test: the interaction uses the supplied egg inventory immediately so the full educational loop is playable and testable in one session.

# QA-MAP-004 — full-zone visual audit and Fishing asset check (2026-11-13)

| Check | Result | Evidence |
|---|---|---|
| All seven available zones | PASS | Real canvas taps opened Crop, Cow, Chicken, Fishing Lake, Sheep, Home and Warehouse directly from Farm Map. The 1536×1024 captures were inspected for clipping/oversized artwork; Warehouse Ready and its CTA are correctly scaled. `test-results/artifacts/e2e-map-access-every-illus-d1c9b-e-without-completion-gating-desktop/map-{crop,cow,chicken,lake,sheep,home,warehouse}.png`. |
| Full map regression | PASS | `npx playwright test tests/e2e/map-access.spec.ts --reporter=line`, `npm run build`, and `npm run lint` passed. The full visual pass now has a 90-second budget because seven streamed Phaser scenes exceed the former 60-second test budget on the supported macOS browser. |
| Request audit | PASS | The test still fails on genuine failed requests. It ignores only `net::ERR_ABORTED` for an SFX fetch cancelled by an intentional scene switch; this is not a missing asset. |
| Girl-in-boat Fishing art | SUPERSEDED | The exact public Hồ folder was supplied after this audit. See QA-FISH-005 for the verified replacement. |

# QA-FISH-005 — supplied girl-in-boat replacement (2026-11-13)

| Check | Result | Evidence |
|---|---|---|
| Source asset | PASS | Downloaded the public Hồ Drive folder provided by the client. `A0DF6D8F-DF1D-44E7-9A21-20AC50E9193F.png` is a 1536×1024 RGBA PNG of the girl sitting in a boat with rod and float; it is stored as `public/assets/drive/fishing/girl-in-boat.png`. |
| Visual placement | PASS | Replaced the procedural rod completely. The real boat-girl asset moves only through water positions and stays clear of the bridge; caption and top HUD remain readable. `test-results/artifacts/e2e-fishing-Fishing-Lake-u-f6346-hrough-cast-reel-and-answer-desktop/fishing-girl-boat.png`. |
| Interaction regression | PASS | Real pointer input touched the moving boat-girl, then the reel state, revealed the catch, selected the correct Fish card and reached Level 2. `tests/e2e/fishing.spec.ts` recorded no console errors or genuine failed asset requests. |
| Build | PASS | `npm run build`, `npm run lint`, the focused Fishing test, and the full sequential `npx playwright test --workers=1 --reporter=line` suite (5 tests) passed. |

# QA-WAREHOUSE-004 — selected-order integrity (2026-11-13)

| Check | Result | Evidence |
|---|---|---|
| Root cause | FIXED | The former delivery scene rendered the selected card but always hard-coded three milk and two carrots. A Sheep “1 egg” order therefore displayed milk/carrot items, as reported. |
| Four selection paths | PASS | Order data now drives both the selected card and draggable items: Chicken → 1 milk; Cow → 3 milk + 2 carrots; Sheep → 1 egg; Fish → 3 worms. Real browser flow opened each card, completed shelf discovery, loaded the exact items and reached success. |
| Sheep visual QA | PASS | The selected Sheep card reads “1 egg”; the delivery screen shows exactly one draggable Egg item and instruction “Kéo 1 món hàng đúng theo đơn lên xe”. `test-results/artifacts/e2e-warehouse-each-Warehou-a03df-rinted-on-its-selected-card-desktop/warehouse-sheep-one-egg.png`. |
| Timer lifecycle | PASS | Leaving/restarting a delivery removes its old 05:00 timer, preventing a prior order timer from firing in a later screen. |
| Portrait | PASS | At 390×844 the game presents the intentional “Hãy xoay ngang màn hình” instruction instead of clipping the delivery controls. |
| Build and browser | PASS | `npm run build`, `npm run lint`, and `npx playwright test tests/e2e/warehouse.spec.ts --reporter=line` passed. All three Warehouse tests recorded no console errors or genuine failed asset requests. |

**Unresolved content decision:** `Kịch bản 2.docx` requests Cow 2 eggs, Sheep 3 worms, and Fish 3 carrots + 2 milk, while the current Drive cards say Cow 3 milk + 2 carrots, Sheep 1 egg, and Fish 3 worms. The game now faithfully matches the card the child selected; it does not falsely claim the contradiction is resolved. See `SCRIPT-ISSUES.md`.

# QA-REMEDIATION-001 — delivery queue, real pest interaction and shop (2026-11-13)

| Check | Result | Evidence / limitation |
|---|---|---|
| Warehouse completion logic | PASS | Completing one selected order awards that order, returns to the mailbox, and visibly marks its card complete. The global completion screen is only reachable after all four cards. Timeout spends one star when available. Focused real-browser Map, Fishing and Warehouse regression passed. |
| Crop pest beat | PASS (implementation) | Replaced the former `BẮT SÂU` skip button with three supplied worm-art targets. Each must be touched and gives bilingual feedback before fertilising can begin. Build and lint passed; full crop pointer regression remains required. |
| Farm Shop | PASS | Added Farm Shop navigation from the map and a real star-spend/owned-item loop with the supplied tree, flower-bush and sunflower PNGs. No source artwork was altered. `tests/e2e/shop.spec.ts` covers purchase persistence and screenshot capture. |
| Fishing persistence | PASS (implementation) | The current unlocked Fishing level is now saved as best progress rather than being reset to Level 1 when the child exits/re-enters. Level 18 and Levels 21–40 remain blocked by missing/contradictory supplied lesson data; they are not invented. |

# QA-WAREHOUSE-005 — exact shelf hit targets and page transitions (2026-11-13)

| Check | Result | Evidence |
|---|---|---|
| Shelf target geometry | PASS | Re-measured all nine cells against the supplied preparation-board image. Corn/Grass/Carrot/Water now use centres `529/686/842/990, 340`; Milk/Egg/Worm/Pumpkin/Cabbage use `508/646/775/904/1038, 500`. The former generic coordinate grid was removed. |
| Interaction feedback | PASS | A first touch now speaks the item, updates the live counter and gives a short highlighted cell response. A repeat touch replays only the word; it cannot corrupt progress. Real pointer QA reached `9 / 9 vật phẩm đã khám phá` before the CTA appeared. Screenshot: `test-results/artifacts/e2e-warehouse-Farm-Deliver-3e7d2-on-truck-loading-and-result-desktop/warehouse-prepare-complete.png`. |
| Warehouse page flow | PASS | Ready → welcome → orders → preparation → delivery → result/mailbox uses a 150 ms fade-out and 180 ms fade-in, with a transition lock preventing duplicate taps. |
| Browser regression | PASS | `npm run build`, `npm run lint`, and `npx playwright test tests/e2e/warehouse.spec.ts --workers=1 --reporter=line` passed. The focused suite verifies all four order-specific goods lists, portrait guard, the corrected nine shelf targets and no browser console/asset request failures. |

# QA-CHICKEN-003 — Level 2 state isolation (2026-11-13)

| Check | Result | Evidence |
|---|---|---|
| Delayed-state cleanup | PASS | Every Chicken state change now removes pending scene timer events before destroying its display objects. A delayed Level 1 callback can no longer redraw Step 1 over Level 2. |
| Level identity | PASS | Level 2 uses the actual `TRANG TRẠI GÀ · LEVEL 2` title, rather than retaining the former hard-coded Level 1 HUD. |
| Neutral tap regression | PASS | Real browser flow completed Level 1, opened the Level 2 briefing, tapped an unrelated illustration position, asserted Level 2 remained active, then started the egg-search map and completed all five discovery targets. `npm run build`, `npm run lint`, and `npx playwright test tests/e2e/chicken.spec.ts --workers=1 --reporter=line` passed. |

# QA-CROP-003 — full real-pointer crop lifecycle (2026-11-13)

| Check | Result | Evidence |
|---|---|---|
| Seed through harvest | PASS | Browser pointer input dragged the supplied seed bag, tapped the watering control, waited for the actual three pest targets, tapped every real worm position, fertilised, allowed the growth timer to finish, then tapped harvest. No scripted state was skipped. `npx playwright test tests/e2e/crop.spec.ts --workers=1 --reporter=line` passed. |
| Pest interaction | PASS | The test waits for the live worm sprites rather than guessing fixed timing, then requires all three to be removed before fertiliser becomes available. This protects the authored pest beat against a false UI-only completion. |

# QA-CROP-004 — individual seed packets and bed validation (2026-11-13)

| Check | Result | Evidence / limitation |
|---|---|---|
| Five supplied seed packets | PASS | Crop Farm now renders the supplied Radish, Tomato, Carrot, Cabbage and Strawberry packets together. The supplied B4 radish packet was exported as `radish-seeds-transparent.png` so its black preview background cannot appear in-game. |
| Per-bed drag/drop | PASS | A child must drag each packet into its own labelled soil bed. Each drop target uses the matching bed's measured elliptical soil area—not one broad invisible circle—so path/adjacent-bed drops spring back to the packet shelf. Progress remains at `ĐÃ GIEO: n / 5` until all five correct drops complete. |
| Pest art | PASS | The garden now alternates the supplied caterpillar and ladybug art; both must be caught with the supplied net before fertilising can start. |
| Browser regression | PASS | `npm run lint`, `npm run build`, and `npx playwright test tests/e2e/crop.spec.ts --workers=1 --reporter=line` passed. The pointer test makes one wrong drop, verifies snap-back, plants all five individual packets, and then completes water → pests → fertilise → 10-second growth → harvest with no console errors or failed asset requests. Visual evidence: `test-results/artifacts/e2e-crop-Crop-Farm-require-24442-hing-bed-before-care-begins-desktop/crop-seed-rack.png`, `crop-all-seeds-planted.png`, `crop-harvest-ready.png`, `crop-complete.png`. |

**Follow-up visual correction:** the initial packet-placement tween used absolute Phaser scale after `setDisplaySize`, which enlarged the first planted packet. It now tweens to an explicit compact `58×63` display size instead. The repaired one-packet evidence is `crop-one-seed-planted.png`; lint, production build, and the full Crop pointer regression were rerun and passed.

**Growth-bar correction:** the grow timer formerly referenced the removed `drive-seed-bag` key, yielding Phaser's black/green missing-texture placeholder. It now references the loaded carrot packet and places it within the bar. The copy now reflects the five-crop loop (“Các cây đang lớn”), and harvest persists radish, tomato, carrot, cabbage and strawberry. Browser proof: `crop-growth-progress.png`; the focused Crop test asserts all five inventory items after harvest and passed again.

# QA-MAP-005 — supplied bilingual map signs and hover response (2026-11-13)

| Check | Result | Evidence / limitation |
|---|---|---|
| Drive sign sync | PASS | Downloaded the supplied folder and wired its six unaltered bilingual sign PNGs: Storage/Kho, Chicken Barn/Chuồng gà, Garden/Vườn, Cow Barn/Chuồng bò, Sheep Barn/Chuồng cừu and House/Nhà. |
| Layout and scale | PASS | Signs preserve their 2:1 source ratio at `210×105`; they replace the former generic text labels without obscuring the top HUD. |
| Hover feedback | PASS | A map-zone hover applies a soft yellow outline glow plus a 5.5% display-size lift from the sign's existing dimensions, then restores the exact baseline dimensions on pointer-out. This avoids resetting a high-resolution PNG to a literal Phaser scale. |
| Browser regression | PASS | `npm run lint`, `npm run build`, and `npx playwright test tests/e2e/map-access.spec.ts --workers=1 --reporter=line` passed. The test captures the sign layout, hovers Garden, and still opens all map destinations. Evidence: `test-results/artifacts/e2e-map-access-every-illus-d1c9b-e-without-completion-gating-desktop/map-signs.png` and `map-crop-sign-hover.png`. |

**Missing supplied asset:** the folder contained no Hồ câu cá / Fishing Lake sign. That destination deliberately retains its readable text label until the matching supplied PNG is provided; no replacement art was invented.

**Outstanding script scope:** the current supplied growth-stage art depicts generic sprouts and the existing warehouse inventory only receives carrot. The five packet-to-bed interaction is now real; individual crop-specific grow timers and crop-specific harvest inventory need distinct mature-crop assets/data before they can be claimed as complete.

# QA-COW-005 — delivery input readiness (2026-11-13)

| Check | Result | Evidence |
|---|---|---|
| Pre-arrival input | FIXED | Milk bottles remain visible while the truck drives in, but gain their drag target only after it arrives. A child can no longer drag a bottle into empty space and silently lose a delivery count. |
| Full delivery replay | PASS | Real pointer flow completed feed → vocabulary → correct bucket → five paced milking taps → truck arrival → ten bottle drags → START → completed reward. The counter reached exactly `10 / 10`, persisted `cow-farm`, and recorded no console/request errors. `npx playwright test tests/e2e/cow.spec.ts --workers=1 --reporter=line` passed; evidence: `test-results/artifacts/e2e-cow-Cow-Farm-completes-02013-ery-with-real-pointer-input-desktop/cow-ten-bottles.png`. |

# QA-MEMORY-001 — card-round state cleanup (2026-11-13)

| Check | Result | Evidence |
|---|---|---|
| Real card input | PASS | A browser-pointer run selected the Animals pack, turned two physical cards and waited through the mismatch window. The active Level 1 round remained intact and no console/request error was reported. `npx playwright test tests/e2e/memory.spec.ts --workers=1 --reporter=line` passed; evidence: `test-results/artifacts/e2e-memory-Memory-Home-theme-and-ca-31af6-und-stable-desktop/memory-round-stable.png`. |
| Delayed-round isolation | FIXED | Clearing a Memory round now removes old delayed mismatch callbacks and active tweens before replacing the display. An earlier pair can therefore not flip or lock cards belonging to a later round. |

# QA-REGRESSION-006 — sequential human-input browser pass (2026-11-13)

| Check | Result | Evidence |
|---|---|---|
| Cross-map regression | PASS | `npx playwright test --workers=1 --reporter=line` completed **11/11** tests in 5.0 minutes. This sequential run uses the real canvas/browser pointer paths for Chicken, Cow, Crop, Fishing, Map zones, Memory, Shop, Warehouse and opening flow; it is deliberately single-worker because all scenes stream large artwork bundles. |
| Static verification | PASS | `npm run build`, `npm run lint` and `git diff --check` passed after the fixes. |

# QA-WAREHOUSE-006 — cargo-cell placement correction (2026-11-13)

| Check | Result | Evidence |
|---|---|---|
| Cargo placement | FIXED | Re-measured the five dashed cells in the supplied `Xe tải.PNG` at its actual rendered size. Loaded goods now snap to the three upper centres `(739,438)`, `(852,438)`, `(965,438)` and the two lower centres `(796,543)`, `(909,543)` instead of a fabricated horizontal row. |
| Loaded-state clarity | FIXED | A source-item caption is destroyed only after its matching item has entered the truck, so labels cannot be left on the ground implying goods are still available. The result transition waits 1.2 seconds, giving the child time to see the fully loaded truck. |
| Browser visual QA | PASS | Real pointer drags filled all five Cow-order cells; screenshot inspection confirms 3 milk bottles top and 2 carrots bottom, centred within their supplied outlines. `npm run build`, `npm run lint`, and `npx playwright test tests/e2e/warehouse.spec.ts --workers=1 --reporter=line` passed (3/3), with no console errors or genuine failed requests. Evidence: `test-results/artifacts/e2e-warehouse-Farm-Deliver-3e7d2-on-truck-loading-and-result-desktop/warehouse-loaded-slots.png`. |

# QA-CORRECTIVE-007 — Cow, Crop, Fishing, Sheep and NPC asset pass (2026-11-13)

| Check | Result | Evidence |
|---|---|---|
| Cow delivery departure | FIXED | The arriving truck now dims the barn with a restrained focus overlay. When START is pressed, every loaded milk bottle is included in the departing tween rather than remaining on screen. Vocabulary follows the script's `Cow / Grass / Hay / Flower`; Cow uses the newly supplied transparent cow NPC instead of the erroneous full-background image. |
| Fishing Level 1 card roles | FIXED | Verified the supplied PNGs directly: `l01-2` is the unlabelled caught fish, while `l01-1` is the labelled Fish answer card. Their roles are now correct, matching Levels 2–20. |
| Crop supplied art and tool interaction | PARTIAL | Downloaded the public updated Crop Drive folder (22 assets). The existing first-carrot loop now uses supplied empty, seeded and sprout garden states, supplied watering can/fertiliser, and requires the supplied bug net to be dragged over all three supplied worms; direct worm taps cannot skip this interaction. The script-required multi-plot/plant sequence, first-plot NPC guidance and harvest basket/axe loop are still outstanding and are not marked complete. |
| Sheep turn progression | FIXED | Three JUMP presses complete a turn and expose `LƯỢT TIẾP THEO`; a real pointer tap enters Round 2 rather than ending the whole Sheep Farm. The script does not specify an ending round count, so rounds continue and Farm Map remains accessible through Back. |
| NPC source refresh | PASS | Downloaded the supplied NPC folder (24 assets). The new opening girl and boy transparent poses are wired into the opening asset manifest; the remaining supplied reaction poses are retained under `public/assets/drive/npc-2026/` for scene-specific use, without replacing art by generated substitutes. |
| Browser regression | PASS | `npm run build`, `npm run lint`, and focused real-pointer Cow/Crop/Fishing/Map test runs passed. The Crop regression drags the physical net over live worm positions; Map regression performs three Sheep jumps then enters Round 2. |

# QA-REVIEW-008 — game-wide player-flow re-audit (2026-11-17)

| Check | Result | Evidence / limitation |
|---|---|---|
| Script review | COMPLETE | Re-read `Kịch bản 2.docx` from beginning to end and compared it against all current scripted scenes. Full findings: `docs/GAME-WIDE-QUALITY-AUDIT.md`, Re-audit section. |
| Focused Fishing real-input path | PASS | `npx playwright test tests/e2e/fishing.spec.ts --reporter=line` performed real canvas input: moving supplied boat-girl → cast → reel → correct Fish card → Level 2. No console error or genuine failed asset request. |
| Chicken visual inspection | FAIL / recorded | Screenshot inspection of `test-results/artifacts/e2e-chicken-Chicken-Farm-c-41c69-ats-with-real-pointer-input-desktop/chicken-meet.png` found disproportionate chick scaling and crowded repeated hierarchy. This is a UX/UI defect, not a runtime failure. |
| Broad suite | BLOCKED | A manually started combined 10-test sequential run stalled while starting its Chicken run and was stopped; it is not counted as a pass. The test runner lifecycle needs repair or hard timeout evidence before a whole-project regression can be claimed. |
| Sheep replacement | NOT CERTIFIED | Current uncommitted Sheep implementation has no browser pointer test and uses incorrect fallbacks/text substitutes despite local authored Sheep stage folders. It is explicitly not approved as completed. |

# QA-SHEEP-009 — authored Sheep flow and Chicken scale correction (2026-11-17)

| Check | Result | Evidence / limitation |
|---|---|---|
| Sheep full pointer path | PASS | `npm run build` and `npx playwright test tests/e2e/sheep.spec.ts --reporter=line` passed. Real canvas input completed Level 1 feed for three sheep, Level 2 three cut actions, collected nine wool bundles, answered the three-sheep count and reached the final reward. No console error or genuine failed request was recorded. Evidence: `test-results/artifacts/e2e-sheep-Sheep-Farm-uses--4bb69-r-wool-collection-and-count-desktop/{sheep-intro,sheep-wool,sheep-final}.png`. |
| Sheep collection visual | PASS | Replaced the false sheep-as-wool placeholder with the supplied wool asset and used the supplied wool collection counter as a milestone response. The live counter now starts accurately at `ĐÃ THU: 0 / 9`; the source image containing a static 3/9 is only shown after the third item. |
| Sheep remaining limitation | PARTIAL | Supplied sheep grass/scissors/basket stage files are not present in this local import, so feed still uses the shared grass art and shearing remains a fallback tap action. These are recorded as asset-import work, not misrepresented as completed authored interactions. |
| Chicken scale / real input | PASS | Reduced the dominant chick image and heading density; the updated screenshot is visually balanced and the full actual-pointer Chicken test still passed. Evidence: `test-results/artifacts/e2e-chicken-Chicken-Farm-c-41c69-ats-with-real-pointer-input-desktop/chicken-meet.png`. |

# QA-VISUAL-010 — whole-game entry-screen visual pass (2026-11-17)

| Check | Result | Evidence |
|---|---|---|
| All playable entry scenes | PASS | A dedicated browser pass captured Welcome, Avatar, Intro, Map, Crop, Cow, Fishing, Memory, Chicken, Sheep, Warehouse and Shop at the supported desktop viewport. `npx playwright test tests/e2e/visual-audit.spec.ts --reporter=line` passed with no console errors. Captures: `test-results/artifacts/e2e-visual-audit-capture-e-b19d5-e-entry-scene-for-visual-QA-desktop/01-welcome.png` through `12-shop.png`. |
| Corrected visual defects | PASS | Welcome now identifies the product as Beacon English; the Memory theme grid centres the two locked packs and improves their contrast. The Cow feed-label correction is separately verified below after this capture set. |
| Intentional remaining limits | RECORDED | Lake has no supplied illustrated sign; locked Home themes remain unavailable because their deck/payment content is incomplete; exact map-area glow needs supplied cropped transparent region files. These are content/asset gaps, not hidden layout failures. |

# QA-VISUAL-011 — final Cow layout and full-flow regression (2026-11-17)

| Check | Result | Evidence |
|---|---|---|
| Initial Cow composition | PASS | Removed the duplicate low-contrast target text that previously sat on top of the cow. The child now gets one high-contrast bilingual task line at the safe top area and three clearly separated food targets along the lower edge. Independently reviewed capture: `output/playwright/cow-feed-initial-final.png`. |
| Full Cow pointer flow | PASS | `npx playwright test tests/e2e/cow.spec.ts --reporter=line` passed after the layout change. It uses real drag/tap input for grass, bucket, five milk taps, all ten bottle drags, START and reward; no console error or genuine failed asset request was accepted. |
| Static checks | PASS | `npm run build`, `npm run lint`, and `git diff --check` passed. The Vite large-chunk warning remains a performance follow-up, not a layout/runtime error. |

# QA-SHEEP-012 — current scripted-flow corrective pass (2026-11-20)

| Check | Result | Evidence / limitation |
|---|---|---|
| Feed interaction | FIXED / verified | A real browser-pointer probe started the current Sheep scene, entered Level 1, and dragged the visible supplied grass image from `(285,785)` onto the first sheep. The live HUD changed from `SHEEP FED: 0 / 3` to `SHEEP FED: 1 / 3`. The former scene-wide pointer handler was replaced with Phaser's per-object drag lifecycle; this prevents the grass from silently failing after the backpack interaction. |
| Static verification | PASS | `npm run lint`, `npm run build`, and `git diff --check` passed after the drag repair. |
| Full three-level pointer flow | PASS | `npx playwright test tests/e2e/sheep.spec.ts --project=desktop --reporter=line` completed the actual child flow: three grass drags, three scissor drags, opening and placing the basket, six wool drags, guided left-to-right counting, then the five shuffled numeric answers. The final reward state persisted `sheep-farm`; no error context was emitted. Evidence: `test-results/artifacts/e2e-sheep-Sheep-Farm-follo-f441a-low-with-real-pointer-input-desktop/{sheep-intro,sheep-wool-collected,sheep-final}.png`. |
| Final reward art | FIXED / visually reviewed | `IMG_7588.PNG` was the supplied **Try Again** art, not a completion illustration. It was removed from the final screen and replaced with the supplied happy-sheep art, three reward stars and bilingual completion copy. The final capture was visually checked for accidental failure copy and overlapping controls. |
| Portrait safeguard | PASS | At `390×844`, the loading watchdog finished within 6.2 seconds and the app showed the deliberate, readable `Hãy xoay ngang màn hình` orientation overlay rather than clipping the 16:9 game canvas. |

# QA-HOME-003 — scripted Memory Home visual and interaction pass (2026-11-30)

| Check | Result | Evidence / limitation |
|---|---|---|
| Script alignment | PARTIAL / explicit | The playable menu now presents the required five packs as three free packs (Animals, Plants, Mixed) and two locked packs. Level 1 uses four cards, Level 2 uses six cards, a mismatch returns cards after the `Oh no` response, and matching speaks the word English then Vietnamese. The supplied **Đồ vật trong nhà** fronts are not in this workspace; its pack is explicitly marked `Cần đồng bộ flashcard`, not substituted with unrelated artwork. The paid purchase flow is also not defined in the supplied script or connected to a payment provider, so the paid pack remains visibly locked rather than simulating a purchase. |
| Visual correction | PASS | Replaced the generic cow-banner menu with five distinct, compact flashcard-pack panels using the supplied card fronts. The original supplied card back exported with opaque black corners; an alpha-preserving derivative at `public/assets/drive/memory/flashcard-back-transparent.png` now retains the approved artwork while removing the visible black rectangles. Desktop visual evidence: `/tmp/home-final-themes.png`, `/tmp/home-final-hover.png`, `/tmp/home-final-level1.png`, `/tmp/home-final-card-flip.png`. |
| Real desktop interaction | PASS | Real browser mouse input selected Animals, exercised hover, flipped a pair, recovered from a mismatch, found all Level 1 pairs by physical clicks, activated `LEVEL 2 · 6 THẺ`, and opened the six-card board. No console error or failed request. Evidence: `/tmp/home-final-mismatch-recovered.png`, `/tmp/home-level1-complete.png`, `/tmp/home-level2.png`. |
| Navigation and portrait | PASS | From the live Farm Map, the House hotspot entered Memory Home and its Back control returned to Farm Map. At `390×844`, the deliberate rotate-to-landscape guard appeared without a clipped canvas. No console error or failed request. Evidence: `/tmp/home-portrait-rotate.png`. |
| Automated/static checks | PASS | `npx playwright test tests/e2e/memory.spec.ts --workers=1 --reporter=line`, `npm run build`, and `npm run lint` passed. Vercel now gives public illustrated assets a one-day CDN/browser freshness period with stale-while-revalidate, balancing repeat-visit transfer reduction with next-day Drive asset updates. |

# QA-FLASHCARD-COW-004 — updated Drive assets and delivery transition (2026-12-04)

| Check | Result | Evidence / limitation |
|---|---|---|
| Latest Flashcard script | PASS | Read `Kich_ban_Game_Lat_The_Flashcard_Beacon_English_6_Chu_De.docx` in full. Memory Home now exposes the script's six topics (Animals, Numbers, Fruits, Weather, Drinks, Vegetables), nine cumulative levels per topic, vocabulary preview before every round, sequential level unlocks, gentle mismatch reset, and English-first/Vietnamese-second pronunciation. Imported supplied Drive fronts and category headers under `public/assets/drive/flashcard-2026/`; no generic pack art or paid-lock substitute remains. |
| Welcome notice asset | PASS | Replaced duplicated canvas copy with the newly supplied bilingual welcome board at `public/assets/drive/welcome-2026/Welcome.PNG`; visual inspection confirms the source composition remains intact. |
| Cow truck transition | PASS | Delivery retains the completed milking scene under a `52%` black focus layer, drives the supplied truck from beyond the left edge to the central loading position, accepts ten real bottle drags, then automatically sends the truck and every loaded bottle beyond the right edge. There is no START gate; completion and rewards occur only after the exit tween finishes. Focused browser QA passed `2/2`, including the full pointer flow with no console/request errors and the `390×844` rotate safeguard. Evidence: `test-results/artifacts/e2e-cow-Cow-Farm-completes-02013-ery-with-real-pointer-input-desktop/cow-truck-arrived-focus.png`, `cow-ten-bottles.png`, `cow-truck-departing-with-milk.png`, and `cow-portrait-rotate.png`. |
| Browser interaction / requests | PASS | `npx playwright test tests/e2e/memory.spec.ts --workers=1 --reporter=line` and `npx playwright test tests/e2e/cow.spec.ts --workers=1 --reporter=line` passed using real pointer input; no console errors or failed asset requests were accepted. `npm run build` and `git diff --check` passed. |
| Garden additions | IMPORTED, NOT YET WIRED | The public Drive garden supplemental files are present at `public/assets/drive/garden-2026/`. Their filenames are opaque and need a scene-by-scene visual mapping before replacement; they are not claimed as active Crop Farm assets in this pass. |

# QA-OVERNIGHT-005 — clean whole-game regression (2026-12-04)

| Check | Result | Evidence / limitation |
|---|---|---|
| Clean browser sweep | PARTIAL | A clean, single-browser run of all 13 Playwright flows completed with **11 passed / 2 failed** in 10.0 minutes. Chicken, Cow, Crop, Fishing, Memory, Shop, entry-screen visual audit, portrait rotation, all Warehouse flows, and Welcome passed using actual browser/canvas input. |
| Startup/loading | FIXED | Reduced the loading-video watchdog from five seconds to 1.5 seconds. The MP4 remains full-viewport, but it no longer unnecessarily blocks Boot/Welcome after the short opening beat. |
| Memory first visit | FIXED | Memory Home now loads six visible topic covers initially and streams only the remaining cards for the topic selected. This removed the Farm Map → House navigation delay; focused Map + Memory browser regression passed (2/2). |
| Sheep full flow | OPEN | The focused full three-level Sheep regression still stops before its Level 2 completion CTA. This is retained as an open failure rather than reported as complete; the next pass must inspect the live scene state after wool collection and repair it before certification. |
| Static checks | PASS | `npm run lint`, `npm run build`, and `git diff --check` passed. Vite still reports a 1.55 MB uncompressed entry chunk (422.78 KB gzip); code-splitting remains a performance follow-up. |

# QA-MAP-006 — Pond sign and Chicken Barn sign placement (2026-12-04)

| Check | Result | Evidence / limitation |
|---|---|---|
| Supplied Pond sign | PASS | Downloaded the newly supplied `bảng tên hồ nước.png` directly from the client Drive folder as `public/assets/drive/map-2026/pond-sign.png`. The source is an unaltered `1774×887` RGBA PNG and is rendered at the same `210×105` 2:1 ratio as the other map signs. |
| Chicken Barn placement | PASS | Decoupled sign placement from the map hit-zone centre and moved the Chicken Barn sign left/up into the illustrated chicken enclosure. The clickable destination remains unchanged. Visual evidence: `test-results/artifacts/e2e-map-access-every-illus-d1c9b-e-without-completion-gating-desktop/map-chicken-sign-hover.png`. |
| Pond placement and hover | PASS | The Pond sign replaces the former canvas text and sits over the upper-centre water area. Pointer hover retains the established yellow glow and 5.5% lift. Visual evidence: `test-results/artifacts/e2e-map-access-every-illus-d1c9b-e-without-completion-gating-desktop/map-signs.png` and `map-pond-sign-hover.png`. |
| Browser interaction / requests | PASS | `npx playwright test tests/e2e/map-access.spec.ts --workers=1 --reporter=line` passed `2/2`: all seven real map destinations opened by pointer input, with no console errors or failed asset requests; the `390×844` portrait rotation guard also passed. Portrait evidence: `test-results/artifacts/e2e-map-access-Farm-Map-po-9fabc-ents-the-rotate-instruction-desktop/map-portrait-rotate.png`. |
| Static checks | PASS | `npm run lint` and `npm run build` passed. Vite continues to report the pre-existing 1.55 MB entry chunk warning. |

# QA-HOME-005 — automatic level advance and level-select redesign (2026-12-04)

| Check | Result | Evidence / limitation |
|---|---|---|
| Automatic advance | PASS | Completing a round now locks further input, shows the earned star for 1.6 seconds, then automatically opens the required vocabulary preview for the next level. Level 9 returns to topic selection automatically; the former `LEVEL TIẾP THEO` button is removed. Evidence: `test-results/artifacts/e2e-memory-Memory-Home-the-54486-eep-the-active-round-stable-desktop/memory-level-complete-auto.png` and `memory-level2-auto-preview.png`. |
| Level selection visual hierarchy | PASS | Replaced nine repeated banner buttons with one high-contrast progress panel and a consistent 3×3 grid. Every tile exposes level number, pair count and one of three states: `ĐÃ XONG`, `SẴN SÀNG`, or `CHƯA MỞ`; locked levels remain non-interactive. Evidence: `test-results/artifacts/e2e-memory-Memory-Home-the-54486-eep-the-active-round-stable-desktop/memory-level-select.png`. |
| Real pointer flow | PASS | Browser QA selected Animals, opened Level 1, started the round, matched all four shuffled cards through real canvas clicks, observed the completion state and verified automatic arrival at Level 2 preview. No console error or failed asset request was accepted. |
| Portrait / static checks | PASS | `npx playwright test tests/e2e/memory.spec.ts --workers=1 --reporter=line` passed `2/2`, including the `390×844` rotate safeguard. `npm run lint`, `npm run build`, and `git diff --check` passed; the existing large-entry-chunk warning remains. |

**Flashcard visual refinement:** Applied a real Gaussian blur and darker focus wash to the Memory Home illustration, replacing the visually noisy unfiltered scene behind the controls. The six topic choices are now compact rounded farm panels with warm borders, soft shadows, a green banner bed and a dedicated circular art area; redundant `CHỌN CHỦ ĐỀ` copy was removed. The level selector is now a rounded journey board with the supplied topic banner, a contained progress header, dimensional state tiles and clearer open/locked contrast. Real-pointer QA still completed topic → Level 1 → preview → shuffled round → success → automatic Level 2, and portrait remained guarded; `2/2` checks passed with no console errors or failed requests. Evidence: `test-results/artifacts/e2e-memory-Memory-Home-the-54486-eep-the-active-round-stable-desktop/memory-topics.png` and `memory-level-select.png`.

# QA-WELCOME-005 — supplied CTA assets and composition overhaul (2026-12-04)

| Check | Result | Evidence / limitation |
|---|---|---|
| Drive asset verification | PASS | Inspected the client Drive folder `11clK8KBANZZcwW76tztHecPoVEWols2Q` and matched its seven PNGs to the existing local `welcome-2026` set. The scene now uses the complete supplied `Bảng bắt đầu khán phá.PNG`, `Cách chơi.PNG`, and `Đồng ý, đi thôi.PNG` assets instead of rebuilding those buttons from a generic cow banner, separate icons and duplicate canvas labels. |
| Welcome composition | PASS | Rebuilt the left-side UI as a controlled visual pyramid: a `690×460` bilingual board, a `470×150` primary Start CTA, then a quieter `370×110` Help CTA. The group now clears the bridge and preserves the illustrated animal areas on the right; the primary CTA receives the only idle emphasis. Evidence: `test-results/artifacts/e2e-welcome-Happy-Farm-ope-b5d5f--in-a-wide-desktop-viewport-desktop/welcome-wide.png`. |
| Help state | PASS | The supplied Help CTA opens the instruction panel, and the supplied yellow `ĐỒNG Ý, ĐI THÔI!` button closes it. Replaced the unreliable tiny Baloo title with a stable high-contrast Nunito heading. Evidence: `test-results/artifacts/e2e-welcome-Happy-Farm-ope-88056--and-starts-the-avatar-flow-desktop/welcome-help.png`. |
| Browser interaction / portrait | PASS | `npx playwright test tests/e2e/welcome.spec.ts --workers=1 --reporter=line` passed `2/2` after the final visual change: Help opened/closed with real pointer input, Start entered Avatar, no console errors or failed requests were accepted, and the `390×844` rotate safeguard remained visible. |
| Static checks | PASS | `npm run lint`, `npm run build`, and `git diff --check` passed. Vite still reports the pre-existing 1.55 MB entry chunk warning. |

**Help CTA hover hotfix:** The first supplied-art implementation tweened an image's absolute Phaser scale after `setDisplaySize`, causing `ĐỒNG Ý, ĐI THÔI!` to jump from its fitted scale to `1.04` and cover the viewport on hover. The hover now preserves the image's fitted X/Y scales and applies a relative 4% lift. The focused test explicitly moves the real pointer over the CTA before capturing `welcome-help.png`; the final screenshot shows the button contained at the bottom of the help board. Welcome desktop/portrait browser QA passed `2/2` again after the fix.

**Final wide-screen composition pass:** Replaced the hard green side bars with a darkened, softly blurred continuation of the same Farm Overview artwork, so non-3:2 displays feel framed rather than unfinished. Tightened the board to `690×460`, separated primary and secondary actions by both size and spacing, pulled the full cluster upward, and removed the detached lower-right slogan. `welcome.spec.ts` includes the reported `2048×1062` viewport plus standard desktop interaction and `390×844` portrait coverage; all `3/3` checks passed with no console errors or failed asset requests. Evidence: `test-results/artifacts/e2e-welcome-Happy-Farm-ope-b5d5f--in-a-wide-desktop-viewport-desktop/welcome-wide.png`.

**Welcome balance and avatar animation follow-up:** Shifted the complete Welcome UI cluster down `22px` to centre its visual mass without crowding the lower safe area. The Avatar scene now uses the supplied alternate girl/boy expressions as deliberate character states: a periodic idle expression, a stable hover reaction and a thumbs-up selection reaction, while retaining a fixed `390×323` display box to prevent pose changes from jumping in size. Browser QA exercised Help, Start, both avatar hover states, real girl selection, the transition into Intro, the `2048×1062` composition and the `390×844` rotate safeguard; all `3/3` checks passed with no console errors or failed requests. Evidence: `test-results/artifacts/e2e-welcome-Happy-Farm-ope-88056--and-starts-the-avatar-flow-desktop/avatar-girl-hover-animation.png` and `avatar-hover-animation.png`.

# QA-WAREHOUSE-006 — large welcome and truck-loading composition (2026-12-04)

| Check | Result | Evidence / limitation |
|---|---|---|
| Warehouse welcome | PASS | The welcome now presents the approved supplied `2.JPG` composition at full canvas size: large farmer, large bilingual speech bubble and large Let's Go CTA matching the client reference. A transparent interactive region preserves the authored visual without layering duplicate UI. Evidence: `test-results/artifacts/e2e-warehouse-Farm-Deliver-3e7d2-on-truck-loading-and-result-desktop/warehouse-welcome.png`. |
| Loading layout | PASS | Rebuilt delivery around the supplied animal header, order card, clock and large five-slot truck. The supplied inventory strip contained an opaque black upper region, so its six-cell panel was reconstructed with the supplied carrot, milk, egg, worm, corn and grass art; no black rectangle obscures the truck or background. Evidence: `test-results/artifacts/e2e-warehouse-Farm-Deliver-3e7d2-on-truck-loading-and-result-desktop/warehouse-delivery.png`. |
| Drag-and-drop behaviour | PASS | Real pointer input verified that an invalid drop returns to its inventory cell, every required item remains draggable, and the Cow order's three milk bottles plus two carrots occupy the five authored truck slots without overlap. Evidence: `test-results/artifacts/e2e-warehouse-Farm-Deliver-3e7d2-on-truck-loading-and-result-desktop/warehouse-loaded-slots.png`. |
| All orders and completion state | PASS | Browser QA separately completed Chicken (one milk), Cow (three milk/two carrots), Sheep (one egg), and Fish (three worms). A single delivery returns to the mailbox and does not incorrectly mark the whole Warehouse complete. |
| Browser, portrait and static checks | PASS | `npx playwright test tests/e2e/warehouse.spec.ts --reporter=line` passed `3/3` in 1.5 minutes using real canvas input, with no accepted console errors or genuine failed requests; the `390×844` rotate safeguard passed. `npm run lint` and `npm run build` passed. Vite retains the pre-existing large entry-chunk warning. |
