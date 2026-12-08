# Hallola

A place to create and collaborate on costumes. People bring a costume idea, find makers and each other, and plan it together: make it yourself with a tutorial, commission a maker, or design it side by side.

Team 9 · Erika Hallquist and Madison Jakub · ART 646

## How might we

> How might we help people turn a costume idea into a fitted custom design, using materials they can find and afford, to build themselves or commission?

We build first for the **Imaginative family**: a kid dreams up a costume no store sells, and parents, siblings (and sometimes pets) make it real together, with help from step one. Next is the **DIY explorer**, who has made a costume or two and is ready for something bigger. Then the **Pro maker**, a costume maker who loves bringing other people's ideas to life and plans each costume together with the people who'll wear it.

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
- **Merge through a pull request.** Push your branch, open a pull request, and merge it yourself when it's ready. No review needed. The pull request keeps a record of what changed and why, and gives the other person a place to see it.

A typical loop:

```bash
git checkout main && git pull
git checkout -b feature/your-thing
# ...make the change, commit as you go...
git push -u origin feature/your-thing
gh pr create
```

Fill in the pull request template (what changed, why, screenshots), then merge it.

## Running it

You need [Node.js](https://nodejs.org) (LTS). Then:

```bash
npm install
cp .env.example .env   # then paste the publishable key from Supabase (project "Nimbi" → Project Settings → API Keys)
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
src/components/   shared UI: the design system (ds/) and app blocks (app/)
src/constants/    design tokens: colors, spacing, type
src/data/         placeholder content until Supabase is wired up
src/lib/          the Supabase client
```

Designs live in Figma: *Team 9 · Erika Hallquist · Madison Jakub*, Week 6 · Wireframes + styles.
