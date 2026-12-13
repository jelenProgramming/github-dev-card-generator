import { useRef, useState } from 'react'
import { getProfile, topLanguages, topRepos, totals } from './api'
import { useLang } from './useLang'
import SearchBar from './components/SearchBar'
import ProfileCard from './components/ProfileCard'
import StatGrid from './components/StatGrid'
import LanguageBars from './components/LanguageBars'
import RepoCard from './components/RepoCard'
import CardExport from './components/CardExport'

function WaveDivider() {
  return (
    <div className="divider" aria-hidden="true">
      <svg viewBox="0 0 1440 64" preserveAspectRatio="none">
        <path d="M0,32 C180,60 320,4 520,18 C720,32 860,58 1060,44 C1240,32 1340,10 1440,26 L1440,64 L0,64 Z" />
      </svg>
    </div>
  )
}

export default function App() {
  const { lang, t, setLang } = useLang()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const cardRef = useRef(null)

  async function handleSearch(username) {
    setLoading(true)
    setError('')
    try {
      const res = await getProfile(username)
      setData(res)
    } catch (err) {
      setError(err.message)
      setData(null)
    } finally {
      setLoading(false)
    }
  }

  const langs = data ? topLanguages(data.languageBreakdowns) : []
  const repos = data ? topRepos(data.repos) : []
  const sums = data ? totals(data.repos) : { stars: 0, forks: 0 }

  return (
    <div className="app">
      <header className="masthead">
        <div className="mastheadTop">
          <div className="logo">
            <span className="logo__mark">{'</>'}</span>
            <span className="logo__text">GitHub Dev Tracker</span>
          </div>
          <div className="langToggle" role="group" aria-label="Language">
            <button
              type="button"
              className={lang === 'en' ? 'langToggle__btn langToggle__btn--on' : 'langToggle__btn'}
              onClick={() => setLang('en')}
            >
              EN
            </button>
            <button
              type="button"
              className={lang === 'de' ? 'langToggle__btn langToggle__btn--on' : 'langToggle__btn'}
              onClick={() => setLang('de')}
            >
              DE
            </button>
            <button
              type="button"
              className={lang === 'sl' ? 'langToggle__btn langToggle__btn--on' : 'langToggle__btn'}
              onClick={() => setLang('sl')}
            >
              SL
            </button>
          </div>
        </div>
        <p className="tagline">{t.hero.tagline}</p>
        <SearchBar onSearch={handleSearch} loading={loading} t={t.search} />
      </header>

      <WaveDivider />

      {error && <div className="notice notice--error">{error}</div>}

      {!data && !error && !loading && (
        <div className="empty">
          <p>
            {t.hero.tryPrefix}{' '}
            <button className="link" onClick={() => handleSearch('torvalds')}>torvalds</button>,{' '}
            <button className="link" onClick={() => handleSearch('gaearon')}>gaearon</button>{' '}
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
        <span className="footer__rights">© 2026 David Jelen | <a href="https://github.com/jelenProgramming" target="_blank" rel="noopener noreferrer">jelenProgramming</a></span>
      </footer>
    </div>
  )
}
