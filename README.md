# Hallola

A costume studio you talk to. Hallola helps people turn a costume idea into a fitted, custom design, then gives them a plan to build it themselves or send it to a maker.

Team 9 · Erika Hallquist and Madison Jakub · ART 646

## How might we

> How might we help people turn a costume idea into a fitted custom design, using materials they can find and afford, to build themselves or commission?

We build first for the **Blank-page parent**: someone whose kid asked for a costume no store sells, who can't picture step one. Next is the **Frustrated starter**. Every plan we produce has to pass the **Gatekeeper**, a professional maker who must be willing to quote from our brief.

## Stack

| Layer | Choice |
| --- | --- |
| App | [Expo](https://expo.dev) (React Native): one codebase for iPhone, Android and the web |
| Language | TypeScript |
| Navigation | Expo Router: every file in `src/app/` is a screen |
| Backend | [Supabase](https://supabase.com): database, auth and storage |

## How we work

- **Main always runs.** Anything on `main` builds and opens. If it's broken, fixing it comes before anything else.
- **One branch per feature.** Branch off `main`, name it for the work: `feature/try-on`, `fix/menu-close`, `chore/supabase-setup`.
- **Every merge goes through a pull request.** Nobody pushes straight to `main`.
- **Erika reviews Madison's pull requests before they merge.** Erika reads it, runs it, and approves or asks for changes. Erika's own pull requests don't need a review; she merges them when they're ready. GitHub requests Erika's review automatically (see `.github/CODEOWNERS`).

A typical loop:

```bash
git checkout main && git pull
git checkout -b feature/your-thing
# ...make the change, commit as you go...
git push -u origin feature/your-thing
gh pr create
```

Fill in the pull request template (what changed, why, screenshots). Madison: wait for Erika's approval, then merge. Erika: merge when it's ready.

## Running it

You need [Node.js](https://nodejs.org) (LTS). Then:

```bash
npm install
npm run web       # opens in the browser
npm start         # scan the QR code with Expo Go on your phone
```

Before opening a pull request:

```bash
npx tsc --noEmit  # typecheck
npx eslint .      # lint
```

## Where things are

```
src/app/          screens (Expo Router: the file path is the URL)
src/components/   shared UI: buttons, cards, top bar, the fairy
src/constants/    design tokens: colors, spacing, type
src/data/         placeholder content until Supabase is wired up
```

Designs live in Figma: *Team 9 · Erika Hallquist · Madison Jakub*, Week 6 · Wireframes + styles.
