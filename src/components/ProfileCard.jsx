import { MapPin, Building2, Link as LinkIcon, CalendarDays } from 'lucide-react'

const LOCALES = { en: 'en-GB', de: 'de-DE', sl: 'sl-SI' }

export default function ProfileCard({ user, lang, t }) {
  const dateFormat = { year: 'numeric', month: 'short' } //"Mar 2015"
  const joined = new Date(user.created_at).toLocaleDateString(LOCALES[lang], dateFormat)
  let blogUrl = user.blog
  if (blogUrl && !blogUrl.startsWith('http')) blogUrl = 'https://' + blogUrl //"example.com" alone would be a relative link

  return (
    <section className="profile">
      <img className="profile__avatar" src={user.avatar_url} alt={user.login} />
      <div className="profile__body">
        <h2 className="profile__name">{user.name || user.login}</h2>
        <a className="profile__login" href={user.html_url} target="_blank" rel="noreferrer">
          @{user.login}
        </a>
        {user.bio && <p className="profile__bio">{user.bio}</p>}
        <ul className="profile__meta">
          {user.location && (
            <li>
              <MapPin className="meta-ico" aria-hidden="true" /> {user.location}
            </li>
          )}
          {user.company && (
            <li>
              <Building2 className="meta-ico" aria-hidden="true" /> {user.company}
            </li>
          )}
          {user.blog && (
            <li>
              <LinkIcon className="meta-ico" aria-hidden="true" />{' '}
              <a href={blogUrl} target="_blank" rel="noreferrer">
                {user.blog.replace(/^https?:\/\//, '')}
              </a>
            </li>
          )}
          <li>
            <CalendarDays className="meta-ico" aria-hidden="true" /> {t.joined} {joined}
          </li>
        </ul>
      </div>
    </section>
  )
}
