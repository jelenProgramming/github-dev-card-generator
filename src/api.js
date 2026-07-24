const API = 'https://api.github.com'

// GitHub's unauthenticated rate limit is ~60 req/hr per IP. A plain profile
// lookup costs 2 (user + repos). Byte-accurate language stats need one more
// request per repo (`/repos/{owner}/{repo}/languages`), so we only sample
// the repos most likely to represent someone's active language mix instead
// of hitting every repo they've ever pushed to.
const LANGUAGE_SAMPLE_SIZE = 8
const CACHE_PREFIX = 'devcard:profile:'
const CACHE_TTL_MS = 30 * 60 * 1000 // 30 min - long enough to dedupe repeat lookups in one sitting

function readCache(username) {
  try {
    const raw = window.sessionStorage.getItem(CACHE_PREFIX + username.toLowerCase())
    if (!raw) return null
    const entry = JSON.parse(raw)
    if (Date.now() - entry.savedAt > CACHE_TTL_MS) return null
    return entry.data
  } catch {
    return null
  }
}

function writeCache(username, data) {
  try {
    window.sessionStorage.setItem(
      CACHE_PREFIX + username.toLowerCase(),
      JSON.stringify({ savedAt: Date.now(), data }),
    )
  } catch {
    // sessionStorage can be unavailable or full - caching is an optimization,
    // not a requirement, so just skip it.
  }
}

async function fetchLanguageBytes(owner, repo) {
  try {
    const res = await fetch(`${API}/repos/${owner}/${repo}/languages`)
    if (!res.ok) return {}
    return res.json()
  } catch {
    return {}
  }
}

export async function getProfile(username) {
  const cached = readCache(username)
  if (cached) return cached

  const [userRes, reposRes] = await Promise.all([
    fetch(`${API}/users/${username}`),
    fetch(`${API}/users/${username}/repos?per_page=100&sort=updated`),
  ])

  if (userRes.status === 404) throw new Error('No user with that username.')
  if (userRes.status === 403) throw new Error('GitHub rate limit hit. Wait a minute and retry.')
  if (!userRes.ok) throw new Error('Could not load this profile.')

  const user = await userRes.json()
  const repos = reposRes.ok ? await reposRes.json() : []

  // Sample the most recently updated non-fork repos for byte-accurate
  // language totals. `repos` is already sorted by `updated`, so slicing
  // gives us the repos this person actually touches, not their oldest ones.
  const sample = repos.filter((r) => !r.fork).slice(0, LANGUAGE_SAMPLE_SIZE)
  const languageBreakdowns = await Promise.all(
    sample.map((r) => fetchLanguageBytes(user.login, r.name)),
  )

  const data = { user, repos, languageBreakdowns, sampledRepoCount: sample.length }
  writeCache(username, data)
  return data
}

// Sums bytes-per-language across the sampled repos' `/languages` responses,
// so someone with twenty one-file HTML repos and one large Rust project
// reads as a Rust developer, not an "HTML developer".
export function topLanguages(languageBreakdowns, max = 6) {
  const totalsByLang = {}
  for (const breakdown of languageBreakdowns) {
    for (const [name, bytes] of Object.entries(breakdown)) {
      totalsByLang[name] = (totalsByLang[name] || 0) + bytes
    }
  }
  const total = Object.values(totalsByLang).reduce((a, b) => a + b, 0) || 1
  return Object.entries(totalsByLang)
    .sort((a, b) => b[1] - a[1])
    .slice(0, max)
    .map(([name, bytes]) => ({ name, pct: Math.round((bytes / total) * 100) }))
}

export function topRepos(repos, max = 6) {
  return [...repos]
    .sort((a, b) => b.stargazers_count - a.stargazers_count)
    .slice(0, max)
}

export function totals(repos) {
  return repos.reduce(
    (acc, r) => {
      acc.stars += r.stargazers_count
      acc.forks += r.forks_count
      return acc
    },
    { stars: 0, forks: 0 },
  )
}
