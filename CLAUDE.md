# Guidance

A Baldur's Gate 3 party randomizer. Frontend only: React 19, Vite 7, Tailwind 4, TypeScript, in `guidance-frontend/`. `guidance-backend/` is an unused Express stub; don't build on it.

**The plan and current state live in [.claude/roadmap.md](.claude/roadmap.md).** Read it at the start of every session and work through it in order.

## Commands (run in `guidance-frontend/`)
- `npm run dev`: dev server (does **not** type-check)
- `npm run build`: `tsc -b` then `vite build`. This is what Vercel runs, so it must pass.
- `npm run lint`: ESLint
- `npx vite preview`: serve the production build locally. Use it to check assets, because some asset bugs only show up in a production build.

## Working agreement

### Git
- Work on `claude-frontend` only. **Never commit to, push to or merge into `main`.** The user merges.
- **One commit per roadmap item,** after it's verified (see below). Check the item off in `roadmap.md` in the same commit.
- **Push `claude-frontend` at the end of each phase,** once the phase is verified. Never push mid-phase without asking.
- Never commit `.claude/settings.local.json`, `.env` files or `.DS_Store`.

### Check-ins
- **Stop after each roadmap item** and check in, even when there's nothing to decide. Then wait for the user before starting the next item.
- Each check-in covers:
  1. what changed (files, briefly)
  2. **why** this approach: the reasoning, alternatives worth knowing about, and any Vite, React or testing details that came up. Skip the obvious.
  3. how it was verified
  4. what the user should try by hand, if anything
  5. anything found along the way, already added to the roadmap

### Verification (before marking an item done)
- `npm run build` passes, and lint introduces no new errors.
- Tests pass, once Vitest is set up in Phase 2.
- For UI changes: check in the browser with `vite preview` (the production build), not only the dev server. Check at **desktop size (1440px wide)** and compare against `npm run dev` for the same screen. Production-only CSS bugs can look like a narrow-screen layout.
- If something can't be verified, say so in the check-in. Don't check the item off.

### Ask first
- **Any new npm package,** dev or runtime. The user wants the exposure, so explain what it does, the alternatives, the bundle-size cost for runtime packages, and why it's the pick.
- **BG3 game rules before encoding them.** Show the rule table first (point-buy costs, skills per class, race and background skills, proficiencies) and mark anything uncertain. Write code against it only after the user confirms. Keep the rules as data tables, not scattered logic.
- **New visible UI or layout changes:** a new button, control or section, moving things, mobile layout. Propose it first with a short description or quick mockup.
- **Anything outside the roadmap,** or a change to a Phase 0 decision.

### Decide without asking
- Implementation details inside the current roadmap item.
- Small visual tweaks that follow the existing look (same Tailwind tokens, spacing and patterns).
- Tiny fixes in lines already being changed for the current item.

### Scope
- Stay on the current roadmap item. Bugs, cleanups or ideas found along the way go into a **"Found along the way"** section of `roadmap.md` and get mentioned at check-in. Don't fix them unless the user says to.

### Things only the user can do
- Creating accounts (Vercel), buying the domain, DNS, and merging to `main`. Mark these **(You)** in the roadmap, and when one is next, say exactly what to click or enter.

## Code conventions
- Match the existing style: kebab-case filenames, components as `export const Name = (...) => {}`, Tailwind class strings kept in named `const`s at the top of the component, and theme colors through the custom tokens in `index.css` (e.g. `text-text-primary`, `bg-button-primary`).
- Game data and types live in `src/types/` (`bg3-*.ts`). Engine logic lives in `src/components/class-generators/generator-engine.tsx`.
- Load assets so Vite can bundle them: a static `import`, or `import.meta.glob` for sets of files. Never build asset paths from runtime strings.
- Filename case must match imports exactly. Vercel builds on Linux, where case matters.
