const API = 'https://api.github.com'

// without a token GitHub allows ~60 requests per hour per IP. One lookup is 2 (user + repo list)
// plus 1 per repo for its languages, so I only ask for the languages of the 8 newest repos
const LANGUAGE_SAMPLE_SIZE = 8
const CACHE_PREFIX = 'devcard:profile:'
const CACHE_TIME = 30 * 60 * 1000 //30 min in ms

// region cache
// searching the same name twice in one session shouldn't cost another 10 requests,
// so every result goes into sessionStorage with the time it was saved
function readCache(username) {
  try {
    const saved = sessionStorage.getItem(CACHE_PREFIX + username.toLowerCase()) //GitHub names aren't case sensitive
    if (!saved) return null
    const entry = JSON.parse(saved)
    if (Date.now() - entry.savedAt > CACHE_TIME) return null //too old, fetch again
    return entry.data
  } catch {
    return null //storage blocked or broken JSON, act like there's no cache
  }
}

function writeCache(username, data) {
  try {
    const entry = { savedAt: Date.now(), data: data }
    sessionStorage.setItem(CACHE_PREFIX + username.toLowerCase(), JSON.stringify(entry))
  } catch {
    //storage full or blocked, the cache is just a bonus so skip it
  }
}
// endregion

// region github
async function fetchLanguages(owner, repo) {
  try {
    const res = await fetch(`${API}/repos/${owner}/${repo}/languages`) //{ "JavaScript": 12345, "CSS": 678 } in bytes
    if (!res.ok) return {}
    return await res.json()
  } catch {
    return {} //one broken repo shouldn't break the whole card
  }
}

export async function getProfile(username) {
  const cached = readCache(username)
  if (cached) return cached

  //user and repo list don't depend on each other, so both at the same time
  const [userRes, reposRes] = await Promise.all([
    fetch(`${API}/users/${username}`),
    fetch(`${API}/users/${username}/repos?per_page=100&sort=updated`), //sort=updated so the newest repos come first
  ])

  if (userRes.status === 404) throw new Error('No user with that username.')
  if (userRes.status === 403) throw new Error('GitHub rate limit hit. Wait a minute and retry.')
  if (!userRes.ok) throw new Error('Could not load this profile.')

  const user = await userRes.json()
  let repos = []
  if (reposRes.ok) repos = await reposRes.json() //no repo list = card without repos, not an error

  //forks are mostly other people's code, so they don't count for languages
  const sample = []
  for (const repo of repos) {
    if (sample.length === LANGUAGE_SAMPLE_SIZE) break
    if (!repo.fork) sample.push(repo)
  }
  const languageBreakdowns = await Promise.all(
    sample.map((repo) => fetchLanguages(user.login, repo.name)),
  )

  const data = { user, repos, languageBreakdowns }
  writeCache(username, data)
  return data
}
// endregion

// region stats
// languages by bytes, not by repo count: otherwise twenty tiny HTML repos and one big Rust project
// would make you an "HTML developer"
export function topLanguages(languageBreakdowns) {
  const bytesByLang = {}
  let total = 0
  for (const repoLangs of languageBreakdowns) {
    for (const name in repoLangs) {
      if (!bytesByLang[name]) bytesByLang[name] = 0
      bytesByLang[name] += repoLangs[name] //add up the same language across all sampled repos
      total += repoLangs[name]
    }
  }

  const langs = []
  for (const name in bytesByLang) {
    langs.push({
      name: name,
      bytes: bytesByLang[name],
      pct: Math.round((bytesByLang[name] / total) * 100),
    })
  }
  langs.sort((a, b) => b.bytes - a.bytes) //biggest first
  return langs.slice(0, 6) //top 6
}

export function topRepos(repos) {
  const sorted = [...repos] //copy, sort() would change the original list
  sorted.sort((a, b) => b.stargazers_count - a.stargazers_count)
  return sorted.slice(0, 6)
}

export function countStarsAndForks(repos) {
  let stars = 0
  let forks = 0
  for (const repo of repos) {
    stars += repo.stargazers_count
    forks += repo.forks_count
  }
  return { stars, forks }
}
// endregion
