# GitHub Dev Tracker

Point it at a GitHub username, get back a card worth screenshotting: avatar,
bio, headline stats, a language breakdown, and the repos that earned the
most stars. Hit "Download PNG" and the whole thing renders to an image you
can actually share, instead of just a URL people have to click through.

## Why bytes, not repo count

Language breakdowns on most "GitHub card" tools count one vote per repo, so
a person with twenty tiny HTML playgrounds and one real Rust project looks
like an HTML developer. That's wrong, so this doesn't do that.

Instead, GitHub Dev Tracker pulls each repo's actual language byte counts from GitHub's
`/repos/{owner}/{repo}/languages` endpoint and sums bytes across repos. To
stay inside GitHub's unauthenticated rate limit (~60 requests/hour/IP), the
sample is capped to the person's 8 most recently updated, non-fork repos
rather than every repo they've ever pushed to — a reasonable proxy for "what
this person actually works in now" without burning the whole hourly budget
on one lookup. The language panel is labeled "by bytes written" so the
methodology is never a mystery.

## What's cached, and why

A profile lookup already costs 2 requests (user + repo list) plus up to 8
more for language sampling. Searching the same name twice in a session
shouldn't cost anything, so results are cached in `sessionStorage` per
username for 30 minutes. Clear the tab or wait it out to force a refetch.

## Stack

React + Vite, no backend, no database. `html-to-image` handles the PNG
render/copy-to-clipboard on the client — nothing is uploaded anywhere.

## Running it

```bash
npm install
npm run dev
```

```bash
npm run build   # production bundle
npm run lint    # eslint
```

## Shipping it

It's a static Vite build, so any static host works. This one's configured
for Vercel: push to GitHub, import the repo, framework preset **Vite**, no
environment variables required.
