const API = 'https://api.github.com'

//without a token GitHub allows ~60 requests per hour per IP. one lookup is 2 (user + repo list)
//plus 1 per repo for its languages, so only 8 repos get their languages fetched
const LANGUAGE_SAMPLE_SIZE = 8
const CACHE_PREFIX = 'devcard:profile:'
const CACHE_TTL_MS = 30 * 60 * 1000 //30 min, searching the same name again costs 0 requests

//sessionStorage so the cache is gone when the tab is closed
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
    //storage full or blocked, the cache is just a bonus so skip it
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

  const userUrl = `${API}/users/${encodeURIComponent(username)}`
  const [userRes, reposRes] = await Promise.all([
    fetch(userUrl),
    fetch(`${userUrl}/repos?per_page=100&sort=updated`),
  ])

  if (userRes.status === 404) throw new Error('No user with that username.')
  if (userRes.status === 403 || userRes.status === 429) throw new Error('GitHub rate limit hit. Wait a minute and retry.')
  if (!userRes.ok) throw new Error('Could not load this profile.')

  const user = await userRes.json()
  const repos = reposRes.ok ? await reposRes.json() : []

  //repos come sorted by updated, so these are the 8 newest. forks are mostly other people's code
  const sample = repos.filter((r) => !r.fork).slice(0, LANGUAGE_SAMPLE_SIZE)
  const languageBreakdowns = await Promise.all(
    sample.map((r) => fetchLanguageBytes(user.login, r.name)),
  )

  const data = { user, repos, languageBreakdowns, sampledRepoCount: sample.length }
  if (reposRes.ok) writeCache(username, data) //a failed repo list would stick as 0 stars for 30 min
  return data
}

//bytes, not repo count: twenty tiny HTML repos shouldn't outvote one big Rust project
export function topLanguages(languageBreakdowns, max = 6) {
  const totalsByLang = {}
  for (const breakdown of languageBreakdowns) {
    for (const [name, bytes] of Object.entries(breakdown)) {
      totalsByLang[name] = (totalsByLang[name] || 0) + bytes
    }
  }
  const total = Object.values(totalsByLang).reduce((a, b) => a + b, 0) || 1 //no code at all, don't divide by 0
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
