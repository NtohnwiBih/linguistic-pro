# linguisticPro (Next.js)

App Router, React 19, TypeScript, Tailwind CSS 4.

    npm install
    cp .env.example .env.local   # set ASSET_ORIGIN, see below
    npm run dev                  # also: build, start, typecheck, lint, test

## Layout

- `src/app` routes: server components that own metadata and params
- `src/components` client UI
- `src/lib` framework-free logic

## Assets 

The mascot, Apple logo and two listening MP3s are referenced by `src/assets/*.asset.json`
and are not in the repo. Set `ASSET_ORIGIN`, or download them into `public/` and update each `url`.
