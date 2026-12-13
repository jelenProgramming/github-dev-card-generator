# GitHub Dev Tracker

Type a GitHub username and get a card with the avatar, bio, stats (repos, stars, forks, followers), a language
breakdown and the most-starred repos. "Download PNG" or "Copy image" turns the card into an image you can share.
UI in English, German and Slovenian.

**Live:** https://github-dev-card-generator-gamma.vercel.app

## Why bytes, not repo count

Most "GitHub card" tools count one vote per repo, so someone with twenty tiny HTML playgrounds and one real Rust
project looks like an HTML developer. This one asks GitHub's `/repos/{owner}/{repo}/languages` endpoint for the
bytes per language and adds them up across repos.

That costs one extra request per repo, and without a token GitHub allows about 60 requests per hour per IP, so only
the 8 most recently updated non-fork repos are sampled. The panel is labeled "by bytes written" so it's clear what
the numbers mean.

## What's cached

One lookup is 2 requests (user + repo list) plus up to 8 for languages. Results are cached in `sessionStorage` per
username for 30 minutes, so searching the same name again in the same tab costs nothing. Open a new tab or wait
30 minutes to fetch fresh data.

## Stack

React 18 + Vite, no backend. Data comes straight from the public GitHub API. `html-to-image` renders the PNG in the
browser, nothing is uploaded anywhere. Deployed on Vercel as a static site.

## Run locally

```bash
npm install
npm run dev
```

```bash
npm run build   # production bundle in dist/
npm run lint    # eslint
```
