# Guidance — Roadmap to Launch

## Current state (2026-12-10)

**What it is:** a Baldur's Gate 3 party randomizer. It's a frontend-only React 19 + Vite 7 + Tailwind 4 app in `guidance-frontend/`, about 2.8k lines.

**Goal:** get the app as it is now, plus the last few features, onto the web, so we stop running it on localhost before every BG3 session. The curated-builds backend and game-data layer are **deferred** (see the bottom of this file).

### Working today (in `npm run dev`)
- Party selector: add or remove Origin companions, Durge, and up to 4 Tavs. Each member can be locked.
- **Class tab:** roll the whole party's class and subclass, or reroll one member's class or subclass. Respects locks. Shows subclass icons.
- **Character tab:** rolls race, subrace and background. Origin companions keep their fixed race and background, and the Haunted One background is excluded when Durge is in the party.
- Collapsible sidebar, settings-menu shell, theme provider, portraits for every companion.

### Not done or broken
- **The production build fails** (`npm run build`). `tsc -b` stops on 9 unused-variable errors (`noUnusedLocals`). Vite on its own builds fine.
- **Subclass icons break in production.** `class-subclass-generator.tsx:178` and `character-generator.tsx:121` build the image path as a string variable and pass it to `new URL(variable, import.meta.url)`, which Vite can't resolve at build time. None of the 58 icons end up in `dist/`.
- **The Linux build fails on filename case.** The import is `portrait-Halsin.png` but the file is `portrait-halsin.png`. macOS ignores the difference; Vercel and Netlify won't.
- **The Build tab** shows in the tab list but renders nothing. The stats and skills shown on the Character cards are placeholders (`defaultStats`, hard-coded skill lists).
- **`getStats()`** (random point-buy) isn't wired up yet, and it has an infinite-loop bug (line 214: `continue` without changing `roll`) plus a way to overspend the 27-point budget.
- **Duplicate engines:** `party-generator-engine.tsx` (old, only `getRandom` is still used) and the `new_*` functions in `generator-engine.tsx` that nothing calls.
- **Sidebar items** Archives and Camp, plus the Profile and Settings tabs, have no content behind them.
- **ESLint** reports 46 errors.
- `guidance-backend/` is only an Express `/health` stub.

---

## Plan

### Phase 0: Scope decisions ✅
- [x] **Build tab:** v1 has random 27-point-buy stats and class-based skill proficiencies on the Character cards. The separate Build tab is hidden.
- [x] **Placeholders:** hide Archives, Camp and the Profile tab. Keep the Settings menu (themes plus generator options).
- [x] **Character tab:** keep the current behavior. Rolling rerolls class, subclass, race and background for unlocked members.
- [x] **Host:** Vercel, with a **custom domain** at launch.
- [x] **v1 extras:** shareable party link, remember last party, no-duplicate-classes toggle.
- [x] **Mobile (decided 2026-12-10):** CLS fixes now (Phase 1.5); mobile layout redesign after Phase 2 (Phase 3). On phones: party portraits in a horizontal row under the tabs, Character cards stacked full width, add-member menu as a bottom sheet. Desktop layout unchanged.

### Phase 1: Make it deployable (blockers)
- [x] Remove the dead code causing the 9 `tsc` errors; `npm run build` passes
- [x] Fix filename case in git: `portrait-Halsin.png`, then 28 more assets git still tracked under old casing (portraits, class icons, 8 subclass icons). The first Vercel build failed on `portrait-Astarion.png`. Disk and code had the new casing, but `core.ignorecase=true` on macOS meant git never recorded case-only renames
- [x] Load subclass icons with `import.meta.glob` so Vite bundles them; confirm they show in `vite preview`
- [x] Fix the 3 `var(--x:)` typos in `App.css`'s `@theme` block. In production, Lightning CSS discarded Tailwind's theme variables (spacing, text sizes, radius, font weights), so the built site was unstyled
- [x] Clear the ESLint errors (36 → 0). Fixed 32 in code; turned off `react-refresh/only-export-components` for `src/context-providers/` only
- [x] Remove stray `console.log`s (6 removed; 2 "shouldn't happen" messages in `class-subclass-generator.tsx` are now `console.error`)
- [x] Add `.claude/settings.local.json` to `.gitignore` (and stop tracking the root `.DS_Store`, which was committed before it was ignored)
- [x] Verify the production build in a browser: roll, reroll, lock, add and remove members (clean rebuild, 1440px: party roll, lock held through 3 rerolls, single class and subclass reroll, Character roll, 200-roll Durge/Haunted One check, remove member, light theme, no console output)

### Phase 1.5: Layout stability (CLS)
_Baseline, measured 2026-12-10 at 375px on the production build: load CLS 0.009 (fine). Interaction shifts total 0.68 across add 3 members, Class roll and Character roll; Google's score excludes these because they happen within 500ms of a tap, but they're visible jank._
- [x] App shell: replace `h-[100vh]` plus the nested `overflow-scroll` container with normal page scrolling (`min-h-dvh`), so iOS browser bars don't clip content and scrolling isn't nested
- [x] Give every portrait and subclass icon explicit `width`/`height` (or `aspect-ratio`), so layout doesn't reflow when images load
- [x] Class tab rows: fixed height, subclass names clamped to 2 lines with room reserved for the icons (fixes "Swarmkeeper" running under the d20 and lock)
- [x] The Roll/results card no longer stretches to the sidebar's height (adding a member shouldn't move the Roll button)
- [x] Fonts: load only Karla, in the weights actually used, instead of 13 families, with a metric-matched fallback to limit reflow when it swaps in
- [x] Re-measure with the same steps: load CLS 0.009 → **0**; interaction shift total 0.68 → **0.059** (add members 0.002 each, Class roll 0.033, Character roll 0.021). The Character roll's drop is partly because stacked cards now push the Roll button off-screen, where shifts don't count

### Phase 2: Finish the core randomizer
- [ ] Merge into one engine module and delete `party-generator-engine.tsx` and the unused `new_*` functions
- [ ] Add Vitest with unit tests for the engine: Durge/Haunted One, Origins keep fixed race and background, locks respected
- [ ] Rewrite `getStats()` as a correct 27-point buy (8–15 range, 13→14 and 14→15 cost 2) with +2/+1 bonuses, plus tests (always 27 points, never above 17 after bonuses)
- [ ] Random skill proficiencies by class, with the right number of picks per class, plus tests
- [ ] Wire stats and skills into the Character cards; remove `defaultStats` and the placeholder skill lists
- [ ] Decide what the "weapon proficiencies" section on the cards shows (class proficiencies come from the rules) or remove it
- [ ] Add a no-duplicate-classes toggle in Settings, applied to party rolls and single rerolls, plus tests
- [x] Hide the Build tab, the Archives and Camp sidebar items, and the Profile tab. Also removed the profile footer (hard-coded name, placeholder Profile/Logout); Settings now opens from a sidebar entry. Character cards no longer show the placeholder stats, skills and weapon proficiencies (all characters showed the same values); they come back when Phase 2 wires in real ones

### Phase 3: Mobile layout (below `lg`; desktop unchanged)
_Done ahead of Phase 2 at the user's request (2026-12-10). When Phase 2 changes the Character cards, re-check them at 375px._
- [x] Party portraits as a horizontal row under the tabs (scrolls sideways for large parties), content full width
- [x] Character cards stacked full width, with normal page scroll. Fix stat label spacing ("STRDEXCON…" currently runs together)
- [x] Add-member menu as a bottom sheet: grid of portrait buttons, tap outside to close
- [x] Class tab: d20, lock and reroll-menu tap targets at least 44px (currently 20px)
- [x] Character tab: sticky Roll bar at the bottom of the screen, so rerolling doesn't mean scrolling past every card (decided 2026-12-10)
- [ ] **(You)** Test on your real phones via the Vercel preview URL

### Post-launch hotfixes (2026-12-10)
- [x] Hide unfinished features (see the Phase 2 "hide" item)
- [x] Class tab rows: "Shadowheart" wrapped mid-word on an iPhone 14 Pro Max (430px). Below `xl` (1280px) the member's name now sits above the class inside the text block, so the text gets the row's full width; the separate name column only appears at `xl` and up. Same change fixes 1024–1279px, where names wrapped to fragments in the narrow card
- [x] Class tab text sizes up: phones class 14→18px, subclass 12→14px; desktop name 20→24px, class 24→30px, subclass 20→24px. Rows 84→88px (phones) and 113→124px (desktop) to fit

### Next up: reported after launch (2026-12-10)
- [x] **Subclass icons lag on rolls.** All icons now preload after the page's `load` event, when the browser is idle (`preloadSubclassIcons()` in `get-subclass-icon.ts`, called from `main.tsx`), so a roll finds them cached. The 58 PNGs were converted once to WebP with `cwebp` (installed with `brew install webp`: `-q 85 -alpha_q 100 -m 6 -sharp_yuv`) and the originals deleted; total 2.74 → 0.89 MB. Not resized: the largest source is 300px and the largest display is 200px, and a 2× screen would need 400px. To add an icon later, run `cwebp` with the same flags
- [x] **Settings is broken on phones.** Below `lg` it's now a bottom sheet like the add-member menu: max 85dvh with its own scroll, min 30rem so the accent dropdown fits, a dimmed backdrop that closes it on tap, a drag-handle bar, and a 44px close button. Desktop (`lg`+) is unchanged: centered 50vw × 30rem modal. `settings-menu-main.css` is gone (its rules moved into Tailwind classes), which also fixes the duplicated Tailwind output: production CSS 52.85 → 31.42 kB

### Phase 4: Launch polish
- [ ] Shareable party link: encode the party (members, class, subclass, race, background, stats, skills) in the URL hash, restore it on load, add a "Copy link" button
- [ ] Remember the last party, locks and theme in `localStorage` (wrapped in try/catch, falling back to defaults)
- [ ] Page title, favicon (currently `vite.svg`), meta description, Open Graph image
- [ ] "Unofficial fan project, not affiliated with Larian Studios" footer
- [ ] Update `README.md`

### Phase 5: Deploy (Vercel)
- [x] **(You)** Sign in to Vercel with GitHub and import `rmmcfarlin/guidance-bg3`: root directory `guidance-frontend`, framework Vite, build `npm run build`, output `dist`
- [ ] Preview deploy from `claude-frontend`; test on desktop and phone
- [x] **(You)** Buy the custom domain: **guidancebg3.com** (serve on `www.guidancebg3.com`, with the bare domain redirecting to `www`)
- [ ] **(You)** Add the domain in Vercel → Project → Domains, and set the DNS records Vercel lists (A record for the apex, CNAME for `www`)
- [ ] Merge `claude-frontend` → `main`; production deploy runs automatically
- [ ] Smoke test on the custom domain over HTTPS, and check that a shared link opens the same party

## Found along the way
_Bugs, cleanups and ideas spotted while working on other items. Triage at check-ins._

- **The fixed hamburger overlaps content on phones when scrolled** (portrait row, card tops). Could get a solid background or hide on scroll-down
- `TagsContainer` renders its tags without a `key` (React warns in dev). Not rendered right now; fix it when Phase 2 brings skills back
- **Guard against case-only renames recurring:** either set `git config core.ignorecase false` in this repo, so git notices case-only renames on macOS, or add a CI step (in the GitHub Action) that runs `npm run build` on Linux for every push. CI is the more reliable guard, since it fails exactly like Vercel does.
- **Bug: a member locked on the Class tab disappears from the Character tab.** Both tabs share `lockedMembers`, so a Character roll skips them, and a card only renders once a member has `raceId` and `backgroundId`. Lock Durge on Class, roll Character, and Durge has no card. Existing behavior (present before this branch). Options: separate locks per tab, or have Character rolls fill in missing race and background even for locked members.
- **Game-rule question: Durge's race is fixed to White Dragonborn** (`bg3-races.ts:170`). In BG3 the Dark Urge's race is chosen by the player (White Dragonborn is the default preset), so it should probably roll a random race like Tav while keeping the Haunted One background.
- The theme dropdowns in Settings stay open after picking an option.
- The remove button in `party-selector-sidebar.tsx` has `id={`${member} delete button`}`. `member` is an object, so every button gets the same id: `"[object Object] delete button"`. Harmless today (nothing looks it up), but duplicate ids are invalid HTML. Use `memberId`.
- `getRandom` exists in 3 places (`global-functions/get-random.ts`, which nothing uses; `party-generator-engine.tsx`; and `randItem` in `generator-engine.tsx`). Merge them when the engines are merged in Phase 2.
- ~~`settings-menu-main.css` does `@import '../../App.css'`, duplicating Tailwind in the production CSS.~~ Fixed by the Settings bottom-sheet item (file deleted)
- The `@theme` block in `App.css` defines each color as a reference to itself (`--color-text-primary: var(--color-text-primary)`). It works because the `[data-main-theme]` selectors override them, but it's circular. Worth restructuring when themes are next touched.
- **Desktop Settings modal has no backdrop,** so the Roll card behind it (same background color) peeks out past the modal's edge and reads as part of it. Present before the bottom-sheet change. A dimmed backdrop at `lg` too would fix it (UI decision)
- `src/assets/subclass-icons/gale-avatar.png` isn't used anywhere. It no longer ships (the icon glob now matches only `.webp`/`.svg`), but the file is still in the folder. Delete it or move it out of `subclass-icons/`
- **Portraits could be WebP too:** 12 PNGs at 32–57 KB each (576 KB total), loaded as party members appear. Same `cwebp` conversion would likely cut that by about two-thirds

---

## Deferred (after launch)
- Curated recommended builds and parties (the "Archives" idea)
- Game-data layer: weapons, gear, jewelry, spells (`src/data/items/weapons.json` is the start)
- Backend, accounts, saved parties in the cloud (the "Camp" idea)
- Removing or reusing `guidance-backend/`
