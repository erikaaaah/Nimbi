# Hallola

A costume studio you talk to: people design a fitted costume with a studio assistant, see what it will take, buy the plan ($12 tech pack), and make it. Expo app for iPhone, Android and web. Team 9: Erika Hallquist and Madison Jakub, ART 646.

@AGENTS.md

## Rule

If it is not in the repo, it does not exist. Figma is for the design; the repo is for the product. When a design decision lands in code, it lands here, in a pull request.

## Commands

```bash
npm run web          # dev server in the browser
npm start            # dev server; scan with Expo Go
npx tsc --noEmit     # typecheck
npx eslint .         # lint (`npm run lint` / `expo lint` fails its ESLint version check; use this)
```

Run typecheck and lint before every commit.

## Workflow

- `main` always runs. Never commit or push to `main` directly.
- One branch per feature, off an up-to-date `main`: `feature/…`, `fix/…`, `chore/…`.
- Every change merges through a pull request using `.github/pull_request_template.md` (What changed, Why, Screenshots). No review required; whoever made it merges it.
- Commit and push only when asked. Never merge a pull request without being asked.

## Code layout

- `src/app/`: screens only (Expo Router; the file path is the URL). `design/` holds the Design it flow.
- `src/components/`: shared UI (`ui.tsx`, `top-bar.tsx`, `fairy.tsx`).
- `src/constants/theme.ts`: the greyscale wireframe tokens the screens use today.
- `src/constants/tokens.ts`: the Carnival design system (colors light and dark, type, spacing, radius, borders), named after the Figma variables in "Foundations · Hallola". It is the source of truth for the real look; screens move onto it from `theme.ts`.
- `src/components/ds/`: the Carnival components, built from the Figma state matrix ("State matrix · 02 · Components and states"). Colors come from `useTheme()` so every component follows light and dark. `artwork.ts` is generated from Figma SVG exports (fit figures, tab icons); change the drawing in Figma and re-export rather than editing paths. `/design-system` shows every token and every component in every state.
- The Week 8 app screens (Figma page "Week 8 Build Clean Up"): `src/app/discover`, `market`, `create` (the + Post tab), `projects`, `profile`, `inbox`, `requests` (the maker's side of a commission), `account`, `help` (Help and safety, H1–H6), `fit-models`, `onboarding`, `auth`. One root stack; each screen draws its own chrome with `AppScreen` (`src/components/app/app-screen.tsx`), which takes the tab to light, because a flow keeps its tab wherever you came from. Onboarding and auth have no tab bar and use `DsScreen`.
- `src/components/app/`: blocks the app screens share (cards, rows, sheets, chips, steps). Build new screens from these and `src/components/ds/` before adding anything new.
- `src/data/hallola.ts` and `conversations.ts`: placeholder content copied from the Figma screens. Real photos only where Figma has them; everywhere else a labeled placeholder says what belongs there. Buttons for screens that don't exist yet call `notYet()` instead of doing nothing.
- `src/data/mock.ts`: placeholder content until Supabase is wired up.
- `src/lib/supabase.ts`: the one Supabase client (project "Nimbi"). Import `supabase` from `@/lib/supabase`; never create a second client. Its URL and publishable key come from `.env` (copy `.env.example`), which is never committed. Only the publishable key goes in the app, never a secret or service_role key. Every table gets Row Level Security.

## Conventions

- Screens use tokens, never raw hex values, so a palette change is one file.
- Copy comes from the Figma wireframes. Voice: plain, warm, specific, real numbers, never hype.
- Fasthand is for the wordmark and celebrations only. Prices, forms, buttons and anything someone signs or pays use DM Sans.
- Accessibility is a core feature, not polish: answer by pointing (chips and pictures before text fields), every screen can be read aloud, and controls carry accessibility labels.
- Yellow/Sunbeam and the fairy are for the assistant and "needs attention" only.

## Design source

Figma: *Team 9 · Erika Hallquist · Madison Jakub* (file key `AVlFc7OZKcI0Uunydn8Zi8`).
- Week 3: users and business model. Week 4: features, sitemap, data model.
- Week 6: hi-fi wireframes (mobile and desktop, phases 1–9).
- Week 8: restructured wireframes and the Carnival style tiles (light and dark).

The V1 target user is the Blank-page parent (Marisol). Build for her first.
