import { useRef, useState } from 'react'
import { getProfile, topLanguages, topRepos, countStarsAndForks } from './api'
import { STRINGS } from './strings'
import SearchBar from './components/SearchBar'
import ProfileCard from './components/ProfileCard'
import StatGrid from './components/StatGrid'
import LanguageBars from './components/LanguageBars'
import RepoCard from './components/RepoCard'
import CardExport from './components/CardExport'

const LANG_KEY = 'devcard:lang'

function loadLang() {
  try {
    const saved = localStorage.getItem(LANG_KEY)
    if (STRINGS[saved]) return saved //only if it's a language I actually have
  } catch {
    //storage blocked, fall back to English
  }
  return 'en'
}

export default function App() {
  const [lang, setLang] = useState(loadLang)
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const cardRef = useRef(null) //the part of the page that gets turned into the PNG
  const t = STRINGS[lang]

  function changeLang(newLang) {
    setLang(newLang)
    document.documentElement.lang = newLang //so screen readers and the browser know the page language
    try {
      localStorage.setItem(LANG_KEY, newLang)
    } catch {
      //storage blocked, the choice just won't survive a reload
    }
  }

  async function search(username) {
    setLoading(true)
    setError('')
    try {
      setData(await getProfile(username))
    } catch (err) {
      setError(err.message)
      setData(null)
    }
    setLoading(false)
  }

  let langs = []
  let repos = []
  let sums = { stars: 0, forks: 0 }
  if (data) {
    langs = topLanguages(data.languageBreakdowns)
    repos = topRepos(data.repos)
    sums = countStarsAndForks(data.repos)
  }

  return (
    <div className="app">
      <header className="masthead">
        <div className="mastheadTop">
          <div className="logo">
            <span className="logo__mark">{'</>'}</span>
            <span className="logo__text">GitHub Dev Tracker</span>
          </div>
          <div className="langToggle" role="group" aria-label="Language">
            {['en', 'de', 'sl'].map((code) => (
              <button
                key={code}
                type="button"
                className={
                  lang === code ? 'langToggle__btn langToggle__btn--on' : 'langToggle__btn'
                }
                onClick={() => changeLang(code)}
              >
                {code.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
        <p className="tagline">{t.hero.tagline}</p>
        <SearchBar onSearch={search} loading={loading} t={t.search} />
      </header>

      <div className="divider" aria-hidden="true" />

      {error && <div className="notice notice--error">{error}</div>}

      {!data && !error && !loading && (
        <div className="empty">
          <p>
            {t.hero.tryPrefix}{' '}
            <button className="link" onClick={() => search('torvalds')}>
              torvalds
            </button>
            ,{' '}
            <button className="link" onClick={() => search('gaearon')}>
              gaearon
            </button>{' '}
            {t.hero.orOwn}
          </p>
        </div>
      )}

      {data && (
        <main className="result">
          <div ref={cardRef} className="exportSurface">
            <ProfileCard user={data.user} lang={lang} t={t.profile} />
            <StatGrid user={data.user} stars={sums.stars} forks={sums.forks} t={t.stats} />
            <LanguageBars langs={langs} label={t.sections.topLanguages} />
            {repos.length > 0 && (
              <section className="repos">
                <h3 className="section-title">{t.sections.mostStarred}</h3>
                <div className="repos__grid">
                  {repos.map((r) => (
                    <RepoCard key={r.id} repo={r} t={t.profile} />
                  ))}
                </div>
              </section>
            )}
          </div>
          <CardExport cardRef={cardRef} username={data.user.login} t={t.card} />
        </main>
      )}

      <footer className="footer">
        <span>{t.footer}</span>
        <span className="footer__rights">
          © 2026 David Jelen |{' '}
          <a href="https://github.com/jelenProgramming" target="_blank" rel="noopener noreferrer">
            jelenProgramming
          </a>
        </span>
      </footer>
    </div>
  )
}
